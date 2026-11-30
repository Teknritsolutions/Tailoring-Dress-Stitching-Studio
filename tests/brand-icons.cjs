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
        out = { checks: [], errors: [] };
    p.on("pageerror", (e) => out.errors.push(e.message));
    for (const width of [320, 390, 768, 1440]) {
        await p.setViewportSize({ width, height: 1000 });
        for (const page of Object.keys(require("./section-counts.json"))) {
            await p.goto("http://127.0.0.1:4173/pages/" + page + ".html");
            await p.evaluate(async () => {
                await document.fonts.ready;
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            const result = await p.evaluate(() => {
                const errors = [],
                    copy = document.body.innerText;
                if (/[^\x00-\x7f]/.test(copy)) errors.push("Non-ASCII display characters");
                if (
                    !document.querySelector(".brand").textContent.includes("AUREL") ||
                    !document.querySelector(".brand").textContent.includes("BESPOKE TAILORING")
                )
                    errors.push("Brand description missing");
                if (
                    document.querySelector("i.bi") ||
                    document.querySelector('link[href*="bootstrap-icons"]')
                )
                    errors.push("Old font icons remain");
                for (const icon of document.querySelectorAll(".ui-icon"))
                    if (
                        icon.tagName.toLowerCase() !== "svg" ||
                        !icon.querySelector("path,circle,line,rect,polygon,polyline,ellipse")
                    )
                        errors.push("Invalid SVG icon");
                for (const e of document.querySelectorAll(
                    ".hero-trust>span,.craft-label span,.craft-label small,.image-caption,.client-service,.article-meta,.article-meta small,.card-body time,.newsletter-form small,.appointment-form>small",
                )) {
                    if (getComputedStyle(e).fontSize !== "16px")
                        errors.push("Supporting text size " + e.className);
                }
                if (document.documentElement.scrollWidth > innerWidth + 1)
                    errors.push("Horizontal overflow");
                return { errors, icons: document.querySelectorAll("svg.ui-icon").length };
            });
            out.checks.push({ page, width, icons: result.icons });
            out.errors.push(...result.errors.map((e) => page + " " + width + ": " + e));
            if (page === "index" && [390, 1440].includes(width))
                await p.screenshot({ path: "tests/screenshots/aurel-home-" + width + ".png" });
        }
    }
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.goto("http://127.0.0.1:4173/pages/index.html");
    const home = p.getByRole("button", { name: "Home", exact: true });
    await home.hover();
    assert.equal(await home.getAttribute("aria-expanded"), "true");
    assert(await p.getByRole("link", { name: "Home Page 1", exact: true }).isVisible());
    assert(await p.getByRole("link", { name: "Home Page 2", exact: true }).isVisible());
    await p.getByRole("link", { name: "Home Page 2", exact: true }).hover();
    assert.equal(await home.getAttribute("aria-expanded"), "true");
    await p.locator("h1").hover();
    await p.waitForTimeout(250);
    assert.equal(await home.getAttribute("aria-expanded"), "false");
    await home.hover();
    await home.click();
    assert.equal(await home.getAttribute("aria-expanded"), "true");
    await p.keyboard.press("Escape");
    assert.equal(await home.getAttribute("aria-expanded"), "false");
    await home.focus();
    await p.keyboard.press("ArrowDown");
    assert(
        await p
            .getByRole("link", { name: "Home Page 1", exact: true })
            .evaluate((e) => e === document.activeElement),
    );
    await p.keyboard.press("Escape");
    await p.locator("h1").hover();
    await p.waitForTimeout(220);
    await home.hover();
    await p.screenshot({ path: "tests/screenshots/aurel-home-dropdown.png" });
    await p.setViewportSize({ width: 320, height: 900 });
    await p.locator(".menu-toggle").click();
    await p.getByRole("button", { name: "Home", exact: true }).click();
    assert(await p.getByRole("link", { name: "Home Page 2", exact: true }).isVisible());
    out.checks.push({
        feature:
            "Desktop hover, submenu pointer travel, leave close, click, Escape, ArrowDown and mobile tap",
    });
    await b.close();
    fs.writeFileSync(
        path.join(__dirname, "brand-icons-results.json"),
        JSON.stringify(out, null, 2),
    );
    console.log(JSON.stringify({ checks: out.checks.length, errors: out.errors }, null, 2));
    if (out.errors.length) process.exitCode = 1;
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
