"use strict";
(() => {
    const themeButton = document.querySelector(".theme-toggle");
    const html = document.documentElement;
    const syncTheme = () => {
        const dark = html.dataset.theme === "dark";
        themeButton?.setAttribute("aria-pressed", String(dark));
        themeButton?.setAttribute(
            "aria-label",
            dark ? "Switch to light theme" : "Switch to dark theme",
        );
        if (themeButton)
            themeButton.innerHTML = window.AtelierIcons.renderIcon(dark ? "sun" : "moon");
    };
    syncTheme();

    const directionButton = document.querySelector(".direction-toggle");
    const syncDirection = () => {
        const rtl = html.dir === "rtl";
        directionButton?.setAttribute("aria-pressed", String(rtl));
        directionButton?.setAttribute(
            "aria-label",
            rtl ? "Switch to left-to-right layout" : "Switch to right-to-left layout",
        );
        if (directionButton)
            directionButton.querySelector("span").textContent = rtl ? "LTR" : "RTL";
    };
    syncDirection();
    directionButton?.addEventListener("click", () => {
        html.dir = html.dir === "rtl" ? "ltr" : "rtl";
        try {
            localStorage.setItem("atelier-direction", html.dir);
        } catch {}
        syncDirection();
    });

    themeButton?.addEventListener("click", () => {
        html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
        try {
            localStorage.setItem("atelier-theme", html.dataset.theme);
        } catch {}
        syncTheme();
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
        let saved;
        try {
            saved = localStorage.getItem("atelier-theme");
        } catch {}
        if (!saved) {
            html.dataset.theme = event.matches ? "dark" : "light";
            syncTheme();
        }
    });
    const navigation = document.querySelector(".primary-nav");
    const menuButton = document.querySelector(".menu-toggle");
    const closeDropdowns = () =>
        document.querySelectorAll(".nav-dropdown-toggle").forEach((button) => {
            button.setAttribute("aria-expanded", "false");
            button.nextElementSibling.hidden = true;
            delete button.dataset.hoverOpen;
            delete button.dataset.clickPinned;
        });
    const setMenu = (open) => {
        navigation?.classList.toggle("is-open", open);
        menuButton?.setAttribute("aria-expanded", String(open));
        menuButton?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        if (menuButton)
            menuButton.innerHTML = window.AtelierIcons.renderIcon(open ? "x-lg" : "list");
        if (!open) closeDropdowns();
    };
    menuButton?.addEventListener("click", () => setMenu(!navigation.classList.contains("is-open")));
    document.querySelectorAll(".nav-dropdown-toggle").forEach((button) => {
        const parent = button.parentElement;
        let hoverTimer;
        const canHover = () =>
            matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)").matches;
        parent.addEventListener("pointerenter", () => {
            clearTimeout(hoverTimer);
            if (!canHover() || button.getAttribute("aria-expanded") === "true") return;
            closeDropdowns();
            button.setAttribute("aria-expanded", "true");
            button.nextElementSibling.hidden = false;
            button.dataset.hoverOpen = "true";
        });
        parent.addEventListener("pointerleave", () => {
            if (
                !canHover() ||
                button.dataset.clickPinned === "true" ||
                parent.contains(document.activeElement)
            )
                return;
            hoverTimer = setTimeout(() => {
                button.setAttribute("aria-expanded", "false");
                button.nextElementSibling.hidden = true;
                delete button.dataset.hoverOpen;
            }, 180);
        });
        button.addEventListener("click", () => {
            const open = button.getAttribute("aria-expanded") === "true";
            const hoverOpened = button.dataset.hoverOpen === "true";
            closeDropdowns();
            const shouldOpen = hoverOpened || !open;
            button.setAttribute("aria-expanded", String(shouldOpen));
            button.nextElementSibling.hidden = !shouldOpen;
            if (shouldOpen) button.dataset.clickPinned = "true";
        });
        button.addEventListener("keydown", (event) => {
            if (event.key === "ArrowDown") {
                event.preventDefault();
                closeDropdowns();
                button.setAttribute("aria-expanded", "true");
                button.nextElementSibling.hidden = false;
                button.nextElementSibling.querySelector("a")?.focus();
            }
        });
        button.parentElement.addEventListener("focusout", (event) => {
            if (!button.parentElement.contains(event.relatedTarget)) {
                button.setAttribute("aria-expanded", "false");
                button.nextElementSibling.hidden = true;
            }
        });
    });
    document.addEventListener("click", (event) => {
        if (!event.target.closest(".nav-dropdown")) closeDropdowns();
        if (!event.composedPath().includes(header)) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        const open = document.querySelector('.nav-dropdown-toggle[aria-expanded="true"]');
        if (open) {
            closeDropdowns();
            open.focus();
        } else if (navigation?.classList.contains("is-open")) {
            setMenu(false);
            menuButton.focus();
        }
    });
    matchMedia("(min-width: 1280px)").addEventListener("change", () => setMenu(false));
    const header = document.querySelector(".site-header");
    const onScroll = () => header?.classList.toggle("scrolled", scrollY > 10);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    document.querySelector(".back-top")?.addEventListener("click", () => {
        scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
        document.querySelector(".brand")?.focus({ preventScroll: true });
    });
    document.querySelectorAll("[data-demo-social]").forEach((button) =>
        button.addEventListener("click", () => {
            document.querySelector(".social-status").textContent =
                "This " + button.dataset.demoSocial + " profile is not connected yet.";
        }),
    );
    const policy = document.querySelector(".policy-dialog");
    document.querySelectorAll("[data-policy]").forEach((button) =>
        button.addEventListener("click", () => {
            document.querySelector("#policy-title").textContent =
                button.dataset.policy + " information";
            document.querySelector("#policy-body").textContent =
                button.dataset.policy === "Privacy"
                    ? "This website does not submit or store form data. Your theme preference is saved locally in this browser. Contact details supplied through these preview forms are not transmitted."
                    : "Prices and client experiences are illustrative. Garment specifications, materials, fitting arrangements, and final quotations must be agreed directly before work begins. Previewing a form does not confirm an appointment.";
            policy.showModal();
        }),
    );
    document.querySelector(".dialog-close")?.addEventListener("click", () => policy.close());
    policy?.addEventListener("click", (event) => {
        if (event.target === policy) {
            const r = policy.getBoundingClientRect();
            if (
                event.clientX < r.left ||
                event.clientX > r.right ||
                event.clientY < r.top ||
                event.clientY > r.bottom
            )
                policy.close();
        }
    });
    const shareUrl = location.href.split("#")[0];
    const emailShare = document.querySelector(".share-email");
    if (emailShare)
        emailShare.href =
            "mailto:?subject=" +
            encodeURIComponent(document.title) +
            "&body=" +
            encodeURIComponent(shareUrl);
    document.querySelector(".share-copy")?.addEventListener("click", async () => {
        const status = document.querySelector(".share-status");
        try {
            await navigator.clipboard.writeText(shareUrl);
            status.textContent = "Article link copied.";
        } catch {
            status.textContent = "Copy this address: " + shareUrl;
        }
    });
})();

