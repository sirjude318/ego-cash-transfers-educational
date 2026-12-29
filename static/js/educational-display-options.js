(function () {
    "use strict";
    const storageKey = "ego.educationalDisplay.v1";

    function normalize(text, spacing) {
        return {
            text: text === "large" ? "large" : "standard",
            spacing: spacing === "relaxed" ? "relaxed" : "standard"
        };
    }

    function readPreference() {
        try {
            const saved = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
            if (saved && typeof saved === "object") return normalize(saved.text, saved.spacing);
        } catch (_) {
            // A blocked or unavailable browser store must not affect reading.
        }
        return normalize();
    }

    function savePreference(preference) {
        try {
            window.sessionStorage.setItem(storageKey, JSON.stringify(preference));
        } catch (_) {
            // Continue to apply the current page's options without persistence.
        }
    }

    function removePreference() {
        try {
            window.sessionStorage.removeItem(storageKey);
        } catch (_) {
            // The local interface still resets even when storage is disabled.
        }
    }

    function initialize() {
        const panel = document.getElementById("ego-learning-display");
        if (!panel || panel.dataset.egoDisplayReady) return;
        const root = panel.closest(".ego-learning");
        const size = document.getElementById("ego-display-text");
        const spacing = document.getElementById("ego-display-spacing");
        const reset = document.getElementById("ego-display-reset");
        const status = document.getElementById("ego-display-status");
        if (!root || !size || !spacing || !reset || !status ||
                !panel.contains(size) || !panel.contains(spacing) ||
                !panel.contains(reset) || !panel.contains(status)) return;

        function apply(preference) {
            root.dataset.egoDisplayText = preference.text;
            root.dataset.egoDisplaySpacing = preference.spacing;
            size.value = preference.text;
            spacing.value = preference.spacing;
        }

        function update() {
            const preference = normalize(size.value, spacing.value);
            apply(preference);
            savePreference(preference);
            status.textContent = "";
        }

        size.addEventListener("change", update);
        spacing.addEventListener("change", update);
        reset.addEventListener("click", function () {
            apply(normalize());
            removePreference();
            status.textContent = "Display options reset. / Options réinitialisées.";
        });
        // Restore the latest tab-local settings when a page is restored
        // through browser history, including back/forward cache.
        window.addEventListener("pageshow", function (event) {
            if (event.persisted) {
                apply(readPreference());
                status.textContent = "";
            }
        });
        apply(readPreference());
        panel.dataset.egoDisplayReady = "true";
        panel.hidden = false;
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
