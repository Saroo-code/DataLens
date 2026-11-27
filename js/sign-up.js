/* DataLens Sign Up — frontend only.
   No account is created and no credential is transmitted or persisted. */
(() => {
    "use strict";

    const form = document.getElementById("signupForm");
    if (!form) return;

    const fields = {
        name: document.getElementById("fullName"),
        email: document.getElementById("email"),
        password: document.getElementById("password"),
        confirm: document.getElementById("confirmPassword"),
        terms: document.getElementById("terms")
    };
    const errors = {
        name: document.getElementById("nameError"),
        email: document.getElementById("emailError"),
        password: document.getElementById("passwordError"),
        confirm: document.getElementById("confirmPasswordError"),
        terms: document.getElementById("termsError")
    };
    const message = document.getElementById("formMessage");
    const button = document.getElementById("signupButton");
    const strengthProgress = document.getElementById("strengthProgress");
    const strengthText = document.getElementById("strengthText");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let backendUnavailableNoticeShown = false;

    function setError(key, text) {
        if (errors[key]) errors[key].textContent = text;
        if (fields[key] && fields[key].setAttribute) {
            fields[key].setAttribute("aria-invalid", text ? "true" : "false");
        }
    }

    function clearErrors() {
        Object.keys(errors).forEach((key) => setError(key, ""));
        if (message) {
            message.textContent = "";
            message.className = "form-message";
        }
    }

    function updateStrength() {
        const value = fields.password.value;
        let score = 0;
        if (value.length >= 8) score++;
        if (value.length >= 12) score++;
        if (/[A-Z]/.test(value)) score++;
        if (/[0-9]/.test(value)) score++;
        if (/[^A-Za-z0-9]/.test(value)) score++;

        if (strengthProgress) {
            strengthProgress.style.width = `${score * 20}%`;
            strengthProgress.style.background = !value ? "#64748b" :
                score <= 1 ? "#f87171" : score <= 3 ? "#fbbf24" : "#34d399";
        }
        if (strengthText) {
            strengthText.textContent = !value ? "Use at least 8 characters" :
                score <= 1 ? "Weak password — add length and variety" :
                score <= 3 ? "Moderate password" : "Strong password";
        }
    }

    function togglePassword(inputId, buttonId) {
        const input = document.getElementById(inputId);
        const toggle = document.getElementById(buttonId);
        if (!input || !toggle) return;
        toggle.addEventListener("click", () => {
            const reveal = input.type === "password";
            input.type = reveal ? "text" : "password";
            toggle.setAttribute("aria-label", `${reveal ? "Hide" : "Show"} ${inputId === "password" ? "password" : "confirm password"}`);
            toggle.setAttribute("aria-pressed", String(reveal));
        });
    }

    togglePassword("password", "passwordToggle");
    togglePassword("confirmPassword", "confirmPasswordToggle");
    fields.password.addEventListener("input", updateStrength);

    function validate() {
        clearErrors();
        let valid = true;
        const name = fields.name.value.trim();
        const email = fields.email.value.trim();
        const password = fields.password.value;
        const confirm = fields.confirm.value;

        if (name.length < 2) {
            setError("name", "Please enter a name containing at least 2 characters.");
            valid = false;
        } else if (name.length > 100) {
            setError("name", "Name must be 100 characters or fewer.");
            valid = false;
        }

        if (!email) {
            setError("email", "Please enter your email address.");
            valid = false;
        } else if (email.length > 254 || !emailPattern.test(email)) {
            setError("email", "Please enter a valid email address.");
            valid = false;
        }

        if (password.length < 8) {
            setError("password", "Password must contain at least 8 characters.");
            valid = false;
        } else if (password.length > 128) {
            setError("password", "Password must be 128 characters or fewer.");
            valid = false;
        }

        if (!confirm) {
            setError("confirm", "Please confirm your password.");
            valid = false;
        } else if (password !== confirm) {
            setError("confirm", "Passwords do not match.");
            valid = false;
        }

        if (!fields.terms.checked) {
            setError("terms", "Please confirm that you have reviewed the terms.");
            valid = false;
        }
        return valid;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (backendUnavailableNoticeShown || !validate()) return;
        backendUnavailableNoticeShown = true;

        // The backend is intentionally not connected in this phase.
        if (button) button.disabled = true;
        if (message) {
            message.className = "form-message error";
            message.textContent = "Validation complete, but registration is unavailable. No account was created and no information was sent or saved.";
        }
        if (button) button.disabled = false;
    });

    Object.entries(fields).forEach(([key, field]) => {
        if (!field || key === "password") return;
        field.addEventListener("input", () => {
            backendUnavailableNoticeShown = false;
            if (button) button.disabled = false;
            if (errors[key] && errors[key].textContent) setError(key, "");
        });
        field.addEventListener("change", () => {
            backendUnavailableNoticeShown = false;
            if (button) button.disabled = false;
            if (errors[key] && errors[key].textContent) setError(key, "");
        });
    });
    fields.password.addEventListener("input", () => {
        backendUnavailableNoticeShown = false;
        if (button) button.disabled = false;
        if (errors.password.textContent) setError("password", "");
        if (fields.confirm.value && fields.confirm.value !== fields.password.value) {
            setError("confirm", "Passwords do not match.");
        } else if (fields.confirm.value) {
            setError("confirm", "");
        }
    });
    fields.confirm.addEventListener("input", () => {
        setError("confirm", fields.confirm.value && fields.confirm.value !== fields.password.value ? "Passwords do not match." : "");
    });

    const termsLink = document.getElementById("termsLink");
    if (termsLink) {
        termsLink.addEventListener("click", (event) => {
            event.preventDefault();
            if (message) {
                message.className = "form-message error";
                message.textContent = "The Terms and Privacy pages have not been published yet. Registration remains disabled until the legal pages and authentication backend are ready.";
            }
        });
    }
    updateStrength();
})();
