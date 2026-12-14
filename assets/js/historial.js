import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { indexCuentas, indexMovimientos } from "./api.js";
import { accountTypes, iniciarMenuNavbar } from "./dashboard-accounts.js";
import { mostrarComprobante } from "./comprobante.js";
import { direccionMovimiento, coincideCuentaMovimiento } from "./movimientos.js";
let cuentasUsuario = [];
let transacciones = [];
let porPagina = 10;
let paginaActual = 1;
let listaFiltrada = [];
const iconos = {
    deposito: "../assets/img/depositar.svg",
    retiro: "../assets/img/retirar.svg",
    transferencia: "../assets/img/transferir.svg",
};
const etiquetas = {
    deposito: "Depósito",
    retiro: "Retiro",
    transferencia: "Transferencia",
};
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
const anterior = document.getElementById("historial-anterior");
const siguiente = document.getElementById("historial-siguiente");
const infoPagina = document.getElementById("historial-pagina-info");
const vacio = document.getElementById("historial-vacio");
const navbarCuentas = document.querySelectorAll("[data-nav-cuenta]");
function bloquearCuentasNavbar(cuentas) {
    navbarCuentas.forEach((enlace) => {
        const tieneCuenta = cuentas.some(
            (cuenta) => cuenta.tipo === enlace.dataset.navCuenta,
        );
        if (!tieneCuenta) {
            enlace.removeAttribute("href");
            enlace.setAttribute("aria-disabled", "true");
        }
    });
}
function quitarCuentasFiltro(cuentas) {
    const opciones = [...filtroCuenta.options];
    opciones.forEach((opcion) => {
        if (opcion.value === "") return;
        const tieneCuenta = cuentas.some(
            (cuenta) => cuenta.tipo === opcion.value,
        );
        if (!tieneCuenta) opcion.remove();
    });
}
async function cargarHistorial() {
    const user = JSON.parse(session);
    const cuentas = await indexCuentas("usuarioId", user.id);
    if (cuentas === null) return;
    cuentasUsuario = cuentas;
    return await indexMovimientos(cuentas);
}
function validacionCuenta(transaccion) {
    const validarDestino = cuentasUsuario.some(
        (cuenta) => cuenta.id === transaccion.cuentaDestinoId,
    );
    const idCuentaPropia = validarDestino
        ? transaccion.cuentaDestinoId
        : transaccion.cuentaId;
    return cuentasUsuario.find((cuenta) => cuenta.tipo === filtroCuenta.value &&
        [transaccion.cuentaId, transaccion.cuentaDestinoId].includes(cuenta.id)) ??
        cuentasUsuario.find((cuenta) => cuenta.id === idCuentaPropia);
}
function pintarLista(transacciones) {
    const lista = document.getElementById("historial-lista");
    lista.innerHTML = "";
    transacciones.forEach((transaccion) => {
        const cuentaDetalle = validacionCuenta(transaccion);
        const cuentasVisibles = cuentasUsuario.filter((cuenta) => filtroCuenta.value === "" || cuenta.tipo === filtroCuenta.value);
        const direccion = direccionMovimiento(transaccion, cuentasVisibles);
        const copia = molde.content.cloneNode(true);
        const fecha = new Date(transaccion.fecha);
        copia.querySelector("[data-dia]").textContent = fecha.getDate();
        copia.querySelector("[data-mes]").textContent = fecha.toLocaleString(
            "es-CO",
            { month: "short" },
        );
        copia.querySelector("[data-icono]").src = iconos[transaccion.tipo];
        copia.querySelector("[data-descripcion]").textContent =
            transaccion.descripcion?.trim() ||
            descripcionPorDefecto[transaccion.tipo];
        copia.querySelector("[data-detalle]").textContent =
            `${etiquetas[transaccion.tipo]} · ${direccion === "interno" ? "Entre tus cuentas" : accountTypes.get(cuentaDetalle.tipo)}`;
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
            signo = direccion === "interno" ? "↔ " : direccion === "entrada" ? "+" : "-";
            colorMovimiento = direccion === "entrada"
                ? "text-paypal-success"
                : direccion === "interno" ? "text-paypal-text" : "text-paypal-error";
        }
        monto.textContent = `${signo}${transaccion.monto.toLocaleString("es-CO")}`;
        monto.classList.add(colorMovimiento);
        copia.querySelector("[data-ver-comprobante]").addEventListener("click", () => {
            mostrarComprobante(transaccion, cuentasUsuario);
        });

        lista.appendChild(copia);
    });
}
function filtrado() {
    const textoBuscador = buscador.value.trim().toLowerCase();
    const filtroTipoMovimiento = filtroTipo.value;
    const filtroTipoCuenta = filtroCuenta.value;

    const ResultadosBusqueda = transacciones.filter((transaccion) => {
        const coincideTexto =
            textoBuscador === "" ||
            (
                transaccion.descripcion?.trim() ||
                descripcionPorDefecto[transaccion.tipo] ||
                ""
            )
                .toLowerCase()
                .includes(textoBuscador);
        const coincideTipoMovimiento =
            filtroTipoMovimiento === "" ||
            transaccion.tipo === filtroTipoMovimiento;
        const coincideTipoCuenta =
            coincideCuentaMovimiento(transaccion, cuentasUsuario, filtroTipoCuenta);
        return coincideTexto && coincideTipoCuenta && coincideTipoMovimiento;
    });
    listaFiltrada = ResultadosBusqueda;
    paginaActual = 1;
    mostrarPagina();
}
function mostrarPagina() {
    const inicio = (paginaActual - 1) * porPagina;
    const fin = inicio + porPagina;
    const movimientosPorPagina = listaFiltrada.slice(inicio, fin);
    pintarLista(movimientosPorPagina);
    const totalPaginas = Math.ceil(listaFiltrada.length / porPagina);
    anterior.disabled = paginaActual === 1;
    siguiente.disabled = paginaActual >= totalPaginas;
    infoPagina.textContent = `Mostrando ${inicio + 1}–${Math.min(fin, listaFiltrada.length)} de ${listaFiltrada.length} movimientos`;
    const sinResultados = listaFiltrada.length === 0;
    vacio.hidden = !sinResultados;
    if (sinResultados) infoPagina.textContent = "";
}
if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    document.getElementById("logout").addEventListener("click", async () => {
        logoutAlert();
    });
    transacciones = await cargarHistorial();
    bloquearCuentasNavbar(cuentasUsuario);
    quitarCuentasFiltro(cuentasUsuario);
    listaFiltrada = transacciones;
    mostrarPagina();
    anterior.addEventListener("click", () => {
        paginaActual--;
        mostrarPagina();
    });
    siguiente.addEventListener("click", () => {
        paginaActual++;
        mostrarPagina();
    });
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
        botonFiltros.setAttribute(
            "aria-expanded",
            String(!panelFiltros.hidden),
        );
    });
}
