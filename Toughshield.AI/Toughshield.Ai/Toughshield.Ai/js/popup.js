// Toughshield.Ai - Extension UI Logic
const BACKEND_API = "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", () => {
    // 1. Establish connectivity state with backend
    checkBackendConnection();

    // 2. Fetch current tab URL
    initActiveTabUrl();

    // 3. Tab switching handlers
    initTabs();

    // 4. Form and Analysis listeners
    initScannerHandlers();

    // 5. Populate stats panel values
    loadStats();

    // 6. Initialize Privacy Shield controls
    initPrivacyShield();
});

// Check backend connectivity and update indicator
async function checkBackendConnection() {
    const dot = document.getElementById("conn-indicator").querySelector(".conn-dot");
    try {
        const res = await fetch(`${BACKEND_API}/stats`);
        if (res.ok) {
            dot.classList.add("online");
            dot.title = "Connected to Toughshield Server (Active)";
        }
    } catch (e) {
        dot.classList.remove("online");
        dot.title = "Toughshield Server Offline. Start Flask backend on port 5000.";
    }
}

// Extract current active browser tab URL
function initActiveTabUrl() {
    if (typeof chrome !== "undefined" && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs && tabs[0]) {
                const url = tabs[0].url;
                document.getElementById("currentUrl").innerText = url;
            }
        });
    } else {
        document.getElementById("currentUrl").innerText = "https://example-phishing-bank.net/login";
    }
}

// Setup popup panels tab navigation
function initTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            const panels = document.querySelectorAll(".panel");
            panels.forEach(p => p.classList.remove("active"));

            const target = tab.getAttribute("data-target");
            document.getElementById(target).classList.add("active");
        });
    });
}

// Populate stats counts
async function loadStats() {
    try {
        const res = await fetch(`${BACKEND_API}/stats`);
        if (res.ok) {
            const data = await res.json();
            // Display fraction of stats
            document.getElementById("local-phish-count").innerText = Math.round(data.phishing_blocked / 10);
            document.getElementById("local-scam-count").innerText = Math.round(data.scam_messages_detected / 10);
        }
    } catch (e) {
        // Fallbacks
        document.getElementById("local-phish-count").innerText = "24";
        document.getElementById("local-scam-count").innerText = "18";
    }
}

// Scanner controllers
function initScannerHandlers() {
    // Character counter for message textarea
    const msgInput = document.getElementById("messageInput");
    const countDisplay = document.getElementById("char-count");
    if (msgInput) {
        msgInput.addEventListener("input", () => {
            countDisplay.innerText = msgInput.value.length;
        });
    }

    // URL scanner button click
    const checkUrlBtn = document.getElementById("checkUrl");
    if (checkUrlBtn) {
        checkUrlBtn.addEventListener("click", async () => {
            const urlText = document.getElementById("currentUrl").innerText;
            const resultBox = document.getElementById("urlResult");
            const gaugeContainer = document.getElementById("url-gauge-container");
            
            setBtnLoading(checkUrlBtn, true, "Analyzing...");
            resultBox.innerHTML = `<div class="result-placeholder">Querying prediction engine...</div>`;
            gaugeContainer.style.display = "none";

            try {
                const response = await fetch(`${BACKEND_API}/analyze-url`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: urlText })
                });

                if (!response.ok) throw new Error("Connection failed");
                const data = await response.json();
                
                parseAndDisplayResult(data.analysis, resultBox, "url-gauge-container", "url-gauge-fill", "url-risk-value");
                incrementLocalStat("local-phish-count");
            } catch (err) {
                displayBoxError(resultBox, err.message);
            } finally {
                setBtnLoading(checkUrlBtn, false, "Analyze Website");
            }
        });
    }

    // Message scanner button click
    const checkMsgBtn = document.getElementById("checkMessage");
    if (checkMsgBtn) {
        checkMsgBtn.addEventListener("click", async () => {
            const msgText = document.getElementById("messageInput").value;
            const resultBox = document.getElementById("messageResult");
            const gaugeContainer = document.getElementById("msg-gauge-container");

            if (!msgText.trim()) {
                resultBox.innerHTML = `<div class="result-placeholder" style="color: var(--accent-red)">Please enter message text to scan.</div>`;
                return;
            }

            setBtnLoading(checkMsgBtn, true, "Scanning...");
            resultBox.innerHTML = `<div class="result-placeholder">Evaluating natural language model...</div>`;
            gaugeContainer.style.display = "none";

            try {
                const response = await fetch(`${BACKEND_API}/analyze-message`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: msgText })
                });

                if (!response.ok) throw new Error("Connection failed");
                const data = await response.json();

                parseAndDisplayResult(data.analysis, resultBox, "msg-gauge-container", "msg-gauge-fill", "msg-risk-value");
                incrementLocalStat("local-scam-count");
            } catch (err) {
                displayBoxError(resultBox, err.message);
            } finally {
                setBtnLoading(checkMsgBtn, false, "Analyze Content");
            }
        });
    }
}

