const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path"),
    assert = require("assert");
const faces = {
    "home-2/journey-workshop.webp": [0.24, 0.04, 0.62, 0.33],
    "home-2/measurements.webp": [0.15, 0, 0.735, 0.45],
    "home-2/hero.webp": [0.44, 0.01, 0.6, 0.19],
    "about/hero.webp": [0.53, 0, 0.73, 0.27],
    "service-details/hero.webp": [0.23, 0, 0.54, 0.39],
    "gallery/hero.webp": [0.32, 0.04, 0.51, 0.3],
    "contact/hero.webp": [0.5, 0.1, 0.69, 0.37],
    "about/promise.webp": [0.48, 0.08, 0.75, 0.44],
    "blog/article-6.webp": [0.25, 0.06, 0.58, 0.46],
    "home-2/fabric-1.webp": [0.44, 0.04, 0.76, 0.47],
};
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
    const b = await chromium.launch({ headless: true, executablePath: exe }),
        p = await b.newPage(),
        report = { pages: [], images: [], errors: [] };
    p.on("pageerror", (e) => report.errors.push(e.message));
    for (const width of [320, 390, 768, 992, 1280, 1440, 1920]) {
        await p.setViewportSize({ width, height: 1000 });
        for (const name of Object.keys(require("./section-counts.json"))) {
            await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
            await p.evaluate(async () => {
                document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
                await document.fonts.ready;
                await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            const state = await p.evaluate((faceRegions) => {
                const issues = [],
                    images = [];
                for (const i of document.querySelectorAll('img[data-framing="person"]')) {
                    const s = getComputedStyle(i),
                        r = i.getBoundingClientRect(),
                        scale = Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight),
                        parts = s.objectPosition.split(" ").map(parseFloat);
                    const visibleWidth = r.width / scale,
                        visibleHeight = r.height / scale;
                    const left = (i.naturalWidth - visibleWidth) * (parts[0] / 100),
                        top = (i.naturalHeight - visibleHeight) * (parts[1] / 100);
                    const source = i.getAttribute("src").replace("../assets/images/", "");
                    const face = faceRegions[source];
                    if (top > 2) issues.push(source + ": top of people photograph still clipped");
                    if (face) {
                        const [x1, y1, x2, y2] = face;
                        if (
                            x1 * i.naturalWidth < left - 8 ||
                            x2 * i.naturalWidth > left + visibleWidth + 8 ||
                            y1 * i.naturalHeight < top - 8 ||
                            y2 * i.naturalHeight > top + visibleHeight + 8
                        )
                            issues.push(source + ": annotated head area outside visible crop");
                    }
                    images.push({
                        source,
                        position: s.objectPosition,
                        visibleCrop: { left, top, width: visibleWidth, height: visibleHeight },
                        faceChecked: !!face,
                    });
                }
                if (document.documentElement.scrollWidth > innerWidth + 1)
                    issues.push("Horizontal overflow");
                return { issues, images };
            }, faces);
            report.pages.push({ name, width });
            report.images.push(...state.images.map((i) => ({ ...i, page: name, width })));
            report.errors.push(...state.issues.map((e) => name + " " + width + ": " + e));
            if ([390, 1440].includes(width)) {
                await p.addStyleTag({
                    content: ".site-header,.skip-link{visibility:hidden!important}",
                });
                const folder = path.join(__dirname, "crop-review", String(width));
                fs.mkdirSync(folder, { recursive: true });
                const imgs = p.locator('img[data-framing="person"]');
                for (let i = 0; i < (await imgs.count()); i++) {
                    const image = imgs.nth(i),
                        src = await image.getAttribute("src"),
                        id = src
                            .replace("../assets/images/", "")
                            .replaceAll("/", "-")
                            .replace(".webp", ".jpg");
                    await image.screenshot({
                        path: path.join(folder, id),
                        type: "jpeg",
                        quality: 75,
                    });
                }
                if (name === "home-2")
                    await p.locator("#journey").screenshot({
                        path: path.join(
                            __dirname,
                            "screenshots",
                            "face-safe-journey-" + width + ".png",
                        ),
                    });
            }
        }
    }
    await b.close();
    fs.writeFileSync(
        path.join(__dirname, "image-framing-results.json"),
        JSON.stringify(report, null, 2),
    );
    console.log(
        JSON.stringify(
            {
                pageChecks: report.pages.length,
                imageChecks: report.images.length,
                annotatedHeadChecks: report.images.filter((i) => i.faceChecked).length,
                errors: report.errors,
            },
            null,
            2,
        ),
    );
    if (report.errors.length) process.exitCode = 1;
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
