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
        await p.setViewportSize({ width, height: 800 });
        await p.goto("http://127.0.0.1:4173/pages/fabric-gallery.html");
        await p.locator('[data-filter="Silk"]').click();
        await p.waitForTimeout(850);
        if ((await p.locator("#fabric-grid figure:visible").count()) !== 3) throw Error("filter");
        const top = await p
            .locator("#fabric-collection")
            .evaluate((n) => n.getBoundingClientRect().top);
        if (top < 0 || top > 250) throw Error("scroll " + top);
        await p.locator('[data-fabric-choice="Linen"]').click();
        await p.waitForTimeout(850);
        if ((await p.locator("#fabric-grid figure:visible").count()) !== 3)
            throw Error("guide navigation");
        await p.locator(".gallery-open:visible").first().click();
        await p.locator(".lightbox-content img").evaluate((i) => i.decode());
        const r = await p.locator(".lightbox").evaluate((n) => ({
            scroll: n.scrollHeight - n.clientHeight,
            bottom: n.getBoundingClientRect().bottom,
            overflow: document.documentElement.scrollWidth > innerWidth,
        }));
        if (r.scroll > 2 || r.bottom > 800 || r.overflow) throw Error(JSON.stringify({ width, r }));
        await p.locator(".lightbox-next").click();
        if (width === 1440)
            await p.screenshot({ path: "tests/screenshots/fabric-preview-refined.png" });
        await p.keyboard.press("Escape");
        if (width === 1440) {
            await p
                .locator("#fabric-guide")
                .screenshot({ path: "tests/screenshots/fabric-guide-refined.png" });
            await p
                .locator("#fabric-consultation")
                .screenshot({ path: "tests/screenshots/fabric-cta-refined.png" });
        }
        console.log(width + " passed");
    }
    await b.close();
})();
