const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path");
(async () => {
    const d = path.join(process.env.LOCALAPPDATA, "ms-playwright");
    const exe = fs
        .readdirSync(d)
        .filter((n) => /^chromium-/.test(n))
        .sort()
        .reverse()
        .map((n) => path.join(d, n, "chrome-win64/chrome.exe"))
        .find(fs.existsSync);
    const b = await chromium.launch({ executablePath: exe });
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    await p.goto("http://127.0.0.1:4173/pages/pricing.html");
    const card = p.locator(".price-card").first(),
        img = card.locator("img");
    await card.scrollIntoViewIfNeeded();
    await p.mouse.move(0, 0);
    await p.waitForTimeout(450);
    if ((await img.evaluate((n) => getComputedStyle(n).opacity)) !== "0")
        throw Error("default image visible");
    await card.hover();
    await p.waitForTimeout(600);
    if ((await img.evaluate((n) => getComputedStyle(n).opacity)) !== "1")
        throw Error("hover hidden");
    await p.locator("#womens-pricing").screenshot({ path: "tests/screenshots/pricing-hover.png" });
    await p.mouse.move(0, 0);
    await card.locator("a").focus();
    await p.waitForTimeout(450);
    if ((await img.evaluate((n) => getComputedStyle(n).opacity)) !== "1")
        throw Error("focus hidden");
    await b.close();
    console.log("Default, hover and keyboard focus passed");
})();
