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
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const width of [390, 768, 1440])
        for (const name of ["404", "coming-soon"]) {
            await p.setViewportSize({ width, height: 1000 });
            await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
            if (await p.locator("header,footer").count()) throw Error("chrome present");
            await p.locator(".theme-toggle").click();
            await p.locator(".direction-toggle").click();
            if ((await p.locator("html").getAttribute("dir")) !== "rtl") throw Error("RTL");
            await p.locator(".direction-toggle").click();
            const overflow = await p.evaluate(
                () => document.documentElement.scrollWidth > innerWidth,
            );
            if (overflow) throw Error("overflow " + name + width);
            if (width === 1440) {
                await p.evaluate(() => (document.documentElement.dataset.theme = "light"));
                await p.screenshot({
                    path: "tests/screenshots/standalone-" + name + ".png",
                    fullPage: true,
                });
            }
            console.log(width + " " + name + " passed");
        }
    await p.goto("http://127.0.0.1:4173/pages/index.html");
    if (await p.locator(".footer-invitation").count()) throw Error("footer CTA");
    if ((await p.locator(".footer-contact .ui-icon").count()) !== 4) throw Error("icons");
    if (errors.length) throw Error(errors.join());
    console.log("Footer and no runtime errors passed");
    await b.close();
})();
