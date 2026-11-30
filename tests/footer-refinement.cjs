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
    let count = 0;
    for (const width of [390, 768, 1440])
        for (const file of fs
            .readdirSync("pages")
            .filter((n) => n.endsWith(".html") && !["404.html", "coming-soon.html"].includes(n))) {
            await p.setViewportSize({ width, height: 1000 });
            await p.goto("http://127.0.0.1:4173/pages/" + file);
            await p.evaluate(() => document.fonts.ready);
            for (const theme of ["light", "dark"]) {
                await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
                const r = await p.evaluate(() => ({
                    overflow: document.documentElement.scrollWidth > innerWidth,
                    headings: [...document.querySelectorAll(".footer-grid h3")].map((n) =>
                        parseFloat(getComputedStyle(n).fontSize),
                    ),
                    links: [...document.querySelectorAll(".footer-grid>div>a:not(.brand)")].map(
                        (n) => getComputedStyle(n).fontSize,
                    ),
                }));
                if (
                    r.overflow ||
                    r.headings.some((v) => v < 22) ||
                    r.links.some((v) => v !== "16px")
                )
                    throw Error(JSON.stringify({ width, file, theme, r }));
                count++;
            }
            if (file === "index.html" && width === 1440) {
                await p.evaluate(() => (document.documentElement.dataset.theme = "light"));
                await p
                    .locator(".site-footer")
                    .screenshot({ path: "tests/screenshots/premium-footer-desktop.png" });
            }
        }
    console.log(count + " footer viewport/theme checks passed");
    await b.close();
})();
