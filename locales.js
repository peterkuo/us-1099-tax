'use strict';

// Region-locked US tool (en-US interface).
const messages = {
  "en": {
    "name": "English (US)",
    "appTitle": "1099 Tax Splitter",
    "regionBadge": "US · IRS 2026",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "help": "Help",
    "close": "Close",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "reset": "Reset defaults",
    "copySummary": "Copy tax plan",
    "shareSettings": "Copy link with current numbers",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "disclaimer": "Local estimate only for reference — not formal legal or tax advice. Uses 2026 IRS Form 1040-ES & Schedule SE constants (15.3% SE tax on 92.35% net earnings, $184,500 Social Security cap, 2026 standard deductions & brackets)."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  return 'en';
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
