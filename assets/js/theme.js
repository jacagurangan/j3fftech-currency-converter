(() => {
    "use strict";

    // Loaded in the head, so that the page never flashes in the other theme.

    const THEME_KEY = "currencyConverterTheme";
    const root = document.documentElement;

    function readTheme() {
        try {
            return localStorage.getItem(THEME_KEY);

        } catch (_) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_KEY, theme);

        } catch (_) {
            // Without browser storage, the choice lasts until the page is closed.
        }
    }

    // Dark is the default, whatever the device prefers.
    root.classList.toggle("light-theme", readTheme() === "light");

    document.addEventListener("DOMContentLoaded", () => {

        const button = document.getElementById("themeButton");

        function updateButton() {

            const next = root.classList.contains("light-theme") ? "dark" : "light";

            button.setAttribute("aria-label", `Use the ${next} theme`);
            button.title = `Use the ${next} theme`;
        }

        button.addEventListener("click", () => {

            const isLight = root.classList.toggle("light-theme");

            saveTheme(isLight ? "light" : "dark");
            updateButton();
        });

        updateButton();
    });

})();
