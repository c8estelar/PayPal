const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-toggle");

if (themeToggle && themeIcon) {
    const savedTheme = localStorage.getItem("PayPal-tema")
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

    function applyTheme(theme) {
        const Dark = theme === "dark";

        document.body.dataset.theme = Dark ? "dark" : "light";
        themeIcon.textContent = Dark ? "☀️" : "🌙";
        themeToggle.title = Dark ? "Activar modo claro" : "Activar modo oscuro";
    }

    const initialTheme= savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : systemTheme;

    applyTheme(initialTheme);

    themeToggle.addEventListener("click", function () {
        const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";

        applyTheme(nextTheme);
        localStorage.setItem("PayPal-tema", nextTheme);
    });
}