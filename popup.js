document.addEventListener("DOMContentLoaded", async () => {
    const status = document.getElementById("status");

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const url = new URL(tab.url);
        const parts = url.hostname.replace("www.", "").split(".");
        const domain = parts.length >= 2
            ? parts[parts.length - 2]
            : parts[0];

        const response = await fetch(
            `http://localhost:3333/codes?domain=${domain}`
        );

        const codes = await response.json();

        if (codes.length > 0) {
            status.innerHTML = `Znaleziono ${codes.length} kodów 🔥`;
        } else {
            status.innerHTML = "Brak kodów 😢";
        }

    } catch (e) {
        status.innerHTML = "Błąd połączenia z backendem ❌";
    }
});