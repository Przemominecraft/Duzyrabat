import express from "express";
import cors from "cors";
import puppeteer from "puppeteer";

const app = express();

app.use(cors());

const PORT = process.env.PORT || 3333;

let browser;
let ready = false;

async function startBrowser() {
    browser = await puppeteer.launch({
        headless: "new",
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu"
        ]
    });

    ready = true;
    console.log("🚀 Chrome uruchomiony");
}

await startBrowser();

async function scrapeCodes(domain) {
    const page = await browser.newPage();

    const url = `https://alerabat.com/kody-promocyjne/${domain}`;

    try {
        await page.goto(url, {
            waitUntil: "networkidle2",
            timeout: 30000
        });

        // kliknij wszystkie "Pokaż"
        const buttons = page.locator("button", { hasText: "Pokaż" });
        const count = await buttons.count();

        for (let i = 0; i < count; i++) {
            await buttons.nth(i).click().catch(() => {});
        }

        await page.waitForTimeout(3000);

        const codes = await page.$$eval("body *", els => {
            const found = [];
            els.forEach(el => {
                const text = el.innerText;
                if (text && text.match(/[A-Z0-9]{5,}/)) {
                    const matches = text.match(/[A-Z0-9]{5,}/g);
                    matches.forEach(m => found.push(m));
                }
            });
            return [...new Set(found)];
        });

        await page.close();
        return codes;

    } catch (e) {
        await page.close();
        return [];
    }
}

app.get("/codes", async (req, res) => {
    if (!ready) return res.json({ codes: [] });

    const hostname = req.query.domain;
    if (!hostname) return res.json({ codes: [] });

    const cleanDomain = hostname
        .replace("www.", "")
        .split(".")[0];

    const codes = await scrapeCodes(cleanDomain);

    res.json({ codes });
});

app.listen(PORT, () => {
    console.log("🔥 Server działa na porcie " + PORT);
});