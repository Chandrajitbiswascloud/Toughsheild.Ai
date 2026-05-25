// Toughshield.Ai - Background Privacy & Cookie Shield Service Worker

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(async () => {
    const settings = await chrome.storage.local.get(["cookieShieldActive", "blockedCookies", "totalBlockedCount"]);
    
    // Set default values if not already present
    if (settings.cookieShieldActive === undefined) {
        await chrome.storage.local.set({ cookieShieldActive: true });
    }
    if (settings.blockedCookies === undefined) {
        await chrome.storage.local.set({ blockedCookies: [] });
    }
    if (settings.totalBlockedCount === undefined) {
        await chrome.storage.local.set({ totalBlockedCount: 0 });
    } else if (settings.totalBlockedCount > 0) {
        // Restore badge text on reload if there's a history
        chrome.action.setBadgeText({ text: String(settings.totalBlockedCount) });
        chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
    }
});

// Listener for Cookie mutations
chrome.cookies.onChanged.addListener(async (changeInfo) => {
    // We only inspect cookies when they are created or updated (not removed)
    if (changeInfo.removed) return;

    try {
        const { cookieShieldActive = true } = await chrome.storage.local.get("cookieShieldActive");
        if (!cookieShieldActive) return;

        const cookie = changeInfo.cookie;
        
        // Fingerprint tracker cookies based on common marketing/analytics naming patterns
        const trackerPatterns = [
            "_ga", "_gid", "_fbp", "ads", "track", "pixel", "analytics", 
            "doubleclick", "utm_", "visitor", "session_id", "marketing"
        ];

        const cookieNameLower = cookie.name.toLowerCase();
        const cookieDomainLower = cookie.domain.toLowerCase();

        const isTracker = trackerPatterns.some(pattern => 
            cookieNameLower.includes(pattern) || cookieDomainLower.includes(pattern)
        );

        if (isTracker) {
            // Reconstruct absolute URL to delete cookie
            const protocol = cookie.secure ? "https:" : "http:";
            const domain = cookie.domain.startsWith(".") ? cookie.domain.substring(1) : cookie.domain;
            const cookieUrl = `${protocol}//${domain}${cookie.path}`;

            // Remove/block cookie
            await chrome.cookies.remove({
                url: cookieUrl,
                name: cookie.name
            });

            // Log details in chrome.storage.local
            const { blockedCookies = [], totalBlockedCount = 0 } = await chrome.storage.local.get(["blockedCookies", "totalBlockedCount"]);
            
            const logEntry = {
                id: Date.now() + Math.random().toString(36).substring(2, 7),
                name: cookie.name,
                domain: cookie.domain,
                path: cookie.path,
                value: cookie.value ? (cookie.value.substring(0, 12) + "...") : "empty",
                timestamp: new Date().toLocaleTimeString()
            };

            // Prepend new entry, limit array to 100 entries to prevent memory leak
            const updatedLogs = [logEntry, ...blockedCookies].slice(0, 100);
            const newCount = totalBlockedCount + 1;

            await chrome.storage.local.set({
                blockedCookies: updatedLogs,
                totalBlockedCount: newCount
            });

            // Update Extension Icon Badge
            chrome.action.setBadgeText({ text: String(newCount) });
            chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
            
            console.log(`[Toughshield Shield] Blocked tracker cookie: ${cookie.name} from ${cookie.domain}`);
        }
    } catch (err) {
        console.error("[Toughshield Shield] Error processing cookie event:", err);
    }
});
