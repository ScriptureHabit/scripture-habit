// Lightweight fallback translations for landing page and critical initial UI
// (~3.5 KB) so initial render is instantaneous without waiting for full locale files (~57 KB)
export const initialEnTranslations = {
    "common": {
        "cancel": "Cancel",
        "save": "Save",
        "delete": "Delete",
        "edit": "Edit",
        "close": "Close",
        "loading": "Loading..."
    },
    "sidebar": {
        "dashboard": "Dashboard"
    },
    "dashboard": {
        "title": "Dashboard",
        "modeNote": "Note Mode",
        "modeOneTap": "One-Tap"
    },
    "oneTapStudy": {
        "modeNote": "Create Note",
        "modeOneTap": "One-Tap",
        "selectThemePrompt": "Select a theme to record today's study",
        "completedToday": "Today's Study Theme: 【{theme}】",
        "successMessage": "Today's study completed! 【{theme}】",
        "errorMessage": "Failed to record study. Please try again.",
        "categoryOneTap": "One-Tap",
        "categoryThemeStudy": "One-Tap",
        "themeLabel": "Theme",
        "noteCardTitle": "One-Tap Study",
        "noteCardTheme": "Theme: {theme}",
        "noteBody": "Today I was able to deepen my learning about {theme}.",
        "themes": {
            "faith": "Faith",
            "hope": "Hope",
            "charity": "Charity",
            "gratitude": "Gratitude",
            "prayer": "Prayer",
            "patience": "Patience",
            "repentance": "Repentance",
            "guidance": "Spirit's Guidance"
        }
    },

    "landing": {
        "hero": {
            "title": "Scripture Habit",
            "subtitle": "A scripture study web app personally developed by Brother Daijiro Sagane, a church member in Japan. It is completely free for anyone to use.",
            "downloadCta": "App (PWA)",
            "browserCta": "Browser",
            "demoCta": "1-Min Demo",
            "mascotBubble": "Hi there! Let's start reading the scriptures together! ✨"
        },
        "concept": {
            "title": "It's hard to keep going alone, isn't it?",
            "subtitle": "Whether encouraging each other with everyone or pacing yourself comfortably with AI, you can build a lasting habit.",
            "problemBadge": "Hard to keep going",
            "solutionBadge": "Fun to keep going!",
            "aiBadge": "Safe Even Alone!",
            "twoWaysLabel": "Two Ways to Build the Habit",
            "card1Title": "Studying alone...",
            "card1Text": "Busy days push it aside, and it's easy to lose momentum before you notice.",
            "card2Title": "With friends!",
            "card2Text": "When everyone gently encourages each other and turns what they noticed into words, it becomes a natural habit.",
            "card3Title": "Alone? Study with AI!",
            "card3Text": "No study buddy? No problem. Scripture Habit AI posts daily notes and companions you at your own comfortable pace."
        },
        "aiLetter": {
            "title": "Never Alone: Heartfelt 'Reflection Letters' from AI",
            "subtitle": "Every two notes you write, the AI steps into the role of a scripture figure and writes a warm letter tailored to you."
        },
        "steps": {
            "title": "How to Use",
            "step1Title": "1. Create a Group",
            "step1Desc": "Try creating a group with people you'd like to study the scriptures with, or with AI.",
            "step2Title": "2. Share what you noticed",
            "step2Desc": "Share a short note about what touched your heart or what you noticed during scripture study."
        },
        "finalCta": {
            "title": "Would you like to start a new habit with us?",
            "demoCta": "1-Min Demo",
            "mascotBubble": "Let's get started with the button below! ✨"
        },
        "downloadModal": {
            "title": "Install App",
            "iosInstruction1": "1. Tap the Share button at the bottom of the screen (or top on iPad).",
            "iosInstruction2": "2. Scroll down and tap \"Add to Home Screen\".",
            "androidInstruction": "Tap the browser menu (three dots) and select \"Install app\" or \"Add to Home screen\".",
            "desktopInstruction": "Click the install icon in the address bar or select \"Install\" from the browser menu.",
            "close": "Close"
        },
        "installPrompt": {
            "title": "Install App",
            "description": "Install this app on your device for a better experience.",
            "instruction1": "Tap the Share button",
            "instruction2": "Select 'Add to Home Screen'",
            "updateAvailable": "A new version is available.",
            "updateButton": "Refresh to Update"
        },
        "openSource": {
            "title": "An Open Source Initiative",
            "subtitle": "Scripture Habit is open-sourced on GitHub so that anyone can use it with complete confidence.",
            "card1Title": "Transparency & Security",
            "card1Desc": "Anyone can freely inspect how the application works and handles data.",
            "card2Title": "Built with Community",
            "card2Desc": "Anyone can contribute to development through feature proposals, bug reports via Issues, or Pull Requests on GitHub.",
            "githubBtn": "View on GitHub",
            "redditBtn": "Reddit Community",
            "supportBtn": "Support Scripture Habit",
            "sponsorsComingSoon": "Support Scripture Habit"
        },
        "seoContent": {
            "faq": {
                "title": "Frequently Asked Questions",
                "q1": "Is this app free?",
                "a1": "Yes, this app is completely free to use.",
                "q2": "Is Scripture Habit an official LDS app?",
                "a2": "Scripture Habit is a personal project intended to support members of The Church of Jesus Christ of Latter-day Saints and all scripture students. It is not an official app of the Church, but it is designed to work seamlessly with the Gospel Library.",
                "q3": "Can I download it from the app stores (App Store / Google Play)?",
                "a3": "This app is provided as a PWA (Progressive Web App). You can install it by opening it directly in your browser and selecting \"Add to Home Screen\" from the menu.",
                "q4": "Why is it open source?",
                "a4": "To ensure complete transparency and peace of mind in how data is handled and how the app works. All source code is publicly available on GitHub, and community feedback and contributions are welcome."
            }
        }
    }
};
