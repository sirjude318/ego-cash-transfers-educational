/* Phase 14I: local educational directory search with keyboard navigation. */
(function () {
    "use strict";

    function normalize(text) {
        return String(text || "").normalize("NFKD")
            .replace(/\p{Mark}/gu, "").toLowerCase()
            .replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();
    }

    function findCountries(countries, query) {
        const q = normalize(query);
        if (!q) return [];
        const words = q.split(" ");
        return countries.map(country => {
            const code = normalize(country.code);
            const name = normalize(country.name);
            let score = Infinity;
            if (code === q) score = 0;
            else if (name === q) score = 1;
            else if (name.startsWith(q)) score = 2;
            else if (code.startsWith(q)) score = 3;
            else if (words.every(word => name.split(" ").some(part => part.startsWith(word)))) score = 4;
            else if (words.every(word => name.includes(word))) score = 5;
            return {country, score};
        }).filter(row => Number.isFinite(row.score))
            .sort((a, b) => a.score - b.score ||
                a.country.name.localeCompare(b.country.name, "en", {sensitivity: "base"}) ||
                a.country.code.localeCompare(b.country.code, "en"))
            .map(row => row.country);
    }

    // -1 means the search input; null means leave native key behavior alone.
    function nextFocusIndex(key, current, length) {
        if (!Number.isInteger(length) || length < 1 || current < -1 || current >= length) return null;
        if (current === -1) {
            if (key === "ArrowDown") return 0;
            if (key === "ArrowUp") return length - 1;
            return null;
        }
        if (key === "ArrowDown") return Math.min(current + 1, length - 1);
        if (key === "ArrowUp") return current - 1;
        if (key === "Home") return 0;
        if (key === "End") return length - 1;
        return null;
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = {normalize, findCountries, nextFocusIndex};
        return;
    }

    function init() {
        const panel = document.getElementById("ego-country-search");
        if (!panel || panel.dataset.ready === "true") return;
        const section = panel.closest("section");
        const directory = section && section.querySelector(".ego-region-directory");
        const input = panel.querySelector("#ego-country-search-input");
        const clear = panel.querySelector("#ego-country-search-clear");
        const status = panel.querySelector("#ego-country-search-status");
        const results = panel.querySelector("#ego-country-search-results");
        if (![directory, input, clear, status, results].every(Boolean)) return;

        const countries = Array.from(directory.querySelectorAll("a.ego-country-link"))
            .map(link => {
                const codeLabel = link.querySelector(".ego-country-code");
                const nameLabel = link.querySelector("span:not(.ego-country-code)");
                const region = link.closest("details.ego-region-disclosure");
                const regionLabel = region && region.querySelector(".ego-region-name");
                const code = codeLabel ? codeLabel.textContent.trim() : "";
                const name = nameLabel ? nameLabel.textContent.trim() : "";
                const raw = link.getAttribute("href");
                if (!raw || !/^[A-Z]{2}$/.test(code) || !name) return null;
                const url = new URL(raw, window.location.href);
                // Reuse the existing read-only destination links, never construct
                // routes to transaction submission or another website.
                if (url.origin !== window.location.origin ||
                    url.pathname !== window.location.pathname ||
                    url.searchParams.get("destination") !== code) return null;
                return {code, name, region: regionLabel ? regionLabel.textContent.trim() : "",
                    href: raw};
            }).filter(Boolean);

        if (!countries.length || new Set(countries.map(c => c.code)).size !== countries.length) return;
        panel.dataset.ready = "true";

        let renderedQuery = null;

        function render() {
            renderedQuery = input.value;
            const active = Boolean(normalize(input.value));
            const matches = active ? findCountries(countries, input.value) : [];
            clear.disabled = !input.value;
            directory.hidden = active;
            results.hidden = !active || !matches.length;
            results.replaceChildren();
            results.scrollTop = 0;
            if (!active) {
                status.textContent = "Search all " + countries.length + " directory entries.";
                return;
            }
            status.textContent = matches.length
                ? matches.length + (matches.length === 1 ? " matching entry." : " matching entries.")
                : "No countries or areas match your search. Try another name or code.";
            const fragment = document.createDocumentFragment();
            for (const country of matches) {
                const item = document.createElement("li");
                const link = document.createElement("a");
                link.className = "ego-country-search-link";
                link.href = country.href;
                const description = document.createElement("span");
                const name = document.createElement("strong");
                name.textContent = country.name;
                description.append(name);
                if (country.region) {
                    const region = document.createElement("small");
                    region.textContent = country.region;
                    description.append(region);
                }
                const code = document.createElement("span");
                code.className = "ego-country-search-code";
                code.textContent = country.code;
                link.append(description, code);
                item.append(link);
                fragment.append(item);
            }
            results.append(fragment);
        }

        function reset() {
            input.value = "";
            render();
            input.focus();
        }

        input.addEventListener("input", render);
        input.addEventListener("search", render);
        clear.addEventListener("click", reset);
        panel.addEventListener("keydown", event => {
            if (event.defaultPrevented || event.isComposing ||
                event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.key === "Escape" && input.value) {
                event.preventDefault();
                reset();
                return;
            }
            if (results.hidden) return;
            const links = Array.from(results.querySelectorAll("a.ego-country-search-link"));
            const current = event.target === input ? -1 : links.indexOf(event.target);
            if (event.target !== input && current < 0) return;
            const next = nextFocusIndex(event.key, current, links.length);
            if (next === null) return;
            event.preventDefault();
            // Real links retain their ordinary Enter and Tab behavior.
            if (next === -1) input.focus();
            else links[next].focus();
        });
        window.addEventListener("pageshow", () => {
            if (input.value !== renderedQuery) render();
        });
        panel.hidden = false;
        render();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {once: true});
    } else {
        init();
    }
})();
