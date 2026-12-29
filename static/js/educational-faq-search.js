(function () {
    "use strict";
    const excluded = [
        ".ego-region-directory",
        ".ego-region-disclosure",
        ".ego-practice-guide",
        ".ego-math-practice",
        ".ego-french-guide",
        ".ego-learning-display",
        ".ego-faq-search"
    ].join(", ");

    function normalize(value) {
        return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toLowerCase().replace(/\s+/g, " ").trim();
    }

    function initialize() {
        const panel = document.getElementById("ego-faq-search");
        if (!panel || panel.dataset.egoFaqReady) return;
        const root = panel.closest(".ego-learning");
        const input = document.getElementById("ego-faq-query");
        const clear = document.getElementById("ego-faq-clear");
        const status = document.getElementById("ego-faq-search-status");
        const results = document.getElementById("ego-faq-results");
        if (!root || !input || !clear || !status || !results) return;
        const topics = Array.from(root.querySelectorAll("details")).filter(function (item) {
            return !item.closest(excluded);
        }).map(function (item) {
            const summary = item.querySelector(":scope > summary");
            const question = summary ? summary.textContent.trim().replace(/\s+/g, " ") : "";
            return { item, summary, question, searchable: normalize(item.textContent) };
        }).filter(topic => topic.question && topic.summary);

        // Do not expose a search control if the original FAQ cannot be found.
        if (!topics.some(topic => normalize(topic.question).includes("what is the purpose of this project"))) return;

        function goToTopic(topic) {
            topic.item.open = true;
            topic.summary.focus({ preventScroll: true });
            topic.summary.scrollIntoView({ block: "start", behavior: "auto" });
        }

        function search() {
            const query = normalize(input.value);
            results.replaceChildren();
            clear.disabled = !input.value;
            results.hidden = true;
            if (!query) {
                status.textContent = "";
                return;
            }
            const words = query.split(" ");
            const matches = topics.filter(topic => words.every(word => topic.searchable.includes(word)));
            if (!matches.length) {
                status.textContent = "No matching help questions. Try another word.";
                return;
            }
            const fragment = document.createDocumentFragment();
            matches.forEach(function (topic) {
                const item = document.createElement("li");
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = topic.question;
                button.addEventListener("click", function () { goToTopic(topic); });
                item.appendChild(button);
                fragment.appendChild(item);
            });
            results.appendChild(fragment);
            results.hidden = false;
            status.textContent = matches.length === 1 ? "1 matching help question."
                : matches.length + " matching help questions.";
        }

        function reset() {
            input.value = "";
            search();
            input.focus();
        }

        input.addEventListener("input", search);
        clear.addEventListener("click", reset);
        input.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && input.value) {
                event.preventDefault();
                reset();
            } else if (event.key === "ArrowDown" && !results.hidden) {
                const first = results.querySelector("button");
                if (first) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });
        results.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                event.preventDefault();
                reset();
                return;
            }
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            const buttons = Array.from(results.querySelectorAll("button"));
            const index = buttons.indexOf(document.activeElement);
            if (index < 0) return;
            event.preventDefault();
            const next = event.key === "ArrowDown" ? index + 1 : index - 1;
            if (next < 0) input.focus();
            else if (next < buttons.length) buttons[next].focus();
        });

        panel.dataset.egoFaqReady = "true";
        panel.hidden = false;
        search();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
