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
        await p.goto("http://127.0.0.1:4173/pages/contact.html", { waitUntil: "domcontentloaded" });
        await p.locator(".studio-select-trigger").first().waitFor();
        for (const theme of ["light", "dark"]) {
            await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
            const r = await p.evaluate(() => {
                const a = document.querySelector(".booking-intro").getBoundingClientRect(),
                    b = document.querySelector(".appointment-form").getBoundingClientRect();
                return {
                    overflow: document.documentElement.scrollWidth > innerWidth,
                    gap: Math.abs(a.height - b.height),
                    side: a.right <= b.left,
                    map: document.querySelector(".studio-map iframe").src,
                };
            });
            if (r.overflow || (r.side && r.gap > 2) || !r.map.includes("maps.google.com"))
                throw Error(JSON.stringify({ width, theme, r }));
        }
        await p.locator("#garment-trigger").click();
        const first = p.locator("#garment-options button").first();
        await p.mouse.move(0, 0);
        if (
            (await first.evaluate((n) => getComputedStyle(n).backgroundColor)) !==
            "rgba(0, 0, 0, 0)"
        )
            throw Error("default colored");
        await p.locator("#garment-options button").nth(1).click();
        if ((await p.locator("#garment").inputValue()) !== "Custom blouse")
            throw Error("selection");
        await p.locator("#time-trigger").focus();
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("Enter");
        if ((await p.locator("#time").inputValue()) !== "10:00") throw Error("keyboard");
        if (width === 1440) {
            await p.evaluate(() => (document.documentElement.dataset.theme = "light"));
            for (const id of ["contact-details", "appointment", "contact-faq"]) {
                const loc = p.locator("#" + id);
                if (await loc.count())
                    await loc.screenshot({
                        path: "tests/screenshots/contact-refined-" + id + ".png",
                    });
            }
        }
        console.log(width + " passed");
    }
    await b.close();
})();
