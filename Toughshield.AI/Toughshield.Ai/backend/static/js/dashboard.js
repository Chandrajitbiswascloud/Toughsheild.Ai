// Dashboard Configuration & Execution
const API_BASE = window.location.origin;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Fetch statistics and render charts
    loadDashboardStats();

    // 2. Load simulated threat log history
    populateMockLogs();

    // 3. Register Form Event Listeners
    initSandboxes();
});

// Tab Switcher logic
function switchTab(evt, tabId) {
    const contents = document.querySelectorAll(".tester-content");
    contents.forEach(c => c.classList.remove("active"));

    const tabs = document.querySelectorAll(".tab-btn");
    tabs.forEach(t => t.classList.remove("active"));

    document.getElementById(tabId).classList.add("active");
    evt.currentTarget.classList.add("active");
}

// Fetch stats card & charts data from the Flask API
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        if (!response.ok) throw new Error("Failed to load statistics");

        const data = await response.json();

        // Update counters
        document.getElementById("stat-scans").innerText = data.urls_analyzed.toLocaleString();
        document.getElementById("stat-phishing").innerText = data.phishing_blocked.toLocaleString();
        document.getElementById("stat-messages").innerText = data.scam_messages_detected.toLocaleString();
        document.getElementById("stat-crypto").innerText = data.crypto_scams_blocked.toLocaleString();
        document.getElementById("stat-cookies").innerText = data.cookie_trackers_blocked.toLocaleString();

        // Update model status
        updateModelStatus("model-phishing-status", data.model_status.phishing_classifier);
        updateModelStatus("model-message-status", data.model_status.message_classifier);
        updateModelStatus("model-crypto-status", data.model_status.crypto_guardian);
        updateModelStatus("model-privacy-status", data.model_status.privacy_shield);

        // Render Analytics Chart
        initCharts(data.recent_trends);

    } catch (error) {
        console.error("Dashboard statistics loading failed:", error);
        // Fallback chart values
        initCharts({
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            phishing: [30, 45, 40, 60, 75, 55, 60],
            messages: [15, 25, 20, 35, 40, 30, 25],
            crypto: [2, 8, 5, 10, 15, 8, 10]
        });
    }
}

// Update model status widget displays
function updateModelStatus(elemId, statusText) {
    const elem = document.getElementById(elemId);
    if (!elem) return;

    const isActive = statusText.toLowerCase().includes("active");
    elem.innerHTML = `
        <span class="status-dot" style="background-color: ${isActive ? 'var(--success)' : 'var(--danger)'}; box-shadow: 0 0 8px ${isActive ? 'var(--success)' : 'var(--danger)'};"></span>
        ${statusText}
    `;
}

// Initialize threat matrix chart
let threatChartInstance = null;
function initCharts(trends) {
    const ctx = document.getElementById("threatChart").getContext("2d");
    
    if (threatChartInstance) {
        threatChartInstance.destroy();
    }

    threatChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trends.labels,
            datasets: [
                {
                    label: 'Phishing Intercepted',
                    data: trends.phishing,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                },
                {
                    label: 'Scam Messages',
                    data: trends.messages,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                },
                {
                    label: 'Crypto Shield Blocks',
                    data: trends.crypto,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                },
                {
                    label: 'Trackers Blocked',
                    data: trends.cookies || [110, 180, 150, 240, 310, 260, 290],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#9ca3af',
                        font: { family: 'Plus Jakarta Sans', size: 11, weight: '500' }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.03)' },
                    ticks: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans' } }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.03)' },
                    ticks: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans' } }
                }
            }
        }
    });
}

