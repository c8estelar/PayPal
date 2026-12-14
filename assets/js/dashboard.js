import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { startDashboardBalance } from "./dashboard-balance.js";
import { indexCuentas, indexMovimientos } from "./api.js";
import { accountTypes, formatBalance, iniciarMenuNavbar } from "./dashboard-accounts.js";
import { tipoFaltante, abrirCuenta } from "./abrirCuenta.js";
import { iniciarGrafica } from "./dashboard-grafica.js";
import { direccionMovimiento } from "./movimientos.js";
const session = sessionStorage.getItem(SESSION_KEY);
const abrirCuentaTarjeta = document.getElementById("abrir-cuenta")
const abrirCuentaBoton = document.getElementById("abrir-cuenta-boton")
const abrirCuentaTitulo = document.getElementById("abrir-cuenta-titulo")
const listaMovimientos = document.getElementById("dashboard-movement-list")
const estadoMovimientos = document.getElementById("dashboard-movement-status")
const plantillaMovimiento = document.getElementById("dashboard-movement-template")
const iconosMovimiento = {
    deposito: "dashboard-icon--deposit",
    retiro: "dashboard-icon--withdraw",
    transferencia: "dashboard-icon--transfer",
}
const descripcionPorDefecto = {
    deposito: "Depósito en efectivo",
    retiro: "Retiro en efectivo",
    transferencia: "Transferencia entre cuentas",
}
let tipoPendiente

async function mostrarMovimientos(cuentas) {
    const todosLosMovimientos = await indexMovimientos(cuentas)
    const movimientos = todosLosMovimientos.slice(0, 5)
    listaMovimientos.innerHTML = ""
    movimientos.forEach((movimiento) => {
        const copia = plantillaMovimiento.content.cloneNode(true)
        const direccion = direccionMovimiento(movimiento, cuentas)
        const entra = direccion === "entrada"
        copia.querySelector("[data-movimiento-icono]").classList.add(iconosMovimiento[movimiento.tipo])
        copia.querySelector("[data-movimiento-nombre]").textContent =
            movimiento.descripcion?.trim() || descripcionPorDefecto[movimiento.tipo]
        const fecha = copia.querySelector("[data-movimiento-fecha]")
        fecha.dateTime = movimiento.fecha
        fecha.textContent = new Date(movimiento.fecha).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
        const monto = copia.querySelector("[data-movimiento-monto]")
        monto.textContent = `${direccion === "interno" ? "↔" : entra ? "+" : "−"} ${formatBalance(movimiento.monto, movimiento.moneda)}`
        if (entra) monto.classList.add("movement-amount--entra")
        listaMovimientos.appendChild(copia)
    })
    estadoMovimientos.textContent = movimientos.length === 0 ? "Aún no tienes movimientos." : ""
    return todosLosMovimientos
}

async function tarjetaAbrirCuenta(userId) {
    const cuentas = await indexCuentas("usuarioId", userId)
    if(cuentas === null) {
        estadoMovimientos.textContent = "No se pudieron cargar tus movimientos."
        document.getElementById("chart-estado").textContent = "No se pudo cargar la gráfica."
        return
    }
    tipoPendiente = tipoFaltante(cuentas)
    abrirCuentaTarjeta.hidden = !tipoPendiente
    if(tipoPendiente) abrirCuentaTitulo.textContent = `Abre hoy mismo tu ${accountTypes.get(tipoPendiente).toLowerCase()}`
    const movimientos = await mostrarMovimientos(cuentas)
    iniciarGrafica(cuentas, movimientos)
}
if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    const user = JSON.parse(session);
    document.getElementById("dashboard-user-name").textContent = user.name;
    startDashboardBalance(user.id);
    tarjetaAbrirCuenta(user.id)
    abrirCuentaBoton.addEventListener("click", async ()=>{
        if (!tipoPendiente) return
        const cuentaNueva = await abrirCuenta(user.id, tipoPendiente)
        if(!cuentaNueva) return
        window.location.reload()
    })
}

document.getElementById("logout").addEventListener("click", async () => {
    logoutAlert()
});
