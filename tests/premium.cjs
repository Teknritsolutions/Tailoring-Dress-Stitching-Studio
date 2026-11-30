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
    const b = await chromium.launch({ headless: true, executablePath: exe }),
        p = await b.newPage(),
        report = { checks: [], errors: [] };
    p.on("pageerror", (e) => report.errors.push(e.message));
    for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
        await p.setViewportSize({ width, height: 1000 });
        for (const page of ["index", "home-2", "contact"]) {
            await p.goto("http://127.0.0.1:4173/pages/" + page + ".html");
            await p.evaluate(async () => {
                document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
                await document.fonts.ready;
                await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            const s = await p.evaluate(() => {
                const errors = [];
                if (document.documentElement.scrollWidth > innerWidth + 1)
                    errors.push("Horizontal overflow");
                if (
                    document.querySelector(".theme-toggle").nextElementSibling !==
                    document.querySelector(".direction-toggle")
                )
                    errors.push("RTL control order");
                if (innerWidth >= 1280) {
                    const logo = document
                            .querySelector(".header-inner>.brand")
                            .getBoundingClientRect(),
                        nav = document.querySelector(".primary-nav").getBoundingClientRect(),
                        actions = document.querySelector(".header-actions").getBoundingClientRect();
                    if (Math.abs(nav.left - logo.right - (actions.left - nav.right)) > 2)
                        errors.push("Navigation side gaps differ");
                    if (
                        parseFloat(getComputedStyle(document.querySelector(".primary-nav")).gap) <
                        26
                    )
                        errors.push("Navigation gap too small");
                }
                for (const row of document.querySelectorAll(".button-row,.appointment-actions")) {
                    const buttons = [...row.querySelectorAll(":scope>.btn")];
                    if (buttons.length < 2) continue;
                    const rects = buttons.map((b) => b.getBoundingClientRect());
                    if (
                        Math.max(...rects.map((r) => r.width)) -
                            Math.min(...rects.map((r) => r.width)) >
                        2
                    )
                        errors.push("Paired button widths differ");
                    if (
                        Math.max(...rects.map((r) => r.height)) -
                            Math.min(...rects.map((r) => r.height)) >
                        2
                    )
                        errors.push("Paired button heights differ");
                }
                const fabrics = [...document.querySelectorAll(".fabric-preview figure")];
                for (const first of fabrics) {
                    const peers = fabrics.filter(
                        (f) =>
                            Math.abs(
                                f.getBoundingClientRect().top - first.getBoundingClientRect().top,
                            ) < 2,
                    );
                    const tops = peers.map(
                        (f) => f.querySelector("figcaption").getBoundingClientRect().top,
                    );
                    if (Math.max(...tops) - Math.min(...tops) > 2)
                        errors.push("Fabric caption baselines differ");
                }
                for (const portrait of document.querySelectorAll(".client-identity img")) {
                    const r = portrait.getBoundingClientRect();
                    if (
                        Math.abs(r.width - r.height) > 1 ||
                        r.width !== 52 ||
                        getComputedStyle(portrait).borderRadius !== "50%" ||
                        !portrait.naturalWidth
                    )
                        errors.push("Portrait sizing or loading");
                }
                for (const name of document.querySelectorAll(".client-name"))
                    if (getComputedStyle(name).fontSize !== "16px") errors.push("Client name size");
                if (document.body.innerText.includes("Illustrative client experiences."))
                    errors.push("Old testimonial caption remains");
                if (document.querySelector(".bi-arrow-up-right"))
                    errors.push("Diagonal button arrow remains");
                for (const input of document.querySelectorAll("form input"))
                    if (!input.placeholder) errors.push("Missing input placeholder " + input.id);
                for (const select of document.querySelectorAll("form select"))
                    if (select.options[0].text === "Choose an option")
                        errors.push("Generic select cue");
                return errors;
            });
            report.checks.push({ page, width, errors: s });
            report.errors.push(...s.map((e) => page + " at " + width + ": " + e));
            if ([390, 1440].includes(width) && page === "index") {
                await p.screenshot({ path: "tests/screenshots/premium-home-" + width + ".png" });
                for (const id of ["fabrics", "testimonials", "appointment"])
                    await p.locator("#" + id).screenshot({
                        path: "tests/screenshots/premium-" + id + "-" + width + ".png",
                    });
            }
        }
    }
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.goto("http://127.0.0.1:4173/pages/index.html");
    await p.locator(".direction-toggle").click();
    assert.equal(await p.locator("html").getAttribute("dir"), "rtl");
    assert.equal(await p.locator(".direction-toggle span").textContent(), "LTR");
    await p.goto("http://127.0.0.1:4173/pages/contact.html");
    assert.equal(await p.locator("html").getAttribute("dir"), "rtl");
    await p.locator(".direction-toggle").click();
    assert.equal(await p.locator("html").getAttribute("dir"), "ltr");
    report.checks.push({ feature: "RTL toggle, label and cross-page persistence" });
    for (const theme of ["light", "dark"]) {
        await p.evaluate((theme) => {
            document.documentElement.dataset.theme = theme;
        }, theme);
        const button = p.locator(".desktop-book");
        await button.focus();
        const before = await button.evaluate((e) => getComputedStyle(e).backgroundColor);
        await button.hover();
        await p.mouse.down();
        await p.waitForTimeout(250);
        const active = await button.evaluate((e) => getComputedStyle(e).backgroundColor);
        await p.mouse.up();
        const allowed =
            theme === "light"
                ? ["rgb(112, 47, 70)", "rgb(88, 35, 55)"]
                : ["rgb(216, 154, 174)", "rgb(232, 182, 199)"];
        assert(allowed.includes(active), "Unexpected active color " + active);
        report.checks.push({ feature: "Primary button focus/active", theme, before, active });
    }
    await b.close();
    fs.writeFileSync(path.join(__dirname, "premium-results.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ checks: report.checks.length, errors: report.errors }, null, 2));
    if (report.errors.length) process.exitCode = 1;
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
