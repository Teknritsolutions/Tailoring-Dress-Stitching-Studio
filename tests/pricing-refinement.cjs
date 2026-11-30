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
        await p.goto("http://127.0.0.1:4173/pages/pricing.html");
        await p.evaluate(async () => {
            document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
            await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
            await document.fonts.ready;
        });
        for (const theme of ["light", "dark"]) {
            await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
            const e = await p.evaluate(() => {
                const e = [];
                if (document.documentElement.scrollWidth > innerWidth) e.push("overflow");
                for (const i of document.images) if (!i.naturalWidth) e.push(i.src);
                for (const n of document.querySelectorAll(
                    ".price-card p,.price-card li,.price-card .btn,.price-list small,.faq-list summary,.faq-list p",
                ))
                    if (getComputedStyle(n).fontSize !== "16px") e.push("font " + n.className);
                return e;
            });
            if (e.length) throw Error(JSON.stringify({ width, theme, e }));
            if (width === 1440 && theme === "light")
                for (const id of [
                    "womens-pricing",
                    "kids-alterations",
                    "pricing-questions",
                    "quote",
                ])
                    await p
                        .locator("#" + id)
                        .screenshot({ path: "tests/screenshots/pricing-refined-" + id + ".png" });
        }
        await p.locator("#pricing-questions details").nth(1).locator("summary").click();
        if (
            !(await p.locator("#pricing-questions details").nth(1).getAttribute("open")) &&
            (await p.locator("#pricing-questions details").nth(1).getAttribute("open")) === null
        )
            throw Error("FAQ");
        console.log(width + " both themes passed");
    }
    await b.close();
})();
