import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { indexCuentas, indexTransacciones } from "./api.js";
import { accountTypes, iniciarMenuNavbar } from "./dashboard-accounts.js";
let cuentasUsuario = [];
let transacciones = [];
let porPagina = 10
let paginaActual = 1
let listaFiltrada = []
const iconos = {
    deposito: "./assets/img/depositar.svg",
    retiro: "./assets/img/retirar.svg",
    transferencia: "./assets/img/transferir.svg",
};
const etiquetas = {
    deposito: "Depósito",
    retiro: "Retiro",
    transferencia: "Transferencia",
};
// Texto que se muestra cuando un movimiento no trae descripción
const descripcionPorDefecto = {
    deposito: "Depósito en efectivo",
    retiro: "Retiro en efectivo",
    transferencia: "Transferencia entre cuentas",
};
const session = sessionStorage.getItem(SESSION_KEY);
const molde = document.getElementById("historial-fila");
const buscador = document.getElementById("historial-buscar");
const filtroTipo = document.getElementById("historial-tipo");
const filtroCuenta = document.getElementById("historial-cuenta");
const botonFiltros = document.getElementById("historial-toggle-filtros");
const panelFiltros = document.getElementById("historial-panel-filtros");
const anterior = document.getElementById("historial-anterior")
const siguiente = document.getElementById("historial-siguiente")
const infoPagina = document.getElementById("historial-pagina-info")
const vacio = document.getElementById("historial-vacio")
const navbarCuentas = document.querySelectorAll("[data-nav-cuenta]")
// Desactiva en el menú "Cuenta" de la navbar las cuentas que el usuario no tiene
// (mismo comportamiento que en cuenta.js y en el dashboard)
function bloquearCuentasNavbar(cuentas) {
    navbarCuentas.forEach((enlace) => {
        const tieneCuenta = cuentas.some((cuenta) => cuenta.tipo === enlace.dataset.navCuenta)
        if (!tieneCuenta) {
            enlace.removeAttribute("href")
            enlace.setAttribute("aria-disabled", "true")
        }
    })
}
// Quita del filtro "Cuenta" las opciones de cuentas que el usuario no tiene.
// La opción "Todas las cuentas" (value "") se queda siempre.
function quitarCuentasFiltro(cuentas) {
    const opciones = [...filtroCuenta.options]
    opciones.forEach((opcion) => {
        if (opcion.value === "") return
        const tieneCuenta = cuentas.some((cuenta) => cuenta.tipo === opcion.value)
        if (!tieneCuenta) opcion.remove()
    })
}
async function cargarHistorial() {
    const user = JSON.parse(session);
    const cuentas = await indexCuentas("usuarioId", user.id);
    if (cuentas === null) return;
    cuentasUsuario = cuentas;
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
    const listaOrdenada = listaTransacciones.filter(
        (transaccion, posicion) =>
            listaTransacciones.findIndex(
                (trans) => trans.id === transaccion.id,
            ) === posicion,
    );
    const organizarTransacciones = listaOrdenada.sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha),
    );
    return organizarTransacciones;
}
function validacionCuenta(transaccion) {
    const validarDestino = cuentasUsuario.some(
        (cuenta) => cuenta.id === transaccion.cuentaDestinoId,
    );
    const idCuentaPropia = validarDestino
        ? transaccion.cuentaDestinoId
        : transaccion.cuentaId;
    return cuentasUsuario.find((cuenta) => cuenta.id === idCuentaPropia);
}
function pintarLista(transacciones) {
    const lista = document.getElementById("historial-lista");
    lista.innerHTML = "";
    transacciones.forEach((transaccion) => {
        const cuentaDetalle = validacionCuenta(transaccion);
        const validarDestino = cuentasUsuario.some(
            (cuenta) => cuenta.id === transaccion.cuentaDestinoId,
        );
        const copia = molde.content.cloneNode(true);
        const fecha = new Date(transaccion.fecha);
        copia.querySelector("[data-dia]").textContent = fecha.getDate();
        copia.querySelector("[data-mes]").textContent = fecha.toLocaleString(
            "es-CO",
            { month: "short" },
        );
        copia.querySelector("[data-icono]").src = iconos[transaccion.tipo];
        // Si el movimiento no trae descripción (o viene vacía), se usa el texto por defecto de su tipo
        copia.querySelector("[data-descripcion]").textContent =
            transaccion.descripcion?.trim() || descripcionPorDefecto[transaccion.tipo];
        copia.querySelector("[data-detalle]").textContent =
            `${etiquetas[transaccion.tipo]} · ${accountTypes.get(cuentaDetalle.tipo)}`;
        const monto = copia.querySelector("[data-monto]");
        let signo = "";
        let colorMovimiento = "";
        if (transaccion.tipo === "deposito") {
            signo = "+";
            colorMovimiento = "text-paypal-success";
        } else if (transaccion.tipo === "retiro") {
            signo = "-";
            colorMovimiento = "text-paypal-error";
        } else if (transaccion.tipo === "transferencia") {
            signo = validarDestino ? "+" : "-";
            colorMovimiento = validarDestino
                ? "text-paypal-success"
                : "text-paypal-error";
        }
        monto.textContent = `${signo}${transaccion.monto.toLocaleString("es-CO")}`;
        monto.classList.add(colorMovimiento);

        lista.appendChild(copia);
    });
}
function filtrado() {
    const textoBuscador = buscador.value.trim().toLowerCase();
    const filtroTipoMovimiento = filtroTipo.value;
    const filtroTipoCuenta = filtroCuenta.value;

    const ResultadosBusqueda = transacciones.filter((transaccion) => {
        const cuentaVerificada = validacionCuenta(transaccion).tipo;
        const coincideTexto =
            textoBuscador === "" ||
            // Se busca en el mismo texto que se ve en pantalla (descripción o su texto por defecto)
            (transaccion.descripcion?.trim() || descripcionPorDefecto[transaccion.tipo] || "")
                .toLowerCase()
                .includes(textoBuscador);
        const coincideTipoMovimiento =
            filtroTipoMovimiento === "" ||
            transaccion.tipo === filtroTipoMovimiento;
        const coincideTipoCuenta =
            filtroTipoCuenta === "" || cuentaVerificada === filtroTipoCuenta;
        return coincideTexto && coincideTipoCuenta && coincideTipoMovimiento;
    });
    listaFiltrada = ResultadosBusqueda
    paginaActual = 1
    mostrarPagina()
}
function mostrarPagina(){
    const inicio = (paginaActual - 1) * porPagina
    const fin = inicio + porPagina
    const movimientosPorPagina = listaFiltrada.slice(inicio, fin)
    pintarLista(movimientosPorPagina)
    const totalPaginas = Math.ceil(listaFiltrada.length / porPagina)
    anterior.disabled = paginaActual === 1
    siguiente.disabled = paginaActual >= totalPaginas
    infoPagina.textContent = `Mostrando ${inicio + 1}–${Math.min(fin, listaFiltrada.length)} de ${listaFiltrada.length} movimientos`
    const sinResultados = listaFiltrada.length === 0
    vacio.hidden = !sinResultados
    if (sinResultados) infoPagina.textContent = ""
}
if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    document.getElementById("logout").addEventListener("click", async () => {
        logoutAlert();
    });
    transacciones = await cargarHistorial();
    bloquearCuentasNavbar(cuentasUsuario)
    quitarCuentasFiltro(cuentasUsuario)
    listaFiltrada = transacciones
    mostrarPagina()
    anterior.addEventListener("click", ()=>{
        paginaActual--
        mostrarPagina()
    })
    siguiente.addEventListener("click", ()=>{
        paginaActual++
        mostrarPagina()
    })
    buscador.addEventListener("input", filtrado);
    filtroTipo.addEventListener("change", filtrado);
    filtroCuenta.addEventListener("change", filtrado);
    document
        .getElementById("historial-filtros")
        .addEventListener("submit", (event) => {
            event.preventDefault();
        });
    botonFiltros.addEventListener("click", () => {
        panelFiltros.hidden = !panelFiltros.hidden;
        botonFiltros.setAttribute("aria-expanded", String(!panelFiltros.hidden));
    });
}
