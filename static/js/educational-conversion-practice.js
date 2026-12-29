(function () {
    "use strict";
    function initialize() {
        const root = document.getElementById("ego-math-practice");
        if (!root || root.dataset.egoMathReady) return;

        const questions = Array.from(root.querySelectorAll("[data-ego-question]"));
        const actions = root.querySelector("[data-ego-actions]");
        const progress = root.querySelector("[data-ego-progress]");
        const reset = root.querySelector("[data-ego-reset]");
        const resetStatus = root.querySelector("[data-ego-reset-status]");
        if (questions.length !== 3 || !actions || !progress || !reset || !resetStatus) return;
        const groups = questions.map(function (question) {
            return {
                question,
                radios: Array.from(question.querySelectorAll('input[type="radio"]')),
                options: question.querySelector("[data-ego-options]"),
                check: question.querySelector("[data-ego-check]"),
                feedback: question.querySelector("[data-ego-feedback]"),
                fallback: question.querySelector("[data-ego-fallback]"),
                solved: false
            };
        });
        if (groups.some(group => !group.options || !group.check || !group.feedback ||
            !group.fallback || group.radios.length !== 3 ||
            !group.question.dataset.explanation ||
            group.radios.filter(radio => radio.value === group.question.dataset.answer).length !== 1)) return;

        root.dataset.egoMathReady = "true";

        function updateProgress() {
            const solved = groups.filter(group => group.solved).length;
            progress.textContent = solved + " of " + groups.length + " exercises solved";
            if (solved === groups.length) progress.textContent += " — all complete!";
        }
        function clearFeedback(group) {
            group.solved = false;
            group.feedback.textContent = "";
            delete group.feedback.dataset.result;
        }

        groups.forEach(function (group) {
            group.radios.forEach(function (radio) {
                // Clear any browser-restored selection on a fresh lesson.
                radio.checked = false;
                radio.addEventListener("change", function () {
                    clearFeedback(group);
                    resetStatus.textContent = "";
                    updateProgress();
                });
            });
            group.check.addEventListener("click", function () {
                resetStatus.textContent = "";
                const selected = group.radios.find(radio => radio.checked);
                if (!selected) {
                    clearFeedback(group);
                    group.feedback.dataset.result = "retry";
                    group.feedback.textContent = "Choose an answer first.";
                } else if (selected.value === group.question.dataset.answer) {
                    group.solved = true;
                    group.feedback.dataset.result = "correct";
                    group.feedback.textContent = "Correct! " + group.question.dataset.explanation;
                } else {
                    group.solved = false;
                    group.feedback.dataset.result = "retry";
                    group.feedback.textContent = "Not quite. Try another answer.";
                }
                updateProgress();
            });
            group.options.hidden = false;
            group.fallback.hidden = true;
        });
        reset.addEventListener("click", function () {
            groups.forEach(function (group) {
                group.radios.forEach(radio => { radio.checked = false; });
                clearFeedback(group);
            });
            updateProgress();
            resetStatus.textContent = "Exercises reset. You can try again.";
        });
        actions.hidden = false;
        updateProgress();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
