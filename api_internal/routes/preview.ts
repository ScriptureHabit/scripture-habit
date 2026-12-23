import express, { Response } from 'express';
import { isSafeUrl, ssrfSafeHttpAgent, ssrfSafeHttpsAgent } from '../lib/ssrf.js';
import { verifyAppCheck, authenticate, AuthenticatedRequest } from '../lib/middleware.js';
import { ValidationError, sendErrorResponse } from '../lib/errors.js';
import { redisCache } from '../lib/cache.js';
import axios from 'axios';
import { parse as parseHtml, type DefaultTreeAdapterTypes } from 'parse5';

type HtmlNode = DefaultTreeAdapterTypes.Node;
type HtmlElement = DefaultTreeAdapterTypes.Element;

function isElement(node: HtmlNode): node is HtmlElement {
    return 'tagName' in node;
}

function getAttr(el: HtmlElement, name: string): string | undefined {
    const target = name.toLowerCase();
    return el.attrs.find((attr) => attr.name === target)?.value;
}

function hasClass(el: HtmlElement, className: string): boolean {
    const value = getAttr(el, 'class');
    return value ? value.split(/\s+/).includes(className) : false;
}

function getText(node: HtmlNode): string {
    let text = '';
    const stack: HtmlNode[] = [node];
    while (stack.length > 0) {
        const current = stack.pop()!;
        if (current.nodeName === '#text' && 'value' in current) {
            text += current.value;
        } else if ('childNodes' in current) {
            for (let i = current.childNodes.length - 1; i >= 0; i--) {
                stack.push(current.childNodes[i]);
            }
        }
    }
    return text;
}

function findFirst(root: HtmlNode, predicate: (el: HtmlElement) => boolean): HtmlElement | undefined {
    const stack: HtmlNode[] = [root];
    while (stack.length > 0) {
        const current = stack.pop()!;
        if (isElement(current) && predicate(current)) {
            return current;
        }
        if ('childNodes' in current) {
            for (let i = current.childNodes.length - 1; i >= 0; i--) {
                stack.push(current.childNodes[i]);
            }
        }
    }
    return undefined;
}

function getMetaContent(doc: DefaultTreeAdapterTypes.Document, attrName: 'property' | 'name', attrValue: string): string | undefined {
    const el = findFirst(doc, (node) => node.tagName === 'meta' && getAttr(node, attrName) === attrValue);
    return el ? getAttr(el, 'content') : undefined;
}

function getFirstText(root: HtmlNode, predicate: (el: HtmlElement) => boolean): string {
    const el = findFirst(root, predicate);
    return el ? getText(el).trim() : '';
}

function getAllText(root: HtmlNode, predicate: (el: HtmlElement) => boolean): string {
    let text = '';
    const stack: HtmlNode[] = [root];
    while (stack.length > 0) {
        const current = stack.pop()!;
        if (isElement(current) && predicate(current)) {
            text += getText(current);
            continue;
        }
        if ('childNodes' in current) {
            for (let i = current.childNodes.length - 1; i >= 0; i--) {
                stack.push(current.childNodes[i]);
            }
        }
    }
    return text.trim();
}

function getBylineText(doc: DefaultTreeAdapterTypes.Document, predicate: (el: HtmlElement) => boolean): string {
    const stack: HtmlNode[] = [doc];
    while (stack.length > 0) {
        const current = stack.pop()!;
        if (isElement(current) && current.tagName === 'div' && hasClass(current, 'byline')) {
            const match = findFirst(current, predicate);
            if (match) return getText(match).trim();
        }
        if ('childNodes' in current) {
            for (let i = current.childNodes.length - 1; i >= 0; i--) {
                stack.push(current.childNodes[i]);
            }
        }
    }
    return '';
}

const router = express.Router();

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

const LDS_LANGUAGE_MAP: Record<string, string> = {
    ja: 'jpn',
    en: 'eng',
    pt: 'por',
    es: 'spa',
    zho: 'zho',
    zh: 'zho',
    vi: 'vie',
    th: 'tha',
    ko: 'kor',
    tl: 'tgl',
    sw: 'swa',
    it: 'ita',
    fr: 'fra',
    de: 'deu',
    ru: 'rus',
    jpn: 'jpn',
    eng: 'eng',
    por: 'por',
    spa: 'spa',
    vie: 'vie',
    tha: 'tha',
    kor: 'kor',
    tgl: 'tgl',
    swa: 'swa',
    ita: 'ita',
    fra: 'fra',
    deu: 'deu',
    rus: 'rus'
};

