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
        p = await browser.newPage(),
        report = [];
    for (const theme of ["light", "dark"]) {
        await p.addInitScript((t) => localStorage.setItem("atelier-theme", t), theme);
        for (const width of [320, 390, 768, 1440]) {
            await p.setViewportSize({ width, height: 950 });
            for (const name of Object.keys(require("./section-counts.json"))) {
                await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
                await p.evaluate(() => document.fonts.ready);
                const state = await p.evaluate(() => {
                    const current = document.querySelector(".primary-nav a[aria-current='page']");
                    const parent = document.querySelector(".nav-dropdown-toggle.is-current");
                    return {
                        overflow: document.documentElement.scrollWidth > innerWidth + 1,
                        current: current && getComputedStyle(current).backgroundColor,
                        parent: parent && getComputedStyle(parent).backgroundColor,
                        logo: document.querySelector(".brand").innerText,
                    };
                });
                assert(!state.overflow, name + " at " + width);
                if (!["404", "coming-soon"].includes(name)) {
                    assert(
                        state.current && state.current !== "rgba(0, 0, 0, 0)",
                        name + " current page background",
                    );
                }
                if (
                    [
                        "index",
                        "home-2",
                        "services",
                        "service-details",
                        "blog",
                        "blog-details",
                    ].includes(name)
                )
                    assert(
                        state.parent && state.parent !== "rgba(0, 0, 0, 0)",
                        name + " parent background",
                    );
                report.push({ name, width, theme, ...state });
            }
        }
    }
    await p.setViewportSize({ width: 1440, height: 950 });
    await p.evaluate(() => localStorage.setItem("atelier-theme", "light"));
    await p.goto("http://127.0.0.1:4173/pages/home-2.html");
    await p.evaluate(() => {
        document.documentElement.dataset.theme = "light";
    });
    await p.getByRole("button", { name: "Home", exact: true }).hover();
    assert(await p.getByRole("link", { name: "Home Page 2", exact: true }).isVisible());
    await p.screenshot({ path: "tests/screenshots/aurel-logo-active-nav.png" });
    await browser.close();
    fs.writeFileSync(
        path.join(__dirname, "active-logo-results.json"),
        JSON.stringify(report, null, 2),
    );
    console.log(report.length + " page/theme/width checks passed.");
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
