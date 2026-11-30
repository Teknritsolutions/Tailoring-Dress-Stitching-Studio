const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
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
    for (const w of [390, 768, 1024, 1440]) {
        await p.setViewportSize({ width: w, height: 1000 });
        await p.goto("http://127.0.0.1:4173/pages/about.html");
        await p.locator("#values").scrollIntoViewIfNeeded();
        await p.locator(".values-photo img").evaluate((i) => i.decode());
        const r = await p.evaluate(() => {
            const a = document.querySelector(".values-story").getBoundingClientRect(),
                b = document.querySelector("#values .feature-grid").getBoundingClientRect(),
                i = document.querySelector(".values-photo img");
            return {
                gap: Math.abs(a.bottom - b.bottom),
                loaded: i.naturalWidth > 0,
                overflow: document.documentElement.scrollWidth > innerWidth,
                side: a.right <= b.left,
            };
        });
        if (!r.loaded || r.overflow || (r.side && r.gap > 2)) throw Error(JSON.stringify({ w, r }));
        console.log(w + "px passed");
        if (w === 1440)
            await p
                .locator("#values")
                .screenshot({ path: "tests/screenshots/about-values-image.png" });
    }
    await b.close();
})();
