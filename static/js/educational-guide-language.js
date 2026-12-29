(function () {
    "use strict";

    function initialize() {
        const selector = document.getElementById("ego-guide-language-selector");
        if (!selector || selector.dataset.egoLanguageReady) return;
        const englishHeading = document.getElementById("practice-guide");
        const mathHeading = document.getElementById("conversion-practice");
        const frenchHeading = document.getElementById("guide-francais");
        const english = englishHeading && englishHeading.closest(".ego-practice-guide");
        const math = mathHeading && mathHeading.closest(".ego-math-practice");
        const french = frenchHeading && frenchHeading.closest(".ego-french-guide");
        const enLink = selector.querySelector('[data-guide-language="en"]');
        const frLink = selector.querySelector('[data-guide-language="fr"]');
        const enNote = selector.querySelector('[data-guide-note="en"]');
        const frNote = selector.querySelector('[data-guide-note="fr"]');

        // Keep both guides available if any required markup is missing.
        if (!english || !math || !french || !enLink || !frLink || !enNote || !frNote ||
                english === math || math === french || english === french) return;

        function show(language) {
            const frenchSelected = language === "fr";
            english.hidden = frenchSelected;
            math.hidden = frenchSelected;
            french.hidden = !frenchSelected;
            enNote.hidden = frenchSelected;
            frNote.hidden = !frenchSelected;
            enLink.removeAttribute("aria-current");
            frLink.removeAttribute("aria-current");
            (frenchSelected ? frLink : enLink).setAttribute("aria-current", "true");
            selector.dataset.guideLanguage = frenchSelected ? "fr" : "en";
        }

        function languageForAnchor(hash) {
            if (hash === "#guide-francais") return "fr";
            if (hash === "#practice-guide" || hash === "#conversion-practice") return "en";
            return null;
        }

        // Use native fragment navigation, including back/forward history.
        // Reveal a guide before the browser scrolls to a clicked heading.
        document.addEventListener("click", function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
                    event.shiftKey || event.altKey) return;
            const target = event.target;
            const link = target && typeof target.closest === "function"
                ? target.closest("a[href]") : null;
            if (!link) return;
            const language = languageForAnchor(link.getAttribute("href"));
            if (language) show(language);
        });
        function syncAnchor(initial) {
            const hash = window.location.hash;
            const language = languageForAnchor(hash);
            if (language) {
                const container = language === "fr" ? french
                    : (hash === "#conversion-practice" ? math : english);
                const heading = language === "fr" ? frenchHeading
                    : (hash === "#conversion-practice" ? mathHeading : englishHeading);
                const wasHidden = container.hidden;
                show(language);
                // A history entry can target a panel that was hidden before
                // hashchange. After revealing it, restore that fragment's scroll.
                if (wasHidden || (initial && language === "fr")) {
                    window.requestAnimationFrame(function () {
                        if (window.location.hash === hash && !container.hidden) {
                            heading.scrollIntoView({ block: "start", behavior: "auto" });
                        }
                    });
                }
            } else if (initial || !hash) {
                show("en");
            }
        }
        window.addEventListener("hashchange", function () { syncAnchor(false); });

        selector.dataset.egoLanguageReady = "true";
        syncAnchor(true);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
