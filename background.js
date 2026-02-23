chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

    if (msg.type === "GET_CODES") {

        fetch("http://localhost:3333/codes?domain=" + encodeURIComponent(msg.domain))
            .then(r => r.json())
            .then(codes => {
                sendResponse({ codes });
            })
            .catch(() => {
                sendResponse({ codes: [] });
            });

        return true;
    }

});