const assert = require("assert");
(async () => {
    const r = await fetch("http://127.0.0.1:4173/not-a-page/nested"),
        html = await r.text();
    assert.equal(r.status, 404);
    assert(html.includes('href="/pages/index.html"'));
    assert(html.includes('href="mailto:hello@example.com"'));
    assert(html.includes('href="#main"'));
    const font = await fetch("http://127.0.0.1:4173/assets/fonts/inter.ttf");
    assert.equal(font.headers.get("content-type"), "font/ttf");
    console.log("Nested 404, navigation, email, skip link and font MIME passed.");
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
