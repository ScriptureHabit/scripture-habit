import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../hooks/use-language';
import { useAuth } from '../../hooks/use-auth';
import '../common/legal-document.css';

const DeleteAccount = () => {
    const { t, language } = useLanguage();
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="privacy-container">
            <div className="privacy-card">
                <header className="privacy-header">
                    <button onClick={() => navigate(-1)} className="back-button" aria-label={t('common.close')}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1>{t('deleteAccountPage.title')}</h1>
                </header>

                <div className="privacy-content">
                    <p className="intro">{t('deleteAccountPage.intro')}</p>

                    <section>
                        <h2>{t('deleteAccountPage.howToTitle')}</h2>
                        <p>{t('deleteAccountPage.howToSteps')}</p>
                        <div style={{ marginTop: '1rem' }}>
                            <Link
                                to={user ? `/${language}/profile` : `/${language}/login`}
                                className="privacy-action-link"
                                style={{
                                    display: 'inline-block',
                                    padding: '0.6rem 1.2rem',
                                    borderRadius: '8px',
                                    backgroundColor: '#E53E3E',
                                    color: '#FFFFFF',
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                }}
                            >
                                {user ? t('deleteAccountPage.openProfileCta') : t('deleteAccountPage.signInCta')}
                            </Link>
                        </div>
                    </section>

                    <section>
                        <h2>{t('deleteAccountPage.dataDeletedTitle')}</h2>
                        <p>{t('deleteAccountPage.dataDeletedItems')}</p>
                    </section>

                    <section>
                        <h2>{t('deleteAccountPage.dataRetainedTitle')}</h2>
                        <p>{t('deleteAccountPage.dataRetainedItems')}</p>
                    </section>

                    <section>
                        <h2>{t('deleteAccountPage.contactTitle')}</h2>
                        <p>
                            {t('deleteAccountPage.contactItems')}{' '}
                            <a href="mailto:dazhilangxianggen@gmail.com">dazhilangxianggen@gmail.com</a>
                        </p>
                    </section>
                </div>

                <footer className="privacy-footer">
                    &copy; {new Date().getFullYear()} Scripture Habit
                </footer>
            </div>
        </div>
    );
};

export default DeleteAccount;