// Initialize sandbox API triggers
function initSandboxes() {
    // 1. URL Form Submit
    document.getElementById("url-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const urlInput = document.getElementById("url-input").value;
        const resultBox = document.getElementById("url-result-box");
        const submitBtn = document.getElementById("url-submit");

        setLoadingState(submitBtn, resultBox, true);

        try {
            const res = await fetch(`${API_BASE}/analyze-url`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: urlInput })
            });

            if (!res.ok) throw new Error("Server responded with error");
            const data = await res.json();
            renderAnalysisResult(resultBox, data.analysis, "url");

        } catch (err) {
            renderError(resultBox, err.message);
        } finally {
            setLoadingState(submitBtn, resultBox, false, "Analyze URL");
        }
    });

    // 2. Message Form Submit
    document.getElementById("msg-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const msgInput = document.getElementById("msg-input").value;
        const resultBox = document.getElementById("msg-result-box");
        const submitBtn = document.getElementById("msg-submit");

        setLoadingState(submitBtn, resultBox, true);

        try {
            const res = await fetch(`${API_BASE}/analyze-message`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: msgInput })
            });

            if (!res.ok) throw new Error("Server responded with error");
            const data = await res.json();
            renderAnalysisResult(resultBox, data.analysis, "message");

        } catch (err) {
            renderError(resultBox, err.message);
        } finally {
            setLoadingState(submitBtn, resultBox, false, "Analyze Text Content");
        }
    });

    // 3. Crypto Wallet Form Submit
    document.getElementById("wallet-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const walletInput = document.getElementById("wallet-input").value;
        const resultBox = document.getElementById("wallet-result-box");
        const submitBtn = document.getElementById("wallet-submit");

        setLoadingState(submitBtn, resultBox, true);

        try {
            const res = await fetch(`${API_BASE}/analyze-wallet`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: walletInput })
            });

            if (!res.ok) throw new Error("Server responded with error");
            const data = await res.json();
            renderAnalysisResult(resultBox, data.analysis, "wallet");

        } catch (err) {
            renderError(resultBox, err.message);
        } finally {
            setLoadingState(submitBtn, resultBox, false, "Analyze Wallet Prompt");
        }
    });

    // 4. Cookie Intercept Simulation Form Submit
    document.getElementById("cookie-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const cookieInput = document.getElementById("cookie-input").value;
        const resultBox = document.getElementById("cookie-result-box");
        const submitBtn = document.getElementById("cookie-submit");

        submitBtn.disabled = true;
        resultBox.innerHTML = `<div class="result-placeholder">Simulating interception...</div>`;

        setTimeout(() => {
            submitBtn.disabled = false;
            const trackerPatterns = ["_ga", "_gid", "_fbp", "ad", "pixel", "track", "analytics"];
            const isTracker = trackerPatterns.some(p => cookieInput.toLowerCase().includes(p));

            if (isTracker) {
                resultBox.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                        <div class="result-title" style="color: var(--danger);">🛡️ Intercepted & Blocked</div>
                        <div class="badge block">Risk Score: 100%</div>
                    </div>
                    <div class="result-details">
                        <strong>Action:</strong> Evicted tracker cookie parameter <code>${cookieInput}</code> from document storage.
                    </div>
                `;
                prependToLogTable("cookie", 100, "🛡️ Intercepted", `ad pixel, analytics tracker (${cookieInput})`);
                
                // Increment counters visually
                const countElem = document.getElementById("stat-cookies");
                let current = parseInt(countElem.innerText.replace(/,/g, "")) || 0;
                countElem.innerText = (current + 1).toLocaleString();
            } else {
                resultBox.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                        <div class="result-title" style="color: var(--success);">✅ Allowed</div>
                        <div class="badge pass">Risk Score: 0%</div>
                    </div>
                    <div class="result-details">
                        <strong>Action:</strong> Allowed safe cookie payload <code>${cookieInput}</code> to persist.
                    </div>
                `;
                prependToLogTable("cookie", 0, "✅ Allowed", "None");
            }
        }, 800);
    });
}

// UI State Handling Functions
function setLoadingState(btn, resultBox, isLoading, originalText = "") {
    if (isLoading) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner"></span> <span>Analyzing...</span>`;
        resultBox.innerHTML = `<div class="result-placeholder">Querying Toughshield classification matrix...</div>`;
    } else {
        btn.disabled = false;
        btn.innerHTML = `<span>${originalText}</span>`;
    }
}

