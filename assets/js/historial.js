import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { indexCuentas, indexTransacciones } from "./api.js";
let cuentasUsuario = []
const iconos = {
    deposito: "./assets/img/depositar.svg",
    retiro: "./assets/img/retirar.svg",
    transferencia: "./assets/img/transferir.svg",
}
const session = sessionStorage.getItem(SESSION_KEY);
const molde = document.getElementById("historial-fila")
async function cargarHistorial() {
    const user = JSON.parse(session);
    const cuentas = await indexCuentas("usuarioId", user.id);
    if (cuentas === null) return;
    cuentasUsuario = cuentas
    const listaTransacciones = [];
    for (const cuenta of cuentas) {
        const transaccionesCargadas = await indexTransacciones(
            "cuentaId",
            cuenta.id,
        );
        const transferenciasCargadas = await indexTransacciones(
            "cuentaDestinoId",
            cuenta.id,
        );

        listaTransacciones.push(
            ...transaccionesCargadas,
            ...transferenciasCargadas,
        );
    }
    const listaOrdenada = listaTransacciones.filter((transaccion, posicion) => listaTransacciones.findIndex(trans => trans.id === transaccion.id) === posicion)
    const organizarTransacciones = listaOrdenada.sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha),
    );
    console.log(organizarTransacciones);
    return organizarTransacciones;
}
function pintarLista(transacciones) {
    const lista = document.getElementById("historial-lista")
    lista.innerHTML = ""

    transacciones.forEach(transaccion => {
        const copia = molde.content.cloneNode(true)
        const fecha = new Date(transaccion.fecha)
        copia.querySelector("[data-dia]").textContent = fecha.getDate()
        copia.querySelector("[data-mes]").textContent = fecha.toLocaleString("es-CO", { month: "short" })
        copia.querySelector("[data-icono]").src = `${transaccion.tipo}`
        copia.querySelector("[data-descripcion]").textContent = transaccion.descripcion

        lista.appendChild(copia)
    })
}
if (!session) {
    window.location.replace("./index.html");
} else {
    document.getElementById("logout").addEventListener("click", async () => {
    logoutAlert();
});
    const transacciones = await cargarHistorial()
    pintarLista(transacciones);
}


