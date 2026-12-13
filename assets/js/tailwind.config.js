// Configuración de Tailwind compartida por el navegador y el editor.
// - Navegador: el CDN crea la variable global `tailwind` y aquí le asignamos la config.
// - Editor (Tailwind CSS IntelliSense): lee este archivo con Node.js, donde existe `module`.
const config = {
    content: ["./*.html", "./assets/js/**/*.js"],
    theme: {
        extend: {
            colors: {
                // El segundo valor es el respaldo para páginas que no cargan base.css (login, registro).
                paypal: {
                    dark: "var(--paypal-blue-dark, #142c8e)",
                    primary: "var(--paypal-blue-primary, #0070e0)",
                    surface: "var(--paypal-white, #ffffff)",
                    background: "var(--paypal-gray-bg, #f5f7fa)",
                    border: "var(--paypal-gray-border, #cbd2d6)",
                    text: "var(--paypal-text-dark, #2c2e2f)",
                    navy: "var(--paypal-blue-navy, #001c64)",
                    light: "var(--paypal-blue-light, #009cde)",
                    muted: "var(--paypal-gray-muted, #687173)",
                    success: "var(--paypal-success, #299976)",
                    error: "var(--paypal-error, #d93600)",
                },
            },
            fontFamily: {
                body: ["var(--paypal-font-body, Inter, Arial, sans-serif)"],
                display: ["var(--paypal-font-display, Inter, Arial, sans-serif)"],
            },
        },
    },
};

if (typeof module !== "undefined") {
    module.exports = config;
} else {
    tailwind.config = config;
}
