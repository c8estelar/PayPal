// Configuración de Tailwind compartida por el navegador y el editor.
// - Navegador: el CDN crea la variable global `tailwind` y aquí le asignamos la config.
// - Editor (Tailwind CSS IntelliSense): lee este archivo con Node.js, donde existe `module`.
const config = {
    content: ["./*.html", "./assets/js/**/*.js"],
    theme: {
        extend: {
            colors: {
                paypal: {
                    dark: "var(--paypal-blue-dark)",
                    primary: "var(--paypal-blue-primary)",
                    surface: "var(--paypal-white)",
                    background: "var(--paypal-gray-bg)",
                    border: "var(--paypal-gray-border)",
                    text: "var(--paypal-text-dark)",
                    navy: "var(--paypal-blue-navy)",
                    light: "var(--paypal-blue-light)",
                    muted: "var(--paypal-gray-muted)",
                    success: "var(--paypal-success)",
                    error: "var(--paypal-error)",
                },
            },
            fontFamily: {
                body: ["var(--paypal-font-body)"],
                display: ["var(--paypal-font-display)"],
            },
        },
    },
};

if (typeof module !== "undefined") {
    module.exports = config;
} else {
    tailwind.config = config;
}
