from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)


# =========================
# Load Models
# =========================

phishing_model = joblib.load(
    "models/phishing_model.pkl"
)

try:
    message_model = joblib.load(
        "models/message_model.pkl"
    )
    MESSAGE_MODEL=True
except:
    MESSAGE_MODEL=False



@app.route("/")
def home():
    return render_template("dashboard.html")


@app.route("/stats")
def stats():
    # Return mock statistical data for the dashboard charts and widgets
    return jsonify({
        "urls_analyzed": 1420,
        "phishing_blocked": 847,
        "scam_messages_detected": 492,
        "crypto_scams_blocked": 81,
        "cookie_trackers_blocked": 1824,
        "model_status": {
            "phishing_classifier": "Active (Accuracy: 96.7%)",
            "message_classifier": "Active (Accuracy: 98.2%)" if MESSAGE_MODEL else "Inactive (Fallback Active)",
            "crypto_guardian": "Active (Heuristics)",
            "privacy_shield": "Active (Interception & Deletion)"
        },
        "recent_trends": {
            "labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            "phishing": [45, 62, 55, 78, 90, 65, 70],
            "messages": [20, 35, 30, 42, 50, 48, 38],
            "crypto": [5, 12, 8, 15, 20, 10, 15],
            "cookies": [110, 180, 150, 240, 310, 260, 290]
        }
    })



# =========================
# Threat Classification
# =========================
def classify(score):

    if score>=70:
        return "🚨 Dangerous"

    elif score>=30:
        return "⚠ Suspicious"

    else:
        return "✅ Safe"



# =========================
# Phishing Feature Extraction
# =========================
def extract_features(url):

    url=url.lower()

    features=[]

    # Based on dataset structure

    features.append(1)

    features.append(
        -1 if any(
            c.isdigit()
            for c in url
        ) else 1
    )

    features.append(
        -1 if len(url)>75 else 1
    )

    features.append(
        -1 if "bit.ly" in url else 1
    )

    features.append(
        -1 if "@" in url else 1
    )

    features.append(
        -1 if "//" in url[8:] else 1
    )

    features.append(
        -1 if "-" in url else 1
    )


    dots=url.count(".")

    if dots>3:
        features.append(-1)
    elif dots==3:
        features.append(0)
    else:
        features.append(1)


    features.append(
       1 if url.startswith(
       "https"
       ) else -1
    )


    defaults=[
      -1,1,1,1,1,1,1,1,
      0,1,1,1,1,-1,-1,
      1,-1,1,1,-1,1,-1
    ]

    features.extend(defaults)

    return np.array(
       [features]
    )



# =================================
# PHISHING AGENT
# =================================
@app.route(
"/analyze-url",
methods=["POST"]
)
def analyze_url():

    url=request.json["url"].lower()

    score=0
    reasons=[]


    suspicious_words=[
      "login",
      "verify",
      "secure",
      "wallet",
      "recover"
    ]

    for w in suspicious_words:
        if w in url:
            score+=15
            reasons.append(w)



    fake_domains=[
      "g00gle",
      "amaz0n",
      "paytm-secure"
    ]

    for d in fake_domains:
        if d in url:
            score+=50
            reasons.append(
              "fake domain"
            )


    if not url.startswith(
      "https"
    ):
        score+=20
        reasons.append(
          "no https"
        )



    # ML Layer
    try:

        X=extract_features(
            url
        )

        pred=phishing_model.predict(
            X
        )[0]


        # -1 phishing
        if pred==-1:
            score+=35
            reasons.append(
               "ml phishing detected"
            )

        else:
            reasons.append(
               "ml low risk"
            )

    except:
        reasons.append(
          "ml fallback"
        )



    risk=classify(score)


    return jsonify({
      "analysis":
      f"{risk}\n"
      f"Risk Score:{score}\n"
      f"Reasons:{','.join(reasons)}"
    })



# =================================
# MESSAGE SCAM AGENT
# =================================
@app.route(
"/analyze-message",
methods=["POST"]
)
def analyze_message():

    msg=request.json["message"]

    score=0
    reasons=[]


    patterns={
      "send otp":25,
      "verify account":25,
      "urgent":15,
      "click link":20,
      "bank blocked":25,
      "wallet support":30
    }


    for p,v in patterns.items():
        if p in msg.lower():
            score+=v
            reasons.append(p)



    # ML NLP layer
    if MESSAGE_MODEL:

        try:

            pred=message_model.predict(
              [msg]
            )[0]


            if pred==1:
                score+=35
                reasons.append(
                  "ml scam prediction"
                )

        except:
            reasons.append(
              "ml fallback"
            )



    if score>=60:
        risk="🚨 High Risk Scam"

    elif score>=25:
        risk="⚠ Suspicious Message"

    else:
        risk="✅ Looks Safe"



    return jsonify({
      "analysis":
      f"{risk}\n"
      f"Risk Score:{score}\n"
      f"Reasons:{','.join(reasons)}"
    })



# =================================
# CRYPTO WALLET GUARDIAN
# =================================
@app.route(
"/analyze-wallet",
methods=["POST"]
)
def analyze_wallet():

    txt=request.json["text"].lower()

    score=0
    reasons=[]


    triggers={
      "connect wallet":25,
      "seed phrase":40,
      "recover wallet":35,
      "airdrop claim":30,
      "approve transaction":35,
      "import wallet":35,
      "claim reward":25
    }


    for t,v in triggers.items():
        if t in txt:
            score+=v
            reasons.append(t)



    fake_wallet_sites=[
      "metamask-login",
      "walletconnect-secure"
    ]

    for site in fake_wallet_sites:
        if site in txt:
            score+=50
            reasons.append(
             "fake wallet domain"
            )



    if score>=60:
        risk="🚨 Crypto Scam Detected"

    elif score>=30:
        risk="⚠ Suspicious Wallet Prompt"

    else:
        risk="✅ Low Risk"



    return jsonify({
      "analysis":
      f"{risk}\n"
      f"Risk Score:{score}\n"
      f"Reasons:{','.join(reasons)}"
    })



if __name__=="__main__":
    app.run(
       debug=True,
       port=5000
    )