const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path"),
    assert = require("assert");
(async () => {
    const browser = await chromium.launch({ channel: "msedge", headless: true }),
        report = { browser: "Microsoft Edge", checks: [], errors: [], functional: [] };
    const p = await browser.newPage();
    p.on("pageerror", (e) => report.errors.push(e.message));
    p.on("console", (m) => {
        if (m.type() === "error") report.errors.push(m.text());
    });
    p.on("response", (r) => {
        if (r.url().startsWith("http://127.0.0.1:4173") && r.status() >= 400)
            report.errors.push(r.status() + " " + r.url());
    });
    const pages = Object.keys(require("./section-counts.json"));
    for (const theme of ["light", "dark"]) {
        await p.addInitScript((theme) => localStorage.setItem("atelier-theme", theme), theme);
        for (const width of [390, 1440]) {
            await p.setViewportSize({ width, height: 900 });
            for (const page of pages) {
                await p.goto("http://127.0.0.1:4173/pages/" + page + ".html");
                await p.evaluate(async () => {
                    await document.fonts.ready;
                    await Promise.all(
                        [...document.images].map((i) => {
                            i.loading = "eager";
                            return i.decode().catch(() => {});
                        }),
                    );
                });
                assert(
                    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
                    page + " overflow",
                );
                assert.equal(await p.locator("html").getAttribute("data-theme"), theme);
                report.checks.push({ page, width, theme });
            }
        }
    }
    await p.setViewportSize({ width: 390, height: 900 });
    await p.goto("http://127.0.0.1:4173/pages/index.html");
    await p.locator(".menu-toggle").click();
    assert(await p.locator(".primary-nav").isVisible());
    await p.keyboard.press("Escape");
    report.functional.push("Mobile navigation and Escape");
    await p.goto("http://127.0.0.1:4173/pages/fabric-gallery.html");
    await p.getByRole("button", { name: "Silk", exact: true }).click();
    assert.equal(await p.locator("#fabric-grid>figure:visible").count(), 3);
    await p.locator(".gallery-open:visible").first().click();
    assert(await p.locator(".lightbox").evaluate((e) => e.open));
    await p.keyboard.press("Escape");
    report.functional.push("Filters and modal preview");
    await p.goto("http://127.0.0.1:4173/pages/contact.html");
    await p.locator("#appointment-form button").click();
    assert.equal(await p.locator('[aria-invalid="true"]').count(), 7);
    report.functional.push("Required field validation");
    await p.goto("http://127.0.0.1:4173/pages/coming-soon.html");
    await p.locator("#coming-email").fill("test@example.com");
    await p.locator(".newsletter-form button").click();
    await p.waitForFunction(() =>
        document.querySelector(".form-status").textContent.includes("Preview complete"),
    );
    report.functional.push("Newsletter demo success");
    await browser.close();
    fs.writeFileSync(
        path.join(__dirname, "cross-browser-results.json"),
        JSON.stringify(report, null, 2),
    );
    console.log(
        JSON.stringify(
            {
                browser: report.browser,
                checks: report.checks.length,
                functional: report.functional.length,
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
