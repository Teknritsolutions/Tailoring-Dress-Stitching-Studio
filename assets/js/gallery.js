"use strict";
(() => {
    document.querySelectorAll("[data-filter-target]").forEach((bar) => {
        const target = document.getElementById(bar.dataset.filterTarget);
        bar.querySelectorAll("[data-filter]").forEach((button) =>
            button.addEventListener("click", () => {
                bar.querySelectorAll("button").forEach((b) =>
                    b.setAttribute("aria-pressed", String(b === button)),
                );
                let count = 0;
                [...target.children].forEach((item) => {
                    item.hidden =
                        button.dataset.filter !== "All" &&
                        item.dataset.category !== button.dataset.filter;
                    if (!item.hidden) count++;
                });
                const status =
                    target.id === "fabric-grid"
                        ? document.querySelector("#fabric-count")
                        : document.querySelector(".article-filter-status");
                if (status)
                    status.textContent =
                        count +
                        (target.id === "fabric-grid" ? " fabric inspiration" : " sample article") +
                        (count === 1 ? "" : "s") +
                        (button.dataset.filter === "All" ? "" : " in " + button.dataset.filter);
                if (target.id === "fabric-grid" || target.id === "article-grid") {
                    const collection = target.closest("section");
                    collection.scrollIntoView({
                        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                            ? "instant"
                            : "smooth",
                        block: "start",
                    });
                }
            }),
        );
    });
    document.querySelectorAll("[data-fabric-choice]").forEach((link) => {
        link.addEventListener("click", (event) => {
            const button = [
                ...document.querySelectorAll('[data-filter-target="fabric-grid"] [data-filter]'),
            ].find((b) => b.dataset.filter === link.dataset.fabricChoice);
            if (button) {
                event.preventDefault();
                button.click();
            }
        });
    });
    const dialog = document.querySelector(".lightbox");
    if (!dialog) return;
    const all = [...document.querySelectorAll(".gallery-open")];
    let selected = 0,
        opener;
    const visible = () => all.filter((b) => !b.closest("figure").hidden);
    const show = () => {
        const items = visible(),
            button = items[selected];
        const image = button.querySelector("img").cloneNode();
        image.loading = "eager";
        const title = document.createElement("h3");
        title.textContent = button.closest("figure").querySelector("h3").textContent;
        dialog.querySelector(".lightbox-content").replaceChildren(image, title);
        dialog.querySelector(".lightbox-position").textContent =
            selected + 1 + " / " + items.length;
    };
    const step = (amount) => {
        selected = (selected + amount + visible().length) % visible().length;
        show();
    };
    all.forEach((button) =>
        button.addEventListener("click", () => {
            opener = button;
            selected = visible().indexOf(button);
            show();
            dialog.showModal();
            document.body.style.overflow = "hidden";
        }),
    );
    dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".lightbox-prev").addEventListener("click", () => step(-1));
    dialog.querySelector(".lightbox-next").addEventListener("click", () => step(1));
    dialog.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
            event.preventDefault();
            step(document.documentElement.dir === "rtl" ? -1 : 1);
        }
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(document.documentElement.dir === "rtl" ? 1 : -1);
        }
    });
    dialog.addEventListener("close", () => {
        document.body.style.overflow = "";
        opener?.focus();
    });
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            const r = dialog.getBoundingClientRect();
            if (
                event.clientX < r.left ||
                event.clientX > r.right ||
                event.clientY < r.top ||
                event.clientY > r.bottom
            )
                dialog.close();
        }
    });
})();
