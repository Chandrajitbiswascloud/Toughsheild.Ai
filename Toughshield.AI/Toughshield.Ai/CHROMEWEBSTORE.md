# Chrome Web Store Listing — Toughshield.Ai

> Last Updated: 2026-05-25

## Store Listing

**Extension Name**
Toughshield.Ai Security Guardian

**Short Description**
Block phishing websites, intercept scam messages, and shield your browser from crypto wallet scams and tracking cookies.

**Detailed Description**
Toughshield.Ai is an autonomous browser security agent designed to protect your privacy and secure your web sessions from malicious threats in real-time. It runs local heuristics and combines them with a deep machine learning backend to analyze threats as you browse.

Key Features:
- Phishing Website Detection: Real-time analysis of domain names, URL formats, and spoofing signatures using a Random Forest classifier.
- Scam Message Interceptor: Scans text blocks and emails using Natural Language Processing (NLP) models to catch social engineering and bank-spoofing scams.
- Web3 Crypto Guardian: Flags inputs prompting for seed phrases, unauthorized wallet connections, and fake dApps.
- Privacy Cookie Shield: Intercepts and blocks tracking cookies and ad-analytics pixels automatically to prevent third-party profiling.

How to Use:
1. Install Toughshield.Ai and click the extension icon to verify your connection to the local analyzer.
2. The agent monitors active tab security in the background. If a phishing threat or credential trap is found, it will overlay an immediate warning banner.
3. Switch tabs in the extension popup to scan suspicious text snippets or manage your Privacy Blocker.
4. Visit your local analytics hub to view real-time log graphs of all intercepted threats.

**Category**
Developer Tools / Productivity / Search Tools

**Single Purpose**
Detects web phishing, scam messages, crypto credentials theft, and tracking cookies to secure user browsing sessions.

**Primary Language**
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|---|---|---|---|
| Store Icon | 128×128 PNG | ✅ Created | `extension/icons/icon128.png` |
| Screenshot 1 | 1280×800 | ✅ Created | `screenshot1.png` |
| Screenshot 2 | 1280×800 | ⬜ Not created | - |
| Small Promo Tile | 440×280 | ⬜ Not created | - |

---

## Permissions Justification

| Permission | Type | Justification |
|---|---|---|
| `activeTab` | permissions | Needed to capture and analyze the URL of the tab currently active and viewed by the user. |
| `tabs` | permissions | Required to read URL attributes and inject content warning banners inside active tab frames. |
| `cookies` | permissions | Necessary to monitor and delete third-party trackers and ad-pixels on loading websites. |
| `storage` | permissions | Used to log local stats (blocked counts, blocked cookies logs) and save user toggle preferences. |
| `<all_urls>` | host_permissions | Required to intercept tracking cookies and execute heuristics checks across different web domains. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

*Toughshield.Ai operates locally. Website analysis and message scanning are done locally or sent to your own self-hosted Flask API. No telemetry is collected or sent to third-party servers.*

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

---

## Privacy Policy

**Privacy Policy URL**
https://github.com/chandrajit/toughshield-ai/blob/main/PRIVACY.md

---

## Distribution

**Visibility**: Public
**Regions**: All regions
**Pricing**: Free

---

## Developer Info

**Publisher Name**
Chandrajit

**Contact Email**
chandrajit@example.com

**Support URL / Email**
https://github.com/chandrajit/toughshield-ai/issues

---

## Version History

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.0 | 2026-05-25 | Initial production release with Web Dashboard, ML classifiers, and Cookie shield. | Draft |