/* Keep comparable text rows aligned after fonts, resizing, and filtering. */
(() => {
    const groups = [
        [".testimonials:not(.testimonials-featured)", ":scope > figure", "h3", "blockquote"],
        [".team-grid", ":scope > article", "h3", "p"],
        [".card-grid", ".editorial-card", ".card-body > h3", ".card-body > p"],
        [".pricing-grid", ".price-card", ":scope > h3", ":scope > p"],
        [".feature-grid", ".feature", ":scope > h3", ":scope > p"],
        [".process", ":scope > li", "h3", "p"],
        [".portfolio-grid", ":scope > figure", "h3", "p"],
        [".material-grid", ":scope > figure", "h3", "p"],
        [".milestones", ":scope > div", "h3", "p"],
        [".numbered-notes", ":scope > div", "h3", "p"],
    ];
    let scheduled = false;
    function alignRows() {
        scheduled = false;
        for (const [containerSelector, itemSelector, ...textSelectors] of groups) {
            document.querySelectorAll(containerSelector).forEach((container) => {
                const items = [...container.querySelectorAll(itemSelector)].filter(
                    (item) => !item.hidden && item.getClientRects().length,
                );
                for (const item of items) {
                    for (const selector of textSelectors) {
                        const text = item.querySelector(selector);
                        if (text) text.style.removeProperty("min-block-size");
                    }
                }
                const rows = new Map();
                for (const item of items) {
                    const top = Math.round(item.getBoundingClientRect().top);
                    const key = [...rows.keys()].find((value) => Math.abs(value - top) < 3) ?? top;
                    if (!rows.has(key)) rows.set(key, []);
                    rows.get(key).push(item);
                }
                for (const row of rows.values()) {
                    if (row.length < 2) continue;
                    for (const selector of textSelectors) {
                        const texts = row
                            .map((item) => item.querySelector(selector))
                            .filter(Boolean);
                        const height = Math.ceil(
                            Math.max(...texts.map((text) => text.getBoundingClientRect().height)),
                        );
                        texts.forEach((text) =>
                            text.style.setProperty("min-block-size", height + "px"),
                        );
                    }
                }
            });
        }
    }
    const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(alignRows);
    };
    const observer = new ResizeObserver(schedule);
    for (const [selector] of groups) {
        document.querySelectorAll(selector).forEach((element) => observer.observe(element));
    }
    document.fonts.ready.then(schedule);
    addEventListener("resize", schedule, { passive: true });
    schedule();
})();