// Button loading status
function setBtnLoading(btn, isLoading, text) {
    if (isLoading) {
        btn.disabled = true;
        btn.innerHTML = `<span class="btn-spinner"></span> <span>${text}</span>`;
    } else {
        btn.disabled = false;
        btn.innerHTML = `<span>${text}</span>`;
    }
}

// Display errors
function displayBoxError(box, errorMsg) {
    box.innerHTML = `
        <div class="res-header" style="color: var(--accent-red)">Connection Error</div>
        <div class="res-reasons">Toughshield Server offline. Triage: Ensure backend is running locally.</div>
    `;
}

// Parse Flask analysis strings and draw the gauge
function parseAndDisplayResult(analysisText, resultBox, gaugeContainerId, gaugeFillId, gaugeValueId) {
    const lines = analysisText.split('\n');
    const status = lines[0] || "Unknown Risk";
    const scoreLine = lines.find(l => l.includes("Risk Score")) || "Risk Score:0";
    const score = parseInt(scoreLine.split(":")[1]) || 0;
    const reasonsLine = lines.find(l => l.includes("Reasons")) || "Reasons: None";
    const reasons = reasonsLine.split(":")[1] || "None";

    let color = "var(--accent-green)";
    let gaugeGradient = "";
    if (score >= 60 || status.includes("Dangerous") || status.includes("High Risk") || status.includes("Scam")) {
        color = "var(--accent-red)";
        gaugeGradient = `conic-gradient(var(--accent-red) ${score}%, rgba(255, 255, 255, 0.05) ${score}% 100%)`;
    } else if (score >= 25 || status.includes("Suspicious")) {
        color = "var(--accent-yellow)";
        gaugeGradient = `conic-gradient(var(--accent-yellow) ${score}%, rgba(255, 255, 255, 0.05) ${score}% 100%)`;
    } else {
        gaugeGradient = `conic-gradient(var(--accent-green) ${score}%, rgba(255, 255, 255, 0.05) ${score}% 100%)`;
    }

    // Display gauge
    const container = document.getElementById(gaugeContainerId);
    const fill = document.getElementById(gaugeFillId);
    const valDisplay = document.getElementById(gaugeValueId);
    
    container.style.display = "flex";
    fill.style.background = gaugeGradient;
    valDisplay.innerText = `${score}%`;
    valDisplay.style.color = color;

    // Render detailed text
    resultBox.innerHTML = `
        <div class="res-header" style="color: ${color}">
            <span>${status}</span>
        </div>
        <div class="res-reasons"><strong>Triggered:</strong> ${reasons}</div>
    `;
}

// Simple counter increment
function incrementLocalStat(statId) {
    const elem = document.getElementById(statId);
    if (elem) {
        let count = parseInt(elem.innerText) || 0;
        elem.innerText = count + 1;
    }
}

// Initialize Privacy Shield controls and listeners
async function initPrivacyShield() {
    const toggle = document.getElementById("cookie-blocker-toggle");
    const badge = document.getElementById("blocked-count-badge");
    const clearBtn = document.getElementById("clearCookiesLogs");

    if (!toggle || !badge || !clearBtn) return;

    // Initialize state from storage
    if (typeof chrome !== "undefined" && chrome.storage) {
        const { cookieShieldActive = true } = await chrome.storage.local.get("cookieShieldActive");
        toggle.checked = cookieShieldActive;

        // Toggle state listener
        toggle.addEventListener("change", async () => {
            await chrome.storage.local.set({ cookieShieldActive: toggle.checked });
        });

        // Load logs initially
        renderBlockedCookies();

        // Clear logs click listener
        clearBtn.addEventListener("click", async () => {
            await chrome.storage.local.set({ blockedCookies: [], totalBlockedCount: 0 });
            chrome.action.setBadgeText({ text: "" });
            renderBlockedCookies();
        });

        // Reactive listener for background storage updates
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area === "local" && (changes.blockedCookies || changes.totalBlockedCount)) {
                renderBlockedCookies();
            }
        });
    } else {
        // Dev fallback
        toggle.checked = true;
        badge.innerText = "12 Blocked";
    }
}

// Fetch blocked cookies list and render inside popup
async function renderBlockedCookies() {
    const list = document.getElementById("blocked-cookies-list");
    const badge = document.getElementById("blocked-count-badge");

    if (!list || !badge) return;

    if (typeof chrome === "undefined" || !chrome.storage) {
        return;
    }

    const { blockedCookies = [], totalBlockedCount = 0 } = await chrome.storage.local.get(["blockedCookies", "totalBlockedCount"]);
    
    badge.innerText = `${totalBlockedCount} Blocked`;

    if (blockedCookies.length === 0) {
        list.innerHTML = `<div class="result-placeholder">No trackers blocked yet.</div>`;
        return;
    }

    list.innerHTML = blockedCookies.map(item => `
        <div class="cookie-item">
            <div class="cookie-meta">
                <span class="cookie-name-txt">${item.name}</span>
                <span class="cookie-domain-txt">${item.domain}</span>
            </div>
            <span class="cookie-time">${item.timestamp}</span>
        </div>
    `).join("");
}