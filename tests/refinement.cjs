const { chromium } = require("playwright"),
    fs = require("fs"),
    path = require("path"),
    assert = require("assert");
(async () => {
    const installedRoot = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
    const executablePath = fs.existsSync(chromium.executablePath())
        ? undefined
        : fs
              .readdirSync(installedRoot)
              .filter((n) => /^chromium-/.test(n))
              .sort()
              .reverse()
              .map((n) => path.join(installedRoot, n, "chrome-win64/chrome.exe"))
              .find((p) => fs.existsSync(p));
    const browser = await chromium.launch({ headless: true, executablePath });
    const p = await browser.newPage();
    const report = { checks: [], errors: [] };
    p.on("pageerror", (e) => report.errors.push(e.message));
    for (const width of [320, 390, 768, 1024, 1440]) {
        await p.setViewportSize({ width, height: 1000 });
        for (const name of Object.keys(require("./section-counts.json"))) {
            await p.goto("http://127.0.0.1:4173/pages/" + name + ".html");
            await p.evaluate(async () => {
                await document.fonts.ready;
                await Promise.all(
                    [...document.images].map((i) => {
                        i.loading = "eager";
                        return i.decode().catch(() => {});
                    }),
                );
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            const state = await p.evaluate(() => {
                const problems = [],
                    fonts = [
                        ...new Set(
                            [...document.querySelectorAll("p")].map(
                                (p) => getComputedStyle(p).fontSize,
                            ),
                        ),
                    ];
                if (/\bstackly\b|\bdemo\b|\btemplate\b/i.test(document.body.innerText))
                    problems.push("Visible old branding or template label");
                for (const grid of document.querySelectorAll(
                    ".card-grid,.pricing-grid,.feature-grid,.process,.portfolio-grid",
                )) {
                    const items = [...grid.children].filter(
                            (e) => !e.hidden && e.getClientRects().length,
                        ),
                        rows = [];
                    for (const item of items) {
                        const r = item.getBoundingClientRect();
                        let row = rows.find(
                            (row) => Math.abs(row[0].getBoundingClientRect().top - r.top) < 3,
                        );
                        if (!row) {
                            row = [];
                            rows.push(row);
                        }
                        row.push(item);
                    }
                    for (const row of rows) {
                        if (row.length < 2) continue;
                        for (const selector of ["h3", "p"]) {
                            const texts = row.map((e) => e.querySelector(selector)).filter(Boolean);
                            if (texts.length < 2) continue;
                            const tops = texts.map((e) => e.getBoundingClientRect().top);
                            if (Math.max(...tops) - Math.min(...tops) > 2)
                                problems.push(
                                    grid.className + " " + selector + " starts do not align",
                                );
                        }
                        if (grid.classList.contains("card-grid")) {
                            const links = row
                                .map((e) => e.querySelector(".text-link"))
                                .filter(Boolean);
                            const bottoms = links.map((e) => e.getBoundingClientRect().bottom);
                            if (
                                bottoms.length > 1 &&
                                Math.max(...bottoms) - Math.min(...bottoms) > 2
                            )
                                problems.push("Card action baselines differ");
                        }
                    }
                }
                for (const a of document.querySelectorAll(".text-link")) {
                    const s = getComputedStyle(a);
                    if (parseFloat(s.borderTopWidth) < 1 || parseFloat(s.borderRadius) < 4)
                        problems.push("Unstyled text action");
                }
                for (const li of document.querySelectorAll(".process>li")) {
                    const s = getComputedStyle(li);
                    if (s.backgroundColor === "rgba(0, 0, 0, 0)" || parseFloat(s.borderRadius) < 8)
                        problems.push("Unstructured process content");
                }
                if (innerWidth <= 767) {
                    for (const group of document.querySelectorAll(
                        ".process,.portfolio-grid,.feature-grid",
                    )) {
                        if (getComputedStyle(group).gridTemplateColumns.split(" ").length !== 1)
                            problems.push("Narrow screen panels should stack");
                    }
                }
                const sections = [...document.querySelectorAll("main>section")];
                for (let i = 1; i < sections.length; i++)
                    if (
                        sections[i].getBoundingClientRect().top <
                        sections[i - 1].getBoundingClientRect().bottom - 1
                    )
                        problems.push("Main sections overlap");
                return {
                    fonts,
                    problems,
                    overflow: document.documentElement.scrollWidth > innerWidth + 1,
                };
            });
            assert.deepEqual(state.fonts, ["16px"], name + " paragraph size at " + width);
            assert(!state.overflow, name + " overflow at " + width);
            if (state.problems.length)
                report.errors.push({ name, width, problems: state.problems });
            report.checks.push({
                page: name,
                width,
                paragraphSize: state.fonts[0],
                alignmentIssues: state.problems.length,
            });
            if (name === "index" && [390, 1440].includes(width)) {
                for (const id of ["studio", "services", "portfolio", "process"]) {
                    await p.locator("#" + id).screenshot({
                        path: "tests/screenshots/refined-" + id + "-" + width + ".png",
                    });
                }
            }
        }
    }
    await browser.close();
    fs.writeFileSync(
        path.join(__dirname, "refinement-results.json"),
        JSON.stringify(report, null, 2),
    );
    console.log(JSON.stringify({ checks: report.checks.length, errors: report.errors }, null, 2));
    if (report.errors.length) process.exitCode = 1;
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