function normalizeToLdsLang(lang: string | undefined): string | undefined {
    if (!lang) return undefined;
    const lower = lang.toLowerCase().trim();
    if (LDS_LANGUAGE_MAP[lower]) return LDS_LANGUAGE_MAP[lower];
    if (/^[a-z]{3}$/.test(lower)) return lower;
    if (/^[a-z0-9_-]{2,10}$/i.test(lower)) return lower;
    return undefined;
}

// Fetch Church (GC, Liahona, etc.) Metadata
router.get(['/fetch-church-metadata', '/fetch-church-metadata/'], authenticate, verifyAppCheck, redisCache(3600, 'api:preview:church:'), async (req: AuthenticatedRequest, res: Response) => {

    const { url, language, lang } = req.query as { url?: string, language?: string, lang?: string };

    try {
        if (!url || typeof url !== 'string') throw new ValidationError('URL is required');

        const parsed = new URL(url);
        // SSRF Protection: White-list domain
        const host = parsed.hostname.toLowerCase();
        if (host !== 'www.churchofjesuschrist.org' && host !== 'churchofjesuschrist.org') {
            console.warn('[preview] Blocked metadata fetch for invalid domain:', host);
            throw new ValidationError('Invalid request');
        }
        if (parsed.protocol !== 'https:') throw new ValidationError('HTTPS only');

        // Deconstruct path into safe alphanumeric segments to eliminate path traversal and break taint flow
        const rawSegments = parsed.pathname.split('/').filter(Boolean);
        const safeSegments: string[] = [];
        for (const seg of rawSegments) {
            if (/^[a-zA-Z0-9\-_]+$/.test(seg)) {
                safeSegments.push(encodeURIComponent(seg));
            } else {
                throw new ValidationError('Invalid request path characters');
            }
        }
        const relativePath = '/' + safeSegments.join('/');

        const churchClient = axios.create({
            baseURL: 'https://www.churchofjesuschrist.org',
            headers: { 'User-Agent': USER_AGENT },
            timeout: 5000,
            maxRedirects: 5,
            maxContentLength: 512 * 1024,
            httpAgent: ssrfSafeHttpAgent,
            httpsAgent: ssrfSafeHttpsAgent
        });

        // Determine language: prioritize explicit query parameter (lang or language), then URL searchParams
        const urlLang = parsed.searchParams.get('lang') || undefined;
        const requestedLang = lang || language || urlLang;
        const safeLang = normalizeToLdsLang(requestedLang);

        let response;
        try {
            // codeql[js/request-forgery] - Safe by design: fixed baseURL https://www.churchofjesuschrist.org
            response = await churchClient.get(relativePath, {
                params: safeLang ? { lang: safeLang } : undefined
            });
        } catch (axiosError) {
             // Fallback: If requested language fails, try without lang param
             if (safeLang) {
                console.warn('[preview] Initial fetch with lang failed, trying fallback:', safeLang);
                // codeql[js/request-forgery] - Safe by design: fixed baseURL https://www.churchofjesuschrist.org
                response = await churchClient.get(relativePath);
             } else {
                 throw axiosError;
             }
        }

        if (!response || !response.data) {
             throw new Error('No response from church server');
        }

        if (typeof response.data !== 'string') {
            throw new Error('Invalid HTML response from church server');
        }

        const doc = parseHtml(response.data);
        let title =
            getMetaContent(doc, 'property', 'og:title') ||
            getFirstText(doc, (el) => el.tagName === 'h1') ||
            getAllText(doc, (el) => el.tagName === 'title');
        if (title && title.includes('|')) title = title.split('|')[0].trim();

        let speaker =
            getBylineText(doc, (el) => el.tagName === 'p' && hasClass(el, 'author-name')) ||
            getFirstText(doc, (el) => el.tagName === 'p' && hasClass(el, 'author-name')) ||
            getFirstText(doc, (el) => el.tagName === 'a' && hasClass(el, 'author-name')) ||
            getBylineText(doc, (el) => el.tagName === 'p') ||
            '';
        
        if (speaker) speaker = speaker.replace(/^(By|Par|De|Por)\s+/i, '').trim();

        res.json({ title: title || '', speaker: speaker || '' });
    } catch (error) {
        if (error instanceof ValidationError) {
            sendErrorResponse(res, error);
            return;
        }
        if (error instanceof Error) {
            console.error('Error in fetch-church-metadata:', error.message);
        } else {
            console.error('Error in fetch-church-metadata:', error);
        }
        // Fallback for metadata errors: return empty result so the UI can proceed
        res.json({ title: '', speaker: '' });
    }
});

