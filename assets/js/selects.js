"use strict";
(() => {
    document.querySelectorAll("select").forEach((select) => {
        const wrapper = document.createElement("div");
        wrapper.className = "studio-select";
        select.before(wrapper);
        wrapper.append(select);
        select.classList.add("studio-select-native");
        select.tabIndex = -1;
        const label = document.querySelector('label[for="' + select.id + '"]');
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "studio-select-trigger";
        trigger.id = select.id + "-trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-controls", select.id + "-options");
        trigger.setAttribute("aria-describedby", select.getAttribute("aria-describedby") || "");
        const menu = document.createElement("div");
        menu.id = select.id + "-options";
        menu.className = "studio-select-menu";
        menu.role = "listbox";
        menu.hidden = true;
        menu.setAttribute(
            "aria-label",
            label?.textContent.replace("*", "").trim() || "Choose an option",
        );
        const buttons = [...select.options].map((option, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.role = "option";
            button.textContent = option.textContent;
            button.dataset.value = option.value;
            button.setAttribute("aria-selected", String(option.selected));
            button.addEventListener("click", () => {
                select.selectedIndex = index;
                select.dispatchEvent(new Event("input", { bubbles: true }));
                select.dispatchEvent(new Event("change", { bubbles: true }));
                sync();
                close();
                trigger.focus();
            });
            menu.append(button);
            return button;
        });
        function sync() {
            trigger.textContent = select.options[select.selectedIndex]?.textContent || "";
            buttons.forEach((b, i) =>
                b.setAttribute("aria-selected", String(i === select.selectedIndex)),
            );
            trigger.setAttribute(
                "aria-label",
                (label?.textContent.replace("*", "").trim() || "Select") +
                    ": " +
                    trigger.textContent,
            );
            trigger.setAttribute("aria-invalid", select.getAttribute("aria-invalid") || "false");
        }
        function close() {
            menu.hidden = true;
            trigger.setAttribute("aria-expanded", "false");
        }
        function open(focus = false) {
            document.querySelectorAll(".studio-select-menu").forEach((m) => {
                if (m !== menu) {
                    m.hidden = true;
                    m.parentElement
                        .querySelector(".studio-select-trigger")
                        .setAttribute("aria-expanded", "false");
                }
            });
            menu.hidden = false;
            trigger.setAttribute("aria-expanded", "true");
            if (focus) buttons[Math.max(0, select.selectedIndex)].focus();
        }
        trigger.addEventListener("click", () => (menu.hidden ? open() : close()));
        trigger.addEventListener("keydown", (e) => {
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                open(true);
            }
            if (e.key === "Escape") close();
        });
        menu.addEventListener("keydown", (e) => {
            const index = buttons.indexOf(document.activeElement);
            if (e.key === "Escape") {
                close();
                trigger.focus();
            }
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const next =
                    e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? buttons.length - 1
                          : (index + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
                            buttons.length;
                buttons[next].focus();
            }
            if (e.key === "Tab") close();
        });
        document.addEventListener("click", (e) => {
            if (!wrapper.contains(e.target)) close();
        });
        wrapper.addEventListener("focusout", () =>
            setTimeout(() => {
                if (!wrapper.contains(document.activeElement)) close();
            }, 0),
        );
        select.addEventListener("focus", () => trigger.focus());
        select.addEventListener("change", sync);
        select.form?.addEventListener("reset", () => setTimeout(sync, 0));
        new MutationObserver(sync).observe(select, {
            attributes: true,
            attributeFilter: ["aria-invalid"],
        });
        if (label) label.htmlFor = trigger.id;
        wrapper.append(trigger, menu);
        sync();
    });
})();
