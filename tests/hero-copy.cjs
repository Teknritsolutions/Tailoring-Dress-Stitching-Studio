const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path"),
    assert = require("assert");
(async () => {
    const dir = path.join(process.env.LOCALAPPDATA, "ms-playwright"),
        exe = fs.existsSync(chromium.executablePath())
            ? undefined
            : fs
                  .readdirSync(dir)
                  .filter((n) => /^chromium-/.test(n))
                  .sort()
                  .reverse()
                  .map((n) => path.join(dir, n, "chrome-win64/chrome.exe"))
                  .find(fs.existsSync);
    const browser = await chromium.launch({ headless: true, executablePath: exe }),
        page = await browser.newPage(),
        results = [];
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto("http://127.0.0.1:4173/pages/index.html");
        await page.evaluate(async () => {
            await document.fonts.ready;
            await document.querySelector(".hero-media>img").decode();
        });
        const state = await page.evaluate(() => {
            const style = (e) => {
                const s = getComputedStyle(e);
                return {
                    size: s.fontSize,
                    family: s.fontFamily,
                    weight: s.fontWeight,
                    lineHeight: s.lineHeight,
                    letterSpacing: s.letterSpacing,
                };
            };
            return {
                paragraph: style(document.querySelector(".hero-copy>p")),
                copy: [...document.querySelectorAll(".hero-trust>p,.craft-description")].map(style),
                overflow: document.documentElement.scrollWidth > innerWidth + 1,
            };
        });
        assert.equal(state.copy.length, 3);
        for (const text of state.copy) assert.deepEqual(text, state.paragraph);
        assert.equal(state.paragraph.size, "16px");
        assert(!state.overflow);
        results.push({ width, ...state });
        if ([390, 1440].includes(width))
            await page
                .locator("#hero")
                .screenshot({ path: "tests/screenshots/paragraph-match-" + width + ".png" });
    }
    await browser.close();
    fs.writeFileSync(
        path.join(__dirname, "hero-copy-results.json"),
        JSON.stringify(results, null, 2),
    );
    console.log(
        "All 3 support lines exactly match paragraph font, size, weight, line height and spacing at 320, 390, 768 and 1440px.",
    );
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
