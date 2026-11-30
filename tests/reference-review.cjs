const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path");
(async () => {
    const browser = await chromium.launch({
        headless: true,
        executablePath: path.join(
            process.env.LOCALAPPDATA,
            "ms-playwright/chromium-1248/chrome-win64/chrome.exe",
        ),
    });
    const refs = require("./reference-review.json"),
        out = [];
    for (let i = 0; i < refs.length; i++) {
        const p = await browser.newPage();
        const record = { url: refs[i].url, views: [] };
        try {
            await p.goto(refs[i].url, { waitUntil: "domcontentloaded", timeout: 45000 });
            for (const width of [390, 768, 1440]) {
                await p.setViewportSize({ width, height: 950 });
                await p.waitForTimeout(300);
                await p.screenshot({
                    path: path.join(__dirname, "references", "ref-" + i + "-" + width + ".png"),
                    fullPage: false,
                });
                record.views.push(
                    await p.evaluate(() => ({
                        width: innerWidth,
                        title: document.title,
                        heading: document.querySelector("h1")?.innerText,
                        headingSize: document.querySelector("h1")
                            ? getComputedStyle(document.querySelector("h1")).fontSize
                            : null,
                        sections: document.querySelectorAll("section").length,
                        navigation: [...document.querySelectorAll("header nav a")]
                            .slice(0, 14)
                            .map((a) => a.innerText),
                        footerColumns: document.querySelector("footer")?.children.length,
                        overflow: document.documentElement.scrollWidth > innerWidth,
                    })),
                );
            }
        } catch (e) {
            record.error = e.message;
        }
        out.push(record);
        await p.close();
    }
    fs.writeFileSync(
        path.join(__dirname, "reference-visual-review.json"),
        JSON.stringify(out, null, 2),
    );
    // Fresh local hero captures after observed fixes.
    const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await p.goto("http://127.0.0.1:4173/pages/index.html");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, "home-desktop-final.png") });
    await p.setViewportSize({ width: 390, height: 1000 });
    await p.screenshot({ path: path.join(__dirname, "home-mobile-final.png") });
    await p.goto("http://127.0.0.1:4173/pages/home-2.html");
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.screenshot({ path: path.join(__dirname, "home2-desktop-final.png") });
    await browser.close();
    console.log("Five references checked at 390, 768 and 1440; local hero captures refreshed.");
})();