// Parse Flask JSON output and structure inside Sandbox UI
function renderAnalysisResult(box, rawText, type) {
    // rawText is in format: "Status\nRisk Score:XX\nReasons:aa,bb"
    const lines = rawText.split('\n');
    const status = lines[0] || "Unknown Status";
    const scoreLine = lines.find(l => l.includes("Risk Score")) || "Risk Score: 0";
    const score = parseInt(scoreLine.split(":")[1]) || 0;
    const reasonsLine = lines.find(l => l.includes("Reasons")) || "Reasons: None";
    const reasons = reasonsLine.split(":")[1] || "None";

    let color = "var(--success)";
    let badgeClass = "badge pass";
    if (score >= 60 || status.includes("Dangerous") || status.includes("High Risk") || status.includes("Scam")) {
        color = "var(--danger)";
        badgeClass = "badge block";
    } else if (score >= 25 || status.includes("Suspicious")) {
        color = "var(--warning)";
        badgeClass = "badge warning";
    }

    box.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
            <div class="result-title" style="color: ${color};">${status}</div>
            <div class="${badgeClass}">Risk Score: ${score}%</div>
        </div>
        <div class="result-details">
            <strong>Triggers Triggered:</strong> ${reasons || "None"}
        </div>
    `;

    // Append to live table stream
    prependToLogTable(type, score, status, reasons);
}

function renderError(box, message) {
    box.innerHTML = `
        <div class="result-title" style="color: var(--danger);">Network Connection Error</div>
        <div class="result-details">${message}. Please ensure the Flask app.py is running on port 5000.</div>
    `;
}

// Simulated log activity generator
const mockThreatTemplates = [
    { type: "url", score: 85, status: "🚨 Dangerous", content: "http://metamask-login.security-verify.net", triggers: "fake domain, no https, ml phishing" },
    { type: "message", score: 65, status: "🚨 High Risk Scam", content: "URGENT: Click to verify account or card blocked", triggers: "urgent, click link, bank blocked" },
    { type: "wallet", score: 90, status: "🚨 Crypto Scam Detected", content: "Enter seed phrase to claim MetaMask airdrop reward", triggers: "seed phrase, claim reward, airdrop" },
    { type: "cookie", score: 100, status: "🛡️ Intercepted", content: "Blocked Google Analytics Tracker: _ga on doubleclick.net", triggers: "analytics, marketing tracker" },
    { type: "url", score: 15, status: "✅ Safe", content: "https://github.com/trending", triggers: "ml low risk" },
    { type: "message", score: 10, status: "✅ Looks Safe", content: "Hey can you send the document link?", triggers: "None" },
    { type: "cookie", score: 100, status: "🛡️ Intercepted", content: "Blocked Facebook Pixel Cookie: _fbp on facebook.com", triggers: "ad pixel, advertising tracking" },
    { type: "url", score: 40, status: "⚠ Suspicious", content: "http://bit.ly/secure-recover-account", triggers: "no https, bit.ly, login" }
];

function populateMockLogs() {
    const body = document.getElementById("log-body");
    body.innerHTML = "";

    const now = new Date();
    for (let i = 0; i < 6; i++) {
        const timeDiff = (i * 8) + 2; // e.g., 2 mins ago, 10 mins ago, etc.
        const logTime = new Date(now.getTime() - timeDiff * 60000);
        const item = mockThreatTemplates[i % mockThreatTemplates.length];
        
        appendRowToLog(body, logTime.toLocaleTimeString(), item.type, item.score, item.status, item.content, item.triggers);
    }
}

function appendRowToLog(body, timeStr, type, score, status, content, triggers) {
    const tr = document.createElement("tr");

    let badgeClass = "badge pass";
    if (score >= 60) badgeClass = "badge block";
    else if (score >= 25) badgeClass = "badge warning";

    tr.innerHTML = `
        <td style="color: var(--text-muted); font-size: 0.8rem;">${timeStr}</td>
        <td><strong>${type.toUpperCase()}</strong></td>
        <td><span class="${badgeClass}">${score}%</span></td>
        <td style="font-family: monospace; font-size: 0.8rem; color: #cbd5e1; max-width: 350px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${content}">
            ${content}
            <div style="font-size: 0.7rem; color: var(--text-muted); font-family: inherit;">Triggers: ${triggers}</div>
        </td>
        <td><span style="font-size: 0.8rem;">${status}</span></td>
    `;
    body.appendChild(tr);
}

function prependToLogTable(type, score, status, triggers) {
    const body = document.getElementById("log-body");
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    
    // Fallback display context
    let content = "Manual Sandbox Query";
    if (type === "url") content = document.getElementById("url-input").value;
    else if (type === "message") content = document.getElementById("msg-input").value;
    else if (type === "wallet") content = document.getElementById("wallet-input").value;

    const tr = document.createElement("tr");

    let badgeClass = "badge pass";
    if (score >= 60) badgeClass = "badge block";
    else if (score >= 25) badgeClass = "badge warning";

    tr.innerHTML = `
        <td style="color: var(--text-muted); font-size: 0.8rem;">${timeStr}</td>
        <td><strong>${type.toUpperCase()}</strong></td>
        <td><span class="${badgeClass}">${score}%</span></td>
        <td style="font-family: monospace; font-size: 0.8rem; color: #cbd5e1; max-width: 350px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${content}">
            ${content}
            <div style="font-size: 0.7rem; color: var(--text-muted); font-family: inherit;">Triggers: ${triggers}</div>
        </td>
        <td><span style="font-size: 0.8rem;">${status}</span></td>
    `;
    body.insertBefore(tr, body.firstChild);
}

// Log table search filtering
function filterLogs() {
    const input = document.getElementById("log-search");
    const filter = input.value.toUpperCase();
    const table = document.getElementById("log-body");
    const tr = table.getElementsByTagName("tr");

    for (let i = 0; i < tr.length; i++) {
        const tdType = tr[i].getElementsByTagName("td")[1];
        const tdContent = tr[i].getElementsByTagName("td")[3];
        const tdStatus = tr[i].getElementsByTagName("td")[4];

        if (tdType || tdContent || tdStatus) {
            const textValue = (tdType.textContent || tdType.innerText) + " " + 
                              (tdContent.textContent || tdContent.innerText) + " " + 
                              (tdStatus.textContent || tdStatus.innerText);
            if (textValue.toUpperCase().indexOf(filter) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}
