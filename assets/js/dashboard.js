import { SESSION_KEY } from "./config.js";
import { startDashboardBalance } from "./dashboard-balance.js";

export let tipoCuentaSeleccionada = null;

const menu = document.getElementById("account-dropdown");
const opciones = menu.querySelectorAll("[data-account-choice]");
const encabezado = menu.querySelector("summary");

opciones.forEach(opcion => {
    opcion.addEventListener("click", () => {
        tipoCuentaSeleccionada = opcion.dataset.accountChoice;

        opciones.forEach(opcionActual => {
            opcionActual.setAttribute("aria-pressed", opcionActual === opcion);
        });

        menu.open = false;
        encabezado.focus();
    });
});

document.addEventListener("click", evento => {
    if (!menu.contains(evento.target)) menu.open = false;
});

menu.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        menu.open = false;
        encabezado.focus();
    }
});

const session = sessionStorage.getItem(SESSION_KEY);

if (!session) {
    window.location.replace("./index.html");
} else {
    const user = JSON.parse(session);
    document.getElementById("dashboard-user-name").textContent = user.name;
    startDashboardBalance(user.id);
}

document.getElementById("logout").addEventListener("click", async () => {
    const result = await Swal.fire({
        title: "Cerrar sesión",
        text: "¿Deseas cerrar sesión?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "rgb(116, 116, 116)",
        confirmButtonText: "Cerrar sesión"
    });

    if (result.isConfirmed) {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.replace("./index.html");
    }
});
