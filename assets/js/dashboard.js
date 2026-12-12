import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { startDashboardBalance } from "./dashboard-balance.js";
import { indexCuentas } from "./api.js";
import { accountTypes, iniciarMenuNavbar } from "./dashboard-accounts.js";
import { tipoFaltante, abrirCuenta } from "./abrirCuenta.js";
const session = sessionStorage.getItem(SESSION_KEY);
const abrirCuentaTarjeta = document.getElementById("abrir-cuenta")
const abrirCuentaBoton = document.getElementById("abrir-cuenta-boton")
const abrirCuentaTitulo = document.getElementById("abrir-cuenta-titulo")
let tipoPendiente
async function tarjetaAbrirCuenta(userId) {
    const cuentas = await indexCuentas("usuarioId", userId)
    if(cuentas === null) return
    tipoPendiente = tipoFaltante(cuentas)
    abrirCuentaTarjeta.hidden = !tipoPendiente
    if(tipoPendiente) abrirCuentaTitulo.textContent = `Abre hoy mismo tu ${accountTypes.get(tipoPendiente).toLowerCase()}`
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
