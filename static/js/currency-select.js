/* Phase 14D: alphabetical search for existing local demo currency selects.
   The native select, its values, and its full option set remain intact. */
(function () {
    "use strict";

    function normalize(value) {
        return String(value || "").normalize("NFKD")
            .replace(/\p{Mark}/gu, "")
            .toLowerCase()
            .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
            .trim();
    }

    function describe(code, label) {
        const upper = String(code).toUpperCase();
        const original = String(label || "").trim();
        const index = original.toUpperCase().indexOf(upper);
        const name = index === -1
            ? original
            : original.slice(index + upper.length).replace(/^[\s\-–—:]+/, "");
        return {code: upper, name: name || upper, label: original};
    }

    function score(entry, query) {
        const q = normalize(query);
        if (!q) return 0;
        const code = normalize(entry.code);
        const name = normalize(entry.name);
        if (code === q) return 0;
        if (code.startsWith(q)) return 1;
        if (name.startsWith(q)) return 2;
        if (name.split(" ").some(word => word.startsWith(q))) return 3;
        if (q.length > 1 && name.includes(q)) return 4;
        if (q.length > 1 && normalize(entry.label).includes(q)) return 5;
        return Infinity;
    }

    function rank(entries, query) {
        return entries
            .map(entry => ({entry, score: score(entry, query)}))
            .filter(item => Number.isFinite(item.score))
            .sort((a, b) => a.score - b.score ||
                a.entry.code.localeCompare(b.entry.code, "en"))
            .map(item => item.entry);
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = {normalize, describe, score, rank};
        return;
    }

    function init() {
        document.querySelectorAll(
            'select[name="from_currency"], select[name="to_currency"]'
        ).forEach(function (select, index) {
            if (select.disabled || select.dataset.egoSearchReady === "true") return;
            select.dataset.egoSearchReady = "true";

            const wrapper = document.createElement("div");
            wrapper.className = "currency-dropdown";

            const search = document.createElement("input");
            search.type = "search";
            search.className = "currency-search";
            search.placeholder = "Search by code or name (e.g. CAD)";
            search.autocomplete = "off";
            search.spellcheck = false;
            search.setAttribute("aria-label", "Search " + select.name.replaceAll("_", " "));
            search.setAttribute("role", "combobox");
            search.setAttribute("aria-autocomplete", "list");
            search.setAttribute("aria-expanded", "false");

            const list = document.createElement("ul");
            list.className = "ego-currency-results";
            list.id = "ego-currency-results-" + index;
            list.setAttribute("role", "listbox");
            list.setAttribute("aria-label", "Matching currencies");
            list.hidden = true;
            search.setAttribute("aria-controls", list.id);

            const status = document.createElement("p");
            status.className = "currency-search-status";
            status.id = "ego-currency-status-" + index;
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            search.setAttribute("aria-describedby", status.id);

            select.parentNode.insertBefore(wrapper, select);
            wrapper.append(search, list, select, status);

            let results = [];
            let active = -1;

            function options() {
                return Array.from(select.options)
                    .filter(option =>
                        /^[A-Z]{3}$/i.test(option.value) &&
                        !option.disabled &&
                        !(option.parentElement.tagName === "OPTGROUP" &&
                          option.parentElement.disabled))
                    .map(option => ({
                        ...describe(option.value, option.textContent),
                        value: option.value
                    }));
            }

            function close(clear) {
                list.hidden = true;
                active = -1;
                search.setAttribute("aria-expanded", "false");
                search.removeAttribute("aria-activedescendant");
                status.textContent = "";
                if (clear) search.value = "";
            }

            function highlight(position, scroll) {
                if (!results.length) return;
                active = Math.max(0, Math.min(position, results.length - 1));
                Array.from(list.children).forEach((child, i) => {
                    child.setAttribute("aria-selected", i === active ? "true" : "false");
                    child.classList.toggle("is-active", i === active);
                });
                const item = list.children[active];
                search.setAttribute("aria-activedescendant", item.id);
                if (scroll) item.scrollIntoView({block: "nearest"});
            }

            function choose(entry) {
                if (!entry || !options().some(option => option.value === entry.value)) return;
                const changed = select.value !== entry.value;
                select.value = entry.value;
                close(true);
                // Selection changes only after an explicit click or Enter.
                if (changed) select.dispatchEvent(new Event("change", {bubbles: true}));
                select.focus({preventScroll: true});
            }

            function render() {
                results = rank(options(), search.value);
                list.replaceChildren();
                list.scrollTop = 0;
                if (!results.length) {
                    close(false);
                    status.textContent = "No matching currencies found.";
                    return;
                }
                results.forEach((entry, i) => {
                    const row = document.createElement("li");
                    row.id = list.id + "-option-" + i;
                    row.setAttribute("role", "option");

                    const code = document.createElement("span");
                    code.className = "ego-currency-code";
                    code.textContent = entry.code;

                    const name = document.createElement("span");
                    name.className = "ego-currency-name";
                    name.textContent = entry.name;

                    row.append(code, name);
                    // Allow scrolling on touch; keep input focus for desktop clicks.
                    row.addEventListener("mousedown", event => event.preventDefault());
                    row.addEventListener("click", () => choose(entry));
                    list.append(row);
                });
                list.hidden = false;
                search.setAttribute("aria-expanded", "true");
                status.textContent = results.length + " currencies found.";
                highlight(0, false);
            }

            search.addEventListener("focus", render);
            search.addEventListener("input", render);
            search.addEventListener("keydown", function (event) {
                if (event.isComposing) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    if (list.hidden) render();
                    else highlight(active + (event.key === "ArrowDown" ? 1 : -1), true);
                } else if (event.key === "Enter") {
                    // Never submit the surrounding form from the search field.
                    event.preventDefault();
                    if (!list.hidden && active >= 0) choose(results[active]);
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    close(true);
                } else if (event.key === "Tab") {
                    close(false);
                }
            });

            // When supported on the closed native select, start the search by typing.
            // Browsers may consume keystrokes while their own native popup is open.
            select.addEventListener("keydown", function (event) {
                if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
                if (/^[A-Za-z]$/.test(event.key)) {
                    event.preventDefault();
                    search.value = event.key;
                    search.focus({preventScroll: true});
                }
            });

            select.addEventListener("focus", () => close(false));
            select.addEventListener("change", () => close(true));
            wrapper.addEventListener("focusout", event => {
                if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) close(false);
            });
            document.addEventListener("pointerdown", event => {
                if (!wrapper.contains(event.target)) close(false);
            });
            if (select.form) select.form.addEventListener("reset", () => close(true));
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {once: true});
    } else {
        init();
    }
})();
