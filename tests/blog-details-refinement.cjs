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
        await p.goto("http://127.0.0.1:4173/pages/blog-details.html");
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
                for (const n of document.querySelectorAll(
                    ".prose p,.prose li,.article-toc a,.article-feature-image figcaption,.author-panel p,.share-links a",
                ))
                    if (getComputedStyle(n).fontSize !== "16px") e.push("font");
                for (const i of document.querySelectorAll(".article-feature-image img,.prose>img"))
                    if (
                        Math.abs(
                            i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight,
                        ) > 0.02
                    )
                        e.push("image ratio");
                return e;
            });
            if (errors.length) throw Error(JSON.stringify({ width, theme, errors }));
        }
        await p.locator(".article-toc a").nth(2).click();
        await p.waitForTimeout(700);
        const top = await p
            .locator("#consider-care")
            .evaluate((n) => n.getBoundingClientRect().top);
        if (top < 0 || top > 250) throw Error("toc navigation " + top);
        if (width === 1440) {
            await p.evaluate(() => (document.documentElement.dataset.theme = "light"));
            for (const id of [
                "article-image",
                "article-content",
                "author-sharing",
                "related-articles",
                "consultation",
            ])
                await p
                    .locator("#" + id)
                    .screenshot({ path: "tests/screenshots/blog-details-" + id + "-refined.png" });
        }
        console.log(width + " both themes and navigation passed");
    }
    await b.close();
})();
