// Run before styles to apply the saved preference before first paint.
(() => {
    const html = document.documentElement;
    let saved;
    try {
        saved = localStorage.getItem("atelier-theme");
    } catch {}
    html.dataset.theme =
        saved === "dark" || saved === "light"
            ? saved
            : matchMedia("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light";
    let direction;
    try {
        direction = localStorage.getItem("atelier-direction");
    } catch {}
    const requested = new URLSearchParams(location.search).get("dir");
    html.dir =
        requested === "rtl" || requested === "ltr"
            ? requested
            : direction === "rtl"
              ? "rtl"
              : "ltr";
})();
