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
    const p = await b.newPage();
    for (const width of [390, 768, 1440]) {
        await p.setViewportSize({ width, height: 900 });
        await p.goto("http://127.0.0.1:4173/pages/blog.html");
        await p.locator('[data-filter="Fabric Care"]').click();
        await p.waitForTimeout(800);
        const r = await p.evaluate(() => ({
            count: document.querySelectorAll("#article-grid article:not([hidden])").length,
            top: document.querySelector("#journal-stories").getBoundingClientRect().top,
            font: getComputedStyle(document.querySelector('[data-filter="Fabric Care"]')).fontSize,
            overflow: document.documentElement.scrollWidth > innerWidth,
        }));
        if (r.count !== 1 || r.top < 0 || r.top > 250 || r.font !== "16px" || r.overflow)
            throw Error(JSON.stringify(r));
        await p.locator('[data-filter="All"]').click();
        if ((await p.locator("#article-grid article:visible").count()) !== 6) throw Error("all");
        if (width === 1440)
            await p
                .locator("#newsletter")
                .screenshot({ path: "tests/screenshots/journal-newsletter-refined.png" });
        console.log(width + " passed");
    }
    await b.close();
})();
