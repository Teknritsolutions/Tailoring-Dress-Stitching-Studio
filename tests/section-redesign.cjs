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
    for (const width of [320, 390, 768, 1024, 1440]) {
        await p.setViewportSize({ width, height: 1000 });
        for (const name of [
            "home-2",
            "about",
            "services",
            "service-details",
            "fabric-gallery",
            "pricing",
            "blog",
            "blog-details",
            "contact",
        ]) {
            await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
            await p.evaluate(async () => {
                document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
                await document.fonts.ready;
                await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            const errors = await p.evaluate(() => {
                const errors = [],
                    rect = (e) => e.getBoundingClientRect(),
                    near = (a, b) => Math.abs(a - b) < 2;
                if (document.documentElement.scrollWidth > innerWidth + 1)
                    errors.push("Horizontal overflow");
                if (document.body.dataset.page === "home-2") {
                    if (document.querySelector("#experiences"))
                        errors.push("Old testimonial section remains");
                    if (!document.querySelector("#finishing .finishing-media img")?.naturalWidth)
                        errors.push("Missing new finishing section image");
                    for (const icon of document.querySelectorAll(".specialty-strip h3>.ui-icon"))
                        if (
                            getComputedStyle(icon).borderRadius !== "50%" ||
                            getComputedStyle(icon).display === "none"
                        )
                            errors.push("Category arrow design missing");
                    if (innerWidth >= 992) {
                        const layout = document.querySelector(".measurement-layout"),
                            left = rect(layout.querySelector(".measurement-copy")),
                            photo = rect(layout.querySelector(":scope>img"));
                        if (!near(left.top, photo.top) || !near(left.bottom, photo.bottom))
                            errors.push("Measurement text/photo height mismatch");
                        if (innerWidth >= 1200) {
                            const right = rect(layout.querySelector(".fit-notes"));
                            if (!near(right.top, photo.top) || !near(right.bottom, photo.bottom))
                                errors.push("Fit notes/photo height mismatch");
                        }
                        const journey = document.querySelector("#journey .journey-layout"),
                            story = rect(journey.querySelector(".journey-story")),
                            steps = rect(journey.querySelector(".process"));
                        if (!near(story.bottom, steps.bottom))
                            errors.push("Journey column endings differ");
                        const finishing = document.querySelector(".finishing-layout");
                        if (
                            !near(
                                rect(finishing.querySelector(".finishing-media")).height,
                                rect(finishing.querySelector(".finishing-copy")).height,
                            )
                        )
                            errors.push("Finishing columns differ");
                    }
                    const visit = document.querySelector(".visit-backdrop");
                    if (!visit?.naturalWidth || getComputedStyle(visit).position !== "absolute")
                        errors.push("Visit background photograph missing");
                } else {
                    const hero = document.querySelector("main>.photo-hero");
                    if (!hero) errors.push("Missing full-width hero");
                    else {
                        if (!near(rect(hero).width, innerWidth))
                            errors.push("Hero is not full width");
                        if (!hero.querySelector(".photo-hero-image")?.naturalWidth)
                            errors.push("Hero image missing");
                        if (
                            getComputedStyle(hero.querySelector("h1")).textAlign !== "center" ||
                            getComputedStyle(hero.querySelector("h1")).color !==
                                "rgb(255, 255, 255)"
                        )
                            errors.push("Hero heading styling");
                        const href = hero.querySelector(".hero-scroll")?.getAttribute("href");
                        if (!href || !document.querySelector(href))
                            errors.push("Hero scroll destination");
                    }
                }
                return errors;
            });
            report.checks.push({ page: name, width, errors });
            report.errors.push(...errors.map((e) => name + " " + width + ": " + e));
            if ([390, 1440].includes(width)) {
                if (name === "home-2")
                    for (const id of [
                        "specialties",
                        "measurement",
                        "journey",
                        "finishing",
                        "visit",
                    ])
                        await p.locator("#" + id).screenshot({
                            path: "tests/screenshots/sections-" + id + "-" + width + ".png",
                        });
                else
                    await p.locator(".photo-hero").screenshot({
                        path: "tests/screenshots/hero-" + name + "-" + width + ".png",
                    });
            }
        }
    }
    await b.close();
    fs.writeFileSync(
        path.join(__dirname, "section-redesign-results.json"),
        JSON.stringify(report, null, 2),
    );
    console.log(JSON.stringify({ checks: report.checks.length, errors: report.errors }, null, 2));
    if (report.errors.length) process.exitCode = 1;
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
