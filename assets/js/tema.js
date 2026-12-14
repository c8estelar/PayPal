// Modo claro / oscuro.
// Se carga en el <head> SIN defer: así el tema se aplica a <html> antes de que
// el navegador pinte la página y no se ve el destello blanco al cargar.
const CLAVE_TEMA = "PayPal-tema";
const raizDocumento = document.documentElement;
const preferenciaSistema = window.matchMedia("(prefers-color-scheme: dark)");

function obtenerTemaInicial() {
    const temaGuardado = localStorage.getItem(CLAVE_TEMA);

    if (temaGuardado === "dark" || temaGuardado === "light") {
        return temaGuardado;
    }

    return preferenciaSistema.matches ? "dark" : "light";
}

// Actualiza el ícono y el título del botón (solo existe cuando el <body> ya cargó).
function actualizarBotonTema() {
    const botonTema = document.getElementById("theme-toggle");
    const iconoTema = document.getElementById("theme-toggle-icon");
    const esOscuro = raizDocumento.dataset.theme === "dark";

    if (iconoTema) {
        iconoTema.textContent = esOscuro ? "☀️" : "🌙";
    }

    if (botonTema) {
        botonTema.title = esOscuro ? "Activar modo claro" : "Activar modo oscuro";
        botonTema.setAttribute("aria-label", botonTema.title);
    }
}

function aplicarTema(tema) {
    raizDocumento.dataset.theme = tema;
    actualizarBotonTema();

    // Aviso para quien necesite redibujarse (por ejemplo, la gráfica del dashboard).
    document.dispatchEvent(new CustomEvent("tema-cambiado", { detail: { tema } }));
}

aplicarTema(obtenerTemaInicial());

document.addEventListener("DOMContentLoaded", function () {
    actualizarBotonTema();

    const botonTema = document.getElementById("theme-toggle");

    if (botonTema) {
        botonTema.addEventListener("click", function () {
            const siguienteTema = raizDocumento.dataset.theme === "dark" ? "light" : "dark";

            aplicarTema(siguienteTema);
            localStorage.setItem(CLAVE_TEMA, siguienteTema);
        });
    }
});

// Si el usuario nunca eligió un tema, seguimos el del sistema aunque cambie con la página abierta.
preferenciaSistema.addEventListener("change", function (evento) {
    if (!localStorage.getItem(CLAVE_TEMA)) {
        aplicarTema(evento.matches ? "dark" : "light");
    }
});
