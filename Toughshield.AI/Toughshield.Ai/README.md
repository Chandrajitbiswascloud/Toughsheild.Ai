# Toughshield.Ai 🛡️

Developed by **Chandrajit**

## Overview

Toughshield.Ai is an autonomous browser security agent that protects users from:



- Phishing Websites

- Scam Messages

- Crypto Wallet Scams



It uses machine learning + autonomous threat detection + browser intervention.



---



# Features



## 🎣 Phishing Detection

- ML phishing classification

- Risk scoring engine

- Automatic browser warnings



## 💬 Scam Message Detection

- NLP scam detection

- Social engineering detection



## ₿ Crypto Wallet Guardian

- Fake wallet prompt detection

- Seed phrase scam detection

- Wallet phishing alerts



---



# Tech Stack

- Python

- Flask

- Random Forest

- NLP Classifier

- JavaScript

- Chrome Extension



---



# ML Performance

- Phishing Model Accuracy: 96.7%



---



# Project Structure



```bash

toughshield-ai/

│

├── extension/

│   ├── manifest.json

│   ├── popup.html

│   ├── css/

│   │   └── styles.css

│   └── js/

│       ├── popup.js

│       └── content.js

│

├── backend/

│   ├── app.py

│   ├── requirements.txt

│   ├── models/

│   │   ├── phishing\_model.pkl

│   │   └── message\_model.pkl

│   │

│   └── training/

│       ├── phishing.csv

│       ├── spam.csv

│       ├── train\_phishing.py

│       └── train\_message.py

│

└── README.md

```



---



# Installation



## Clone Repository

```bash

git clone https://github.com/chandrajit/toughshield-ai.git

cd toughshield-ai

```



\---



\## Create Virtual Environment

```bash

cd backend



python -m venv venv

```



Activate:



\### Windows

```bash

venv\\Scripts\\activate

```



\### Mac/Linux

```bash

source venv/bin/activate

```



\---



\# Install Dependencies

```bash

pip install flask

pip install flask-cors

pip install pandas

pip install scikit-learn

pip install numpy

pip install joblib

```



OR



```bash

pip install -r requirements.txt

```



\---



\# Run Backend

```bash

python app.py

```



Runs on:



```text

http://127.0.0.1:5000

```



\---



\# Load Chrome Extension



Open:



```text

chrome://extensions

```



Enable:

\- Developer Mode



Click:

\- Load Unpacked



Select:



```text

extension/

```



\---



\# Train Models (Optional)

Phishing model:

```bash

python training/train\_phishing.py

```



Message model:

```bash

python training/train\_message.py

```



\---



\# Architecture



Observe → Analyze → Decide → Act



Agents:

\- Phishing Agent

\- Scam Detection Agent

\- Crypto Guardian



\---



\# Future Enhancements

\- Real-time threat feeds

\- Wallet drainer detection

\- Advanced autonomous agents



