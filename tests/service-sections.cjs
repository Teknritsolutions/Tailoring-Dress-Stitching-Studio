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
    for (const width of [390, 768, 1024, 1440])
        for (const name of ["services", "service-details"]) {
            await p.setViewportSize({ width, height: 1000 });
            await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
            await p.evaluate(async () => {
                document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
                await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
                await document.fonts.ready;
            });
            for (const theme of ["light", "dark"]) {
                await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
                const errors = await p.evaluate(() => {
                    const e = [];
                    if (document.documentElement.scrollWidth > innerWidth) e.push("overflow");
                    for (const i of document.images) if (!i.naturalWidth) e.push(i.src);
                    for (const s of document.querySelectorAll(".detail-image-story")) {
                        const a = s.getBoundingClientRect(),
                            b = s.nextElementSibling.getBoundingClientRect();
                        if (a.right <= b.left && Math.abs(a.bottom - b.bottom) > 2)
                            e.push("column alignment");
                    }
                    return e;
                });
                if (errors.length) throw Error(JSON.stringify({ width, name, theme, errors }));
                if (width === 1440 && theme === "light") {
                    for (const id of name === "services"
                        ? ["comparison", "consultation"]
                        : ["overview", "stitching-process", "pricing-faq", "related-services"])
                        await p
                            .locator("#" + id)
                            .screenshot({ path: "tests/screenshots/refined-" + id + ".png" });
                }
            }
            console.log(width + " " + name + " both themes passed");
        }
    await b.close();
})();
