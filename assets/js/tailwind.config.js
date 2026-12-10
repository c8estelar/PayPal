// Configuración para el script CDN de Tailwind usado por el proyecto.
tailwind.config = {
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
                },
            },
            fontFamily: {
                body: ["var(--paypal-font-body)"],
                display: ["var(--paypal-font-display)"],
            },
        },
    },
};
