"use strict";
(() => {
    // Set an HTTPS endpoint only after configuring your provider and privacy policy.
    // Keep credentials server-side. An empty endpoint preserves the explicit demo.
    const config = { appointmentEndpoint: "", newsletterEndpoint: "" };
    const localDate = () => {
        const d = new Date();
        return (
            d.getFullYear() +
            "-" +
            String(d.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(d.getDate()).padStart(2, "0")
        );
    };
    const date = document.querySelector("#date");
    if (date) date.min = localDate();
    function validate(field) {
        field.setCustomValidity("");
        if (field.id === "full-name" && field.value.trim().length < 2)
            field.setCustomValidity("Please enter your full name.");
        if (
            field.type === "email" &&
            field.value &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)
        )
            field.setCustomValidity("Please enter a valid email address.");
        if (
            field.type === "tel" &&
            (!/^[+0-9() .-]+$/.test(field.value) ||
                field.value.replace(/\D/g, "").length < 7 ||
                field.value.replace(/\D/g, "").length > 15)
        )
            field.setCustomValidity("Please enter a valid phone number with at least 7 digits.");
        if (field.type === "date" && field.value && field.value < localDate())
            field.setCustomValidity("Please choose today or a future date.");
        const invalid = !field.checkValidity();
        field.setAttribute("aria-invalid", String(invalid));
        const error = document.getElementById(field.id + "-error");
        if (error)
            error.textContent = invalid
                ? field.validity.valueMissing
                    ? "Please complete this field."
                    : field.validationMessage
                : "";
        return !invalid;
    }
    document.querySelectorAll(".demo-form").forEach((form) => {
        form.querySelectorAll("input,select,textarea").forEach((field) => {
            field.addEventListener("input", () => {
                if (field.getAttribute("aria-invalid") === "true") validate(field);
            });
        });
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const status = form.querySelector(".form-status"),
                fields = [...form.querySelectorAll("input,select,textarea")];
            const valid = fields.map(validate).every(Boolean);
            if (!valid) {
                status.textContent = "Please check the highlighted fields and try again.";
                fields.find((f) => !f.checkValidity())?.focus();
                return;
            }
            const button = form.querySelector('[type="submit"]'),
                original = button.innerHTML;
            button.disabled = true;
            button.textContent = "Checking your request...";
            form.setAttribute("aria-busy", "true");
            status.textContent = "";
            const endpoint =
                form.id === "appointment-form"
                    ? config.appointmentEndpoint
                    : config.newsletterEndpoint;
            try {
                if (endpoint) {
                    const response = await fetch(endpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(Object.fromEntries(new FormData(form))),
                    });
                    if (!response.ok) throw new Error("Submission failed");
                    status.textContent =
                        "Your request was sent. The studio will contact you to discuss availability; this is not a confirmed booking.";
                } else {
                    await new Promise((resolve) => setTimeout(resolve, 650));
                    status.textContent =
                        form.id === "appointment-form"
                            ? "Preview complete. Your request passed validation. No appointment was booked and no information was sent or stored."
                            : "Preview complete. Your email passed validation. No subscription was created and no information was sent or stored.";
                }
            } catch {
                status.textContent =
                    "We could not send your request. Please try again or contact the studio directly.";
            } finally {
                button.disabled = false;
                button.innerHTML = original;
                form.removeAttribute("aria-busy");
            }
        });
    });
})();
