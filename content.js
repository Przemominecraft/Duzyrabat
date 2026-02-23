let shown = false;

async function getCodes() {
    const domain = window.location.hostname;

    try {
        const res = await fetch(`http://localhost:3333/codes?domain=${domain}`);
        const data = await res.json();
        return data.codes || [];
    } catch (err) {
        console.log("Błąd połączenia z backendem:", err);
        return [];
    }
}

function showPopup(codes) {
    if (shown || codes.length === 0) return;
    shown = true;

    const popup = document.createElement("div");
    popup.id = "duzyrabat-popup";

    popup.innerHTML = `
    <div class="dr-header">
      <img src="${chrome.runtime.getURL("images/ludzik.png")}" class="dr-logo">
      <span>Znaleziono ${codes.length} kodów 🔥</span>
      <button id="dr-close">✖</button>
    </div>
    <div class="dr-body">
      <button id="dr-apply">Wpisz pierwszy kod</button>
    </div>
  `;

    document.body.appendChild(popup);

    const style = document.createElement("style");
    style.textContent = `
    #duzyrabat-popup {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 300px;
      background: white;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      border-radius: 12px;
      font-family: Arial, sans-serif;
      z-index: 999999;
      overflow: hidden;
    }

    .dr-header {
      background: #e42d31;
      color: white;
      padding: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .dr-logo {
      width: 26px;
      height: 26px;
      margin-right: 6px;
    }

    .dr-body {
      padding: 15px;
    }

    #dr-apply {
      width: 100%;
      padding: 10px;
      background: #e42d31;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
    }

    #dr-close {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      font-size: 14px;
    }
  `;
    document.head.appendChild(style);

    document.getElementById("dr-close").onclick = () => {
        popup.remove();
    };

    document.getElementById("dr-apply").onclick = () => {
        const input = document.querySelector("input[type='text'], input[type='search']");
        if (input) {
            input.value = codes[0];
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
            alert("Nie znaleziono pola na kod 😢");
        }
    };
}

window.addEventListener("load", () => {
    setTimeout(async () => {
        const codes = await getCodes();
        showPopup(codes);
    }, 2000);
});