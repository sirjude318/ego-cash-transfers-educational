/* Phase 14H: local educational arithmetic only. No network requests,
   storage, payment processing or transaction submission. */
(function () {
    "use strict";

    function validCode(code) {
        return typeof code === "string" && /^[A-Z]{3}$/.test(code);
    }

    function validRate(rate) {
        return Number.isFinite(rate) && rate >= 0.000001 && rate <= 1000000;
    }

    function calculate(amount, rate, from, to) {
        if (!validCode(from) || !validCode(to)) return null;
        if (!Number.isFinite(amount) || amount < 0.01 || amount > 100000) return null;
        const effectiveRate = from === to ? 1 : rate;
        if (!validRate(effectiveRate)) return null;
        return {result: amount * effectiveRate, rate: effectiveRate};
    }

    function reversePair(from, to, rate) {
        if (!validCode(from) || !validCode(to) || from === to || !validRate(rate)) return null;
        // Normalize tiny reciprocal floating-point errors at the permitted bounds.
        const reciprocal = Number((1 / rate).toPrecision(12));
        if (!validRate(reciprocal)) return null;
        return {from: to, to: from, rate: reciprocal};
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = {calculate, reversePair, validRate};
        return;
    }

    function init() {
        const card = document.getElementById("ego-practice-calculator");
        if (!card || card.dataset.egoCalculatorReady === "true") return;
        const amount = card.querySelector("#ego-practice-amount");
        const rate = card.querySelector("#ego-practice-rate");
        const from = card.querySelector('select[name="from_currency"]');
        const to = card.querySelector('select[name="to_currency"]');
        const result = card.querySelector("#ego-practice-result");
        const equation = card.querySelector("#ego-practice-equation");
        const note = card.querySelector("#ego-practice-rate-note");
        const swap = card.querySelector("#ego-practice-swap");
        const swapControls = card.querySelector("#ego-practice-swap-controls");
        const swapNote = card.querySelector("#ego-practice-swap-note");
        const reset = card.querySelector("#ego-practice-reset");
        if (![amount, rate, from, to, result, equation, note, swap,
              swapControls, swapNote, reset].every(Boolean)) return;
        card.dataset.egoCalculatorReady = "true";

        function initialSelection(select) {
            const original = Array.from(select.options).find(option => option.defaultSelected);
            return original ? original.value : select.options[0]?.value || "";
        }

        const defaults = {
            amount: amount.defaultValue,
            rate: rate.defaultValue,
            from: initialSelection(from),
            to: initialSelection(to)
        };
        const number = new Intl.NumberFormat("en", {
            minimumFractionDigits: 2, maximumFractionDigits: 2
        });
        let syncing = false;

        function hasOption(select, value) {
            return Array.from(select.options).some(option => option.value === value &&
                !option.disabled &&
                !(option.parentElement.tagName === "OPTGROUP" && option.parentElement.disabled));
        }

        function availableReverse() {
            const reversed = reversePair(from.value, to.value, rate.valueAsNumber);
            if (!reversed || !hasOption(from, reversed.from) || !hasOption(to, reversed.to)) return null;
            return reversed;
        }

        function update() {
            if (syncing) return;
            const same = Boolean(from.value && from.value === to.value);
            rate.disabled = same;
            note.textContent = same
                ? "Identical currencies use a rate of 1 in this practice exercise."
                : "Enter a made-up rate to explore the calculation. This is not a quote.";
            swap.disabled = !availableReverse();
            swapNote.textContent = swap.disabled
                ? "Choose two different currencies and a valid fictional rate to swap."
                : "Reverses the fictional rate; the example amount stays the same.";

            const example = calculate(amount.valueAsNumber, rate.valueAsNumber, from.value, to.value);
            if (!example) {
                result.textContent = !from.value || !to.value
                    ? "Choose both currencies."
                    : "Enter a valid example amount and rate.";
                equation.textContent = "";
                return;
            }
            result.textContent = number.format(example.result) + " " + to.value;
            equation.textContent = number.format(amount.valueAsNumber) + " " + from.value +
                " × " + example.rate + " = " + number.format(example.result) + " " + to.value;
        }

        function syncPair(newFrom, newTo) {
            // Existing Phase 14D search widgets clear their search text and
            // close their lists when the underlying select emits change.
            syncing = true;
            try {
                from.value = newFrom;
                to.value = newTo;
                from.dispatchEvent(new Event("change", {bubbles: true}));
                to.dispatchEvent(new Event("change", {bubbles: true}));
            } finally {
                syncing = false;
            }
            update();
        }

        swap.addEventListener("click", function () {
            const reversed = availableReverse();
            if (!reversed) return;
            rate.value = String(reversed.rate);
            syncPair(reversed.from, reversed.to);
        });
        reset.addEventListener("click", function () {
            amount.value = defaults.amount;
            rate.value = defaults.rate;
            syncPair(defaults.from, defaults.to);
        });

        amount.addEventListener("input", update);
        rate.addEventListener("input", update);
        from.addEventListener("change", update);
        to.addEventListener("change", update);
        window.addEventListener("pageshow", update);
        swapControls.hidden = false;
        reset.hidden = false;
        update();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {once: true});
    } else {
        init();
    }
})();
