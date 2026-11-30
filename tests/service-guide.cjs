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
    for (const width of [390, 768, 1024, 1440]) {
        await p.setViewportSize({ width, height: 1000 });
        await p.goto("http://127.0.0.1:4173/pages/services.html");
        for (const theme of ["light", "dark"]) {
            await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
            await p.locator("#comparison").scrollIntoViewIfNeeded();
            const r = await p.evaluate(() => ({
                count: document.querySelectorAll(".service-guide-card").length,
                overflow: document.documentElement.scrollWidth > innerWidth,
                sizes: [
                    ...document.querySelectorAll(
                        ".service-guide-card dd,.service-guide-process li",
                    ),
                ].map((n) => getComputedStyle(n).fontSize),
            }));
            if (r.count !== 4 || r.overflow || r.sizes.some((s) => s !== "16px"))
                throw Error(JSON.stringify(r));
            if (width === 1440 && theme === "light")
                await p
                    .locator("#comparison")
                    .screenshot({ path: "tests/screenshots/service-guide-redesign.png" });
        }
        console.log(width + "px both themes passed");
    }
    await b.close();
})();
