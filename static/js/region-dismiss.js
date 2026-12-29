// Keep region disclosures dismissible without interfering with native links.
(function () {
    "use strict";
    const panels = [...document.querySelectorAll(".ego-region-disclosure")];
    document.addEventListener("pointerdown", event => {
        for (const panel of panels) {
            if (panel.open && !panel.contains(event.target)) panel.open = false;
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        const panel = panels.find(p => p.open && p.contains(document.activeElement));
        if (panel) {
            panel.open = false;
            panel.querySelector("summary").focus();
        }
    });
})();