// URL Preview
router.get(['/url-preview', '/url-preview/'], authenticate, verifyAppCheck, redisCache(3600, 'api:preview:ogp:'), async (req: AuthenticatedRequest, res: Response) => {

    const { url } = req.query as { url?: string };

    try {
        if (!url || typeof url !== 'string') throw new ValidationError('URL required');

        const parsedUrl = new URL(url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            throw new ValidationError('HTTP or HTTPS required');
        }

        if (!isSafeUrl(parsedUrl.href)) throw new ValidationError('Invalid URL');

        const previewData: {
            url: string;
            title: string;
            siteName: string;
            favicon: string;
            description: string | null;
            image: string | null;
        } = { 
            url, 
            title: parsedUrl.hostname, 
            siteName: parsedUrl.hostname, 
            favicon: `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=64`, 
            description: null, 
            image: null 
        };

        const hostname = parsedUrl.hostname.toLowerCase();
        const isChurchUrl = hostname === 'churchofjesuschrist.org' || 
                            hostname === 'www.churchofjesuschrist.org' || 
                            hostname.endsWith('.churchofjesuschrist.org');

        // codeql[js/request-forgery] - Safe by design: OGP proxy guarded by verifyAppCheck, authenticate, isSafeUrl, and ssrfSafeHttpAgent
        const response = await axios.get(parsedUrl.href, {
            headers: { 'User-Agent': USER_AGENT },
            timeout: 4000,
            maxContentLength: 512 * 1024,
            maxRedirects: 0,
            validateStatus: () => true,
            httpAgent: ssrfSafeHttpAgent,
            httpsAgent: ssrfSafeHttpsAgent
        });

        if (response && response.data && typeof response.data === 'string') {
            const doc = parseHtml(response.data);

            // 1. Title
            let title =
                getMetaContent(doc, 'property', 'og:title') ||
                getMetaContent(doc, 'name', 'twitter:title') ||
                getFirstText(doc, (el) => el.tagName === 'h1') ||
                getAllText(doc, (el) => el.tagName === 'title');

            if (title) {
                if (title.includes(' | ')) title = title.split(' | ')[0];
                if (title.includes(' - ')) title = title.split(' - ')[0];
                previewData.title = title.trim();
            }

            // 2. Speaker (Church sites)
            if (isChurchUrl) {
                const speaker =
                    getBylineText(doc, (el) => el.tagName === 'p' && hasClass(el, 'author-name')) ||
                    getFirstText(doc, (el) => el.tagName === 'p' && hasClass(el, 'author-name'));
                if (speaker) {
                    const clean = speaker.replace(/^(By|Par|De|Por)\s+/i, '').trim();
                    if (!previewData.title.includes(clean)) {
                        previewData.title = `${previewData.title} (${clean})`;
                    }
                }
            }

            // 3. Description
            previewData.description =
                getMetaContent(doc, 'property', 'og:description') ||
                getMetaContent(doc, 'name', 'description') ||
                null;

            // 4. Image
            let img =
                getMetaContent(doc, 'property', 'og:image') ||
                getMetaContent(doc, 'name', 'twitter:image');
            if (img && !img.startsWith('http')) {
                try { img = new URL(img! as string, url).href; } catch { /* ignore */ }
            }
            previewData.image = img || null;
            previewData.siteName = getMetaContent(doc, 'property', 'og:site_name') || parsedUrl.hostname;
        }

        res.json(previewData);
    } catch (error) {
        if (error instanceof ValidationError) {
            sendErrorResponse(res, error);
            return;
        }
        if (error instanceof Error) {
            console.error('Error in url-preview:', error.message);
        } else {
            console.error('Error in url-preview:', error);
        }
        sendErrorResponse(res, error, 'Failed');
    }

});

export default router;
