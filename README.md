# Toughshield.Ai 🛡️

> An autonomous browser security agent that detects phishing websites, intercepts scam messages, and flags crypto wallet credential traps in real time using Python (Flask), Scikit-Learn, NLP, and a Manifest V3 Chrome Extension.

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Backend-Flask-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn-F7931E?logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Chrome Extension](https://img.shields.io/badge/Extension-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Developed by Chandrajit Biswas**

---

## Overview

Toughshield.Ai follows an **Observe → Analyze → Decide → Act** pipeline to protect users while browsing:

- **🎣 Phishing Detection** — Random Forest phishing classification (96.7% reported accuracy), URL feature extraction, risk scoring engine, and real-time browser warnings.
- **💬 Scam Message Detection** — NLP-based spam and social-engineering detection for suspicious messages and lures.
- **₿ Crypto Wallet Guardian** — Flags fake wallet prompts, seed-phrase scams, and wallet-phishing indicators.
- **📊 Security Dashboard** — Flask web dashboard (`/` and `/stats`) for monitoring detection activity.

---

## Architecture

```mermaid
flowchart LR
  TAB["Web Page & Cookies"]

  subgraph Ext["Chrome Extension (Manifest V3)"]
    PAGE["content.js (URL / Text / Form Checks)"]
    COOK["background.js (Cookie Shield)"]
    POP["popup.js"]
  end

  subgraph Flask["Flask Backend (app.py :5000)"]
    URLS["POST /analyze-url"]
    MSGS["POST /analyze-message"]
    WALL["POST /analyze-wallet (heuristics)"]
    STAT["GET /stats"]
    DASH["GET / (dashboard.html)"]
  end

  subgraph Models["Saved ML Models"]
    PM["phishing_model.pkl"]
    MM["message_model.pkl"]
  end

  TAB <--> PAGE
  TAB <-->|"blocks trackers"| COOK
  POP --> URLS & MSGS & STAT
  URLS --> PM
  MSGS --> MM
  STAT --> DASH
```

---

## Project Structure

```text
.
├── LICENSE
├── README.md
└── Toughshield.AI/Toughshield.Ai/
    ├── CHROMEWEBSTORE.md
    ├── package_extension.py       # Packages the extension for distribution
    ├── extension/                 # Chrome Extension (Manifest V3)
    │   ├── manifest.json
    │   ├── popup.html
    │   ├── css/styles.css
    │   ├── icons/
    │   └── js/
    │       ├── background.js      # Background service worker
    │       ├── content.js         # Page inspection & warning injection
    │       └── popup.js           # Extension popup logic
    └── backend/                   # Flask ML API & Dashboard
        ├── app.py                 # API routes (loads .pkl models directly)
        ├── test_app.py            # Backend tests
        ├── requirements.txt       # Python dependencies
        ├── detectors/             # Standalone URL, message, key & risk modules
        ├── models/                # Trained phishing_model.pkl & message_model.pkl
        ├── templates/ & static/   # Web dashboard UI
        └── training/              # CSV datasets & model training scripts
```

---

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Toughshield.Ai web dashboard |
| `GET` | `/stats` | Detection statistics |
| `POST` | `/analyze-url` | Analyze a URL for phishing risk |
| `POST` | `/analyze-message` | Analyze text/message content for scams |
| `POST` | `/analyze-wallet` | Analyze wallet/seed-phrase risk indicators |

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Chandrajitbiswascloud/Toughsheild.Ai.git
cd Toughsheild.Ai/Toughshield.AI/Toughshield.Ai
```

### 2. Set Up & Run the Flask Backend

```bash
cd backend
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Linux / macOS:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

The backend runs on `http://127.0.0.1:5000`.

### 3. Load the Chrome Extension

1. Open `chrome://extensions/` in Google Chrome (or another Chromium browser).
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked**.
4. Select `Toughshield.AI/Toughshield.Ai/extension/`.

### 4. Retrain Models *(Optional)*

```bash
cd backend
python training/train_phishing.py
python training/train_message.py
```

---

## Tech Stack

- **Backend & ML:** Python, Flask, Flask-CORS, Scikit-Learn (Random Forest & NLP), Pandas, NumPy, Joblib
- **Extension:** JavaScript, HTML5, CSS3, Chrome Extensions Manifest V3

---

## Roadmap

- Real-time threat intelligence feeds
- Wallet drainer pattern detection
- Expanded autonomous protection rules

---

## Contributing

Contributions, issues, and feature requests are welcome. Feel free to open an issue or submit a pull request.

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
