/* DataLens Sign In — frontend validation only.
   This page does not authenticate users or create a session. */
(() => {
    "use strict";

    const form = document.getElementById("signInForm");
    if (!form) return;

    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const remember = document.getElementById("rememberMe");
    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");
    const message = document.getElementById("formMessage");
    const submitButton = document.getElementById("signInButton");
    const forgotLink = document.getElementById("forgotPassword");
    const recoveryPanel = document.getElementById("forgotPasswordPanel");
    const recoveryForm = document.getElementById("forgotPasswordForm");
    const recoveryEmail = document.getElementById("recoveryEmail");
    const recoveryError = document.getElementById("recoveryEmailError");
    const recoveryMessage = document.getElementById("recoveryMessage");
    const backButton = document.getElementById("backToSignIn");
    const rememberedEmailKey = "datalensRememberedEmail";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let backendUnavailableNoticeShown = false;

    function showMessage(text, type = "error") {
        if (!message) return;
        message.textContent = text;
        message.className = `form-message ${type}`;
    }

    function clearErrors() {
        emailError.textContent = "";
        passwordError.textContent = "";
        email.setAttribute("aria-invalid", "false");
        password.setAttribute("aria-invalid", "false");
    }

    function setLoading(loading) {
        if (!submitButton) return;
        submitButton.disabled = loading;
        submitButton.setAttribute("aria-busy", String(loading));
        const label = submitButton.querySelector(".button-text");
        if (label) label.textContent = loading ? "Checking…" : "Sign In";
    }

    const toggle = document.getElementById("passwordToggle");
    if (toggle) {
        toggle.addEventListener("click", () => {
            const reveal = password.type === "password";
            password.type = reveal ? "text" : "password";
            toggle.setAttribute("aria-label", `${reveal ? "Hide" : "Show"} password`);
            toggle.setAttribute("aria-pressed", String(reveal));
        });
    }

    // Restore only the email address. Passwords are never persisted.
    try {
        const saved = localStorage.getItem(rememberedEmailKey);
        if (saved) {
            email.value = saved;
            if (remember) remember.checked = true;
        }
    } catch (_) {
        // Storage may be unavailable; sign-in form remains usable.
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        clearErrors();
        if (message) {
            message.textContent = "";
            message.className = "form-message";
        }

        const address = email.value.trim();
        const secret = password.value;
        let valid = true;

        if (!address) {
            emailError.textContent = "Please enter your email address.";
            email.setAttribute("aria-invalid", "true");
            valid = false;
        } else if (address.length > 254 || !emailPattern.test(address)) {
            emailError.textContent = "Please enter a valid email address.";
            email.setAttribute("aria-invalid", "true");
            valid = false;
        }

        if (!secret) {
            passwordError.textContent = "Please enter your password.";
            password.setAttribute("aria-invalid", "true");
            valid = false;
        }

        if (!valid || backendUnavailableNoticeShown) return;
        backendUnavailableNoticeShown = true;

        // Persist email only when the user explicitly opts in.
        try {
            if (remember && remember.checked) {
                localStorage.setItem(rememberedEmailKey, address);
            } else {
                localStorage.removeItem(rememberedEmailKey);
            }
        } catch (_) {
            // Do not block validation if browser storage is disabled.
        }

        setLoading(true);
        showMessage("Your details passed frontend validation, but sign-in is unavailable because no authentication backend is connected. No login session was created.", "error");
        setLoading(false);
    });

    if (forgotLink && recoveryPanel) {
        forgotLink.addEventListener("click", (event) => {
            event.preventDefault();
            recoveryPanel.hidden = false;
            forgotLink.setAttribute("aria-expanded", "true");
            recoveryEmail.value = email.value.trim();
            recoveryMessage.textContent = "";
            recoveryError.textContent = "";
            recoveryEmail.focus();
        });
    }

    if (backButton && recoveryPanel) {
        backButton.addEventListener("click", () => {
            recoveryPanel.hidden = true;
            if (forgotLink) forgotLink.setAttribute("aria-expanded", "false");
            if (forgotLink) forgotLink.focus();
        });
    }

    if (recoveryForm) {
        recoveryForm.addEventListener("submit", (event) => {
            event.preventDefault();
            recoveryError.textContent = "";
            recoveryMessage.textContent = "";
            const address = recoveryEmail.value.trim();
            if (!address) {
                recoveryError.textContent = "Please enter your email address.";
                recoveryEmail.focus();
                return;
            }
            if (address.length > 254 || !emailPattern.test(address)) {
                recoveryError.textContent = "Please enter a valid email address.";
                recoveryEmail.focus();
                return;
            }
            recoveryMessage.textContent = "Your email format is valid. A password reset email cannot be sent until the authentication backend and email service are connected.";
        });
    }

    [email, password].forEach((field) => {
        field.addEventListener("input", () => {
            backendUnavailableNoticeShown = false;
            if (message && message.classList.contains("error")) {
                message.textContent = "";
                message.className = "form-message";
            }
            if (field === email) emailError.textContent = "";
            if (field === password) passwordError.textContent = "";
        });
    });
})();
