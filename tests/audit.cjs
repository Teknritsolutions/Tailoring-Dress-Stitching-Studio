const { chromium } = require("playwright");
const fs = require("fs"),
    path = require("path"),
    assert = require("assert");
const root = path.resolve(__dirname, ".."),
    base = "http://127.0.0.1:4173";
const pages = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, "section-counts.json"))));
const widths = [
    320, 360, 375, 390, 420, 480, 576, 640, 768, 820, 992, 1024, 1280, 1366, 1440, 1920,
];
const out = {
    date: new Date().toISOString(),
    browser: "Chromium",
    widths,
    pages: [],
    errors: [],
    functional: [],
    rtl: [],
};
fs.mkdirSync(path.join(__dirname, "screenshots"), { recursive: true });
(async () => {
    const installedRoot = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
    const installed = fs.existsSync(installedRoot)
        ? fs
              .readdirSync(installedRoot)
              .filter((n) => /^chromium-/.test(n))
              .sort()
              .reverse()
              .map((n) => path.join(installedRoot, n, "chrome-win64", "chrome.exe"))
              .find((p) => fs.existsSync(p))
        : undefined;
    const browser = await chromium.launch({
        headless: true,
        executablePath:
            process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
            (fs.existsSync(chromium.executablePath()) ? undefined : installed),
    });
    // Audit local links and asset existence directly from source markup.
    const seen = new Map(),
        hashes = new Map();
    for (const file of [
        ...pages.map((p) => "pages/" + p + ".html"),
        "index.html",
        "documentation/index.html",
    ]) {
        if (!fs.existsSync(path.join(root, file))) continue;
        const html = fs.readFileSync(path.join(root, file), "utf8");
        const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
        assert.equal(
            ids.size,
            [...html.matchAll(/\bid="([^"]+)"/g)].length,
            "Duplicate id " + file,
        );
        for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
            const href = m[1];
            if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
            const [relative, fragment] = href.split("#"),
                target = relative
                    ? path.resolve(root, path.dirname(file), relative)
                    : path.join(root, file);
            assert(fs.existsSync(target), "Missing local reference " + file + " → " + href);
            if (fragment && path.extname(target) === ".html")
                assert(
                    fs.readFileSync(target, "utf8").includes('id="' + fragment + '"'),
                    "Missing fragment " + href,
                );
        }
        if (file.startsWith("pages/"))
            for (const m of html.matchAll(/<img[^>]+src="([^"]+\.webp)"/g)) {
                const p = m[1];
                assert(!seen.has(p), "Reused content photograph " + p);
                seen.set(p, file);
                const b = fs.readFileSync(path.resolve(root, path.dirname(file), p)),
                    hash = require("crypto").createHash("sha256").update(b).digest("hex");
                assert(!hashes.has(hash), "Duplicate image content " + p);
                hashes.set(hash, p);
            }
    }
    out.uniqueImages = seen.size;
    let cursor = 0;
    await Promise.all(
        Array.from({ length: 3 }, async () => {
            while (cursor < pages.length) {
                const name = pages[cursor++],
                    context = await browser.newContext(),
                    p = await context.newPage();
                p.on("pageerror", (e) => out.errors.push(name + ": " + e.message));
                const record = { page: name, checks: 0, brokenImages: [], overflow: [] };
                for (const theme of ["light", "dark"]) {
                    await p.addInitScript(
                        (value) => localStorage.setItem("atelier-theme", value),
                        theme,
                    );
                    for (const width of widths) {
                        await p.setViewportSize({ width, height: 900 });
                        await p.goto(base + "/pages/" + name + ".html");
                        await p.evaluate(() =>
                            document.querySelectorAll("img").forEach((i) => (i.loading = "eager")),
                        );
                        await p.evaluate(async () => {
                            await document.fonts.ready;
                            await Promise.all(
                                [...document.images].map((i) => i.decode().catch(() => {})),
                            );
                        });
                        const state = await p.evaluate(() => ({
                            overflow: document.documentElement.scrollWidth > innerWidth + 1,
                            offenders: [...document.querySelectorAll("body *")]
                                .filter((e) => {
                                    const s = getComputedStyle(e),
                                        r = e.getBoundingClientRect();
                                    return (
                                        s.display !== "none" &&
                                        r.width > 0 &&
                                        (r.right > innerWidth + 2 || r.left < -2) &&
                                        !e.closest("dialog") &&
                                        s.position !== "fixed"
                                    );
                                })
                                .slice(0, 8)
                                .map((e) => e.tagName + "." + e.className),
                            broken: [...document.images]
                                .filter((i) => !i.naturalWidth)
                                .map((i) => i.getAttribute("src")),
                            h1: document.querySelectorAll("h1").length,
                            sections: document.querySelectorAll("main>section").length,
                        }));
                        assert.equal(state.h1, 1, "One H1 expected " + name);
                        assert.equal(
                            state.sections,
                            ["index", "home-2"].includes(name)
                                ? 10
                                : ["404", "coming-soon"].includes(name)
                                  ? 1
                                  : 6,
                        );
                        if (state.overflow)
                            record.overflow.push({ width, theme, offenders: state.offenders });
                        record.brokenImages.push(...state.broken);
                        record.checks++;
                        if (
                            (theme === "light" && [390, 1440].includes(width)) ||
                            (theme === "dark" && width === 1440)
                        )
                            await p.screenshot({
                                path: path.join(
                                    __dirname,
                                    "screenshots",
                                    name + "-" + width + "-" + theme + ".png",
                                ),
                                fullPage: true,
                            });
                    }
                }
                out.pages.push(record);
                console.log(
                    name +
                        ": " +
                        record.checks +
                        " viewport/theme checks, " +
                        record.overflow.length +
                        " overflow issues",
                );
                await context.close();
            }
        }),
    );
    const context = await browser.newContext(),
        p = await context.newPage();
    await p.goto(base + "/");
    await p.waitForURL("**/pages/index.html");
    out.functional.push("Root redirects to canonical homepage");
    await p.setViewportSize({ width: 1440, height: 900 });
    const home = p.locator(".nav-dropdown-toggle").filter({ hasText: "Home" });
    await home.click();
    assert.equal(await home.getAttribute("aria-expanded"), "true");
    await p.keyboard.press("Escape");
    assert.equal(await home.getAttribute("aria-expanded"), "false");
    await home.focus();
    await p.keyboard.press("ArrowDown");
    assert(
        await p
            .locator(".nav-submenu a")
            .first()
            .evaluate((e) => e === document.activeElement),
    );
    await p.keyboard.press("Escape");
    await home.click();
    await p.locator("h1").click();
    assert.equal(await home.getAttribute("aria-expanded"), "false");
    out.functional.push("Desktop dropdown click, outside click, ArrowDown and Escape");
    await p.locator(".theme-toggle").click();
    assert.equal(await p.locator("html").getAttribute("data-theme"), "dark");
    await p.goto(base + "/pages/pricing.html");
    assert.equal(await p.locator("html").getAttribute("data-theme"), "dark");
    out.functional.push("Theme toggling and cross-page persistence");
    await p.setViewportSize({ width: 320, height: 800 });
    await p.waitForTimeout(100);
    await p.locator(".menu-toggle").click();
    assert(await p.locator(".primary-nav").isVisible());
    await p.getByRole("button", { name: "Home", exact: true }).click();
    await p.getByRole("link", { name: "Home Page 2", exact: true }).click();
    await p.waitForURL("**/home-2.html");
    await p.locator(".menu-toggle").click();
    await p.keyboard.press("Escape");
    assert.equal(await p.locator(".menu-toggle").getAttribute("aria-expanded"), "false");
    out.functional.push("320px mobile navigation and nested dropdown navigation");
    await p.goto(base + "/pages/fabric-gallery.html");
    await p.getByRole("button", { name: "Cotton", exact: true }).click();
    assert.equal(await p.locator("#fabric-grid>figure:visible").count(), 3);
    await p.locator(".gallery-open:visible").first().click();
    assert(await p.locator(".lightbox").evaluate((e) => e.open));
    await p.keyboard.press("ArrowRight");
    assert.equal(await p.locator(".lightbox-position").textContent(), "2 / 3");
    await p.keyboard.press("Escape");
    assert(!(await p.locator(".lightbox").evaluate((e) => e.open)));
    assert(
        await p
            .locator(".gallery-open:visible")
            .first()
            .evaluate((e) => e === document.activeElement),
    );
    out.functional.push(
        "Fabric filters, lightbox, filtered next image, Escape and focus restoration",
    );
    await p.goto(base + "/pages/blog.html");
    await p.getByRole("button", { name: "Tailoring Tips", exact: true }).click();
    assert.equal(await p.locator("#article-grid>article:visible").count(), 2);
    await p.locator(".newsletter-form button").click();
    assert.match(await p.locator(".newsletter-form .form-status").textContent(), /highlighted/);
    await p.locator("#newsletter-email").fill("reader@example.com");
    await p.locator(".newsletter-form button").click();
    await p.waitForFunction(() =>
        document
            .querySelector(".newsletter-form .form-status")
            .textContent.includes("Preview complete"),
    );
    out.functional.push("Article filters and newsletter validation/demo success");
    await p.goto(base + "/pages/contact.html");
    const form = p.locator("#appointment-form");
    await form.locator("button").click();
    assert.equal(await p.locator('[aria-invalid="true"]').count(), 7);
    await p.locator("#full-name").fill("Demo Client");
    await p.locator("#email").fill("invalid");
    await p.locator("#phone").fill("abc");
    await form.locator("button").click();
    assert.equal(await p.locator("#email").getAttribute("aria-invalid"), "true");
    await p.locator("#email").fill("client@example.com");
    await p.locator("#phone").fill("+1 202 555 0146");
    await p.locator("#garment").selectOption({ label: "Custom blouse" });
    await p.locator("#date").fill("2020-01-01");
    await p.locator("#time").selectOption("11:00");
    await p.locator("#measurement").selectOption({ label: "In-studio measurements" });
    await form.locator("button").click();
    assert.equal(await p.locator("#date").getAttribute("aria-invalid"), "true");
    await p.locator("#date").fill("2027-12-15");
    await form.locator("button").click();
    assert(await form.locator("button").isDisabled());
    await p.waitForFunction(() =>
        document
            .querySelector("#appointment-form .form-status")
            .textContent.includes("No appointment was booked"),
    );
    out.functional.push(
        "Appointment required fields, email/phone/past-date validation, loading and honest demo success",
    );
    const firstFAQ = p.locator(".faq-list details").first();
    const was = await firstFAQ.evaluate((e) => e.open);
    await firstFAQ.locator("summary").click();
    assert.notEqual(await firstFAQ.evaluate((e) => e.open), was);
    out.functional.push("FAQ accordion");
    await p.locator('[data-policy="Privacy"]').click();
    assert(await p.locator(".policy-dialog").evaluate((e) => e.open));
    await p.keyboard.press("Escape");
    out.functional.push("Privacy placeholder dialog");
    await p.locator(".back-top").click();
    await p.waitForFunction(() => scrollY < 5, null, { timeout: 3000 });
    assert((await p.evaluate(() => scrollY)) < 5);
    out.functional.push("Back to top");
    await p.goto(base + "/pages/blog-details.html");
    await p.locator(".share-copy").click();
    await p.waitForFunction(() => document.querySelector(".share-status").textContent.length > 0);
    assert((await p.locator(".share-status").textContent()).length > 0);
    out.functional.push("Copy article share link or accessible fallback");
    await p.goto(base + "/pages/coming-soon.html");
    await p.locator("#coming-email").fill("reader@example.com");
    await p.locator(".newsletter-form button").click();
    await p.waitForFunction(() =>
        document.querySelector(".form-status").textContent.includes("Preview complete"),
    );
    out.functional.push("Coming soon notification demo");
    for (const name of ["index", "fabric-gallery", "contact"])
        for (const width of [390, 1440]) {
            await p.setViewportSize({ width, height: 900 });
            await p.goto(base + "/pages/" + name + ".html?dir=rtl");
            assert.equal(await p.locator("html").getAttribute("dir"), "rtl");
            assert(
                await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
                "RTL overflow " + name,
            );
            await p.screenshot({
                path: path.join(__dirname, "screenshots", name + "-" + width + "-rtl.png"),
                fullPage: true,
            });
            out.rtl.push({ page: name, width });
        }
    const system = await browser.newContext({ colorScheme: "dark" }),
        sp = await system.newPage();
    await sp.goto(base + "/pages/index.html");
    assert.equal(await sp.locator("html").getAttribute("data-theme"), "dark");
    await system.close();
    out.functional.push("Initial system dark preference");
    await browser.close();
    fs.writeFileSync(path.join(__dirname, "audit-results.json"), JSON.stringify(out, null, 2));
    const failures =
        out.errors.length +
        out.pages.reduce((n, p) => n + p.overflow.length + p.brokenImages.length, 0);
    console.log(
        JSON.stringify(
            {
                uniqueImages: out.uniqueImages,
                viewportThemeChecks: out.pages.reduce((s, p) => s + p.checks, 0),
                functional: out.functional.length,
                rtl: out.rtl.length,
                failures,
            },
            null,
            2,
        ),
    );
    if (failures) process.exitCode = 1;
})().catch((e) => {
    out.errors.push(e.stack);
    fs.writeFileSync(path.join(__dirname, "audit-results.json"), JSON.stringify(out, null, 2));
    console.error(e);
    process.exit(1);
});
