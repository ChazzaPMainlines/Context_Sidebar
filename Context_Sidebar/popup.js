document.addEventListener('DOMContentLoaded', () => {
    const domainDisplay = document.getElementById('domain-display');
    const notesArea = document.getElementById('notes-area');
    const statusIndicator = document.getElementById('status-indicator');

    let currentDomain = '';

    // Helper to show saved status
    function showSavedStatus() {
        statusIndicator.classList.add('visible');
        setTimeout(() => {
            statusIndicator.classList.remove('visible');
        }, 2000);
    }

    // 1. Get current tab URL
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length === 0) return;

        const tab = tabs[0];
        try {
            const url = new URL(tab.url);
            // Handle edge cases like chrome:// extensions or local files where hostname might be empty or specific
            if (url.protocol.startsWith('http')) {
                currentDomain = url.hostname;
            } else {
                currentDomain = 'Local/System Page';
            }
        } catch (e) {
            currentDomain = 'Unknown Source';
        }

        domainDisplay.textContent = currentDomain;

        // 2. Load existing notes
        if (currentDomain) {
            chrome.storage.local.get([currentDomain], (result) => {
                if (result[currentDomain]) {
                    notesArea.value = result[currentDomain];
                }
            });
        }
    });

    // 3. Auto-save on input
    let timeoutId;
    notesArea.addEventListener('input', () => {
        if (!currentDomain) return;

        const content = notesArea.value;

        // Debounce slightly to avoid hammering storage on every keystroke
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            const data = {};
            data[currentDomain] = content;

            chrome.storage.local.set(data, () => {
                showSavedStatus();
            });
        }, 500);
    });
});
