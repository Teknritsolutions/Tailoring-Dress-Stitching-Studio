const fs = require("fs"),
    path = require("path"),
    prettier = require("prettier");
(async () => {
    const files = [
        "index.html",
        "README.md",
        ...["pages", "documentation", "assets/css", "assets/js", "scripts", "tests"].flatMap((d) =>
            fs
                .readdirSync(d)
                .filter(
                    (f) =>
                        /\.(html|css|js|cjs|json)$/.test(f) &&
                        !f.includes(".min.") &&
                        !["package-lock.json"].includes(f),
                )
                .map((f) => path.join(d, f)),
        ),
    ];
    for (const file of files) {
        if (!fs.statSync(file).isFile()) continue;
        const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
        try {
            fs.writeFileSync(
                file,
                await prettier.format(text, {
                    filepath: file,
                    tabWidth: 4,
                    printWidth: 100,
                    htmlWhitespaceSensitivity: "ignore",
                    endOfLine: "lf",
                }),
            );
        } catch (e) {
            console.error(file + ": " + e.message);
            process.exitCode = 1;
        }
    }
    console.log("Formatted " + files.length + " source files.");
})();
