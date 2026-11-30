const http = require("http"),
    fs = require("fs"),
    path = require("path");
const root = path.resolve(__dirname, "..");
const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".json": "application/json",
    ".xml": "application/xml",
    ".txt": "text/plain",
};
const server = http.createServer((req, res) => {
    let file;
    try {
        file = path.resolve(
            root,
            "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
        );
    } catch {
        res.writeHead(400);
        res.end();
        return;
    }
    if (!file.startsWith(root + path.sep) && file !== root) {
        res.writeHead(403);
        res.end();
        return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
        file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end(
            fs
                .readFileSync(path.join(root, "pages/404.html"), "utf8")
                .replace(
                    /href="(?!#|mailto:|tel:|https?:)([^"]+)"/g,
                    (match, url) =>
                        'href="' + new URL(url, "http://localhost/pages/404.html").pathname + '"',
                )
                .replaceAll('src="../', 'src="/'),
        );
        return;
    }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
});
server.listen(4173, "127.0.0.1", () => console.log("Aurel Atelier: http://127.0.0.1:4173"));
