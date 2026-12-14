import { SESSION_KEY } from "./config.js";
import { actualizarEstado, indexCuentas, indexMovimientos } from "./api.js";
import {
    formatBalance,
    accountTypes,
    iniciarMenuNavbar,
} from "./dashboard-accounts.js";
import { logoutAlert, showValidationError } from "./Alerts.js";
import { depositarSaldo, retirarSaldo } from "./operaciones.js";
import { tipoFaltante, abrirCuenta } from "./abrirCuenta.js";
import { transferirSaldo } from "./transferencia-form.js";
const session = sessionStorage.getItem(SESSION_KEY);
const cuentaTitulo = document.getElementById("cuenta-titulo");
const cuentaSaldo = document.getElementById("cuenta-saldo");
const cuentaBreadcrumb = document.getElementById("cuenta-breadcrumb");
const cuentaAlternaLink = document.getElementById("cuenta-alterna-link");
const cuentaAlternaNombre = document.getElementById("cuenta-alterna-nombre");
const cuentaAlternaMenu = document.getElementById("cuenta-alterna-menu");
const cuentaFlecha = document.getElementById("cuenta-flecha");
const depositar = document.getElementById("depositar");
const retirar = document.getElementById("retirar");
const transferir = document.getElementById("transferir");
const enviar = document.getElementById("enviar");
const navbarCuentas = document.querySelectorAll("[data-nav-cuenta]");
const abrirCuentaTarjeta = document.getElementById("abrir-cuenta");
const abrirCuentaBoton = document.getElementById("abrir-cuenta-boton");
const abrirCuentaTitulo = document.getElementById("abrir-cuenta-titulo");
const cuentaIcono = document.getElementById("cuenta-icono");
const cuentaAlternaIcono = document.getElementById("cuenta-alterna-icono");
const tablaUltimosMovimientos = document.getElementById(
    "dashboard-transaction-list",
);
const filaUltimosMovimientos = document.getElementById("movimiento-fila");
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
const iconosCuenta = {
    ahorros: "../assets/img/cerdito.svg",
    corriente: "../assets/img/billetera.svg",
};
const CANDADO_BLOQUEAR_SRC = "../assets/img/iconos-Operaciones/candado-bloquear.svg";
const CANDADO_DESBLOQUEAR_SRC = "../assets/img/iconos-Operaciones/candado-desbloquear.svg";
let cuentaActual;
let tipoPendiente;
let operacionEnCurso = false;
async function mostrarCuenta() {
    const cuentaMostrar = new URLSearchParams(location.search);
    const tipoCuenta = cuentaMostrar.get("tipo");
    const cuentasDisponibles = ["ahorros", "corriente"];
    if (!cuentasDisponibles.includes(tipoCuenta)) {
        window.location.replace("./dashboard.html");
        return;
    }
    const user = JSON.parse(session);
    const cuentas = await indexCuentas("usuarioId", user.id);
    document.getElementById("dashboard-user-name").textContent = user.name;
    if (cuentas === null) {
        showValidationError("Imposible encontrar cuenta");
        window.location.replace("./dashboard.html");
        return;
    }
    cuentaActual = cuentas.find((cuenta) => cuenta.tipo === tipoCuenta);
    if (!cuentaActual) {
        window.location.replace("./dashboard.html");
        return;
    }
    aplicarEstadoCuenta();
    navbarCuentas.forEach((cuentaNav) => {
        const cuentaNavbar = cuentaNav.dataset.navCuenta;
        const verificarCuenta = cuentas.some(
            (cuenta) => cuenta.tipo === cuentaNavbar,
        );
        if (!verificarCuenta) {
            cuentaNav.removeAttribute("href");
            cuentaNav.setAttribute("aria-disabled", "true");
        }
    });
    cuentaTitulo.textContent = accountTypes.get(cuentaActual.tipo);
    cuentaBreadcrumb.textContent = accountTypes.get(cuentaActual.tipo);
    cuentaIcono.src = iconosCuenta[cuentaActual.tipo];
    cuentaSaldo.textContent = formatBalance(
        cuentaActual.saldo,
        cuentaActual.moneda,
    );
    tipoPendiente = tipoFaltante(cuentas);
    abrirCuentaTarjeta.hidden = !tipoPendiente;
    if (tipoPendiente)
        abrirCuentaTitulo.textContent = `Abre hoy mismo tu ${accountTypes.get(tipoPendiente).toLowerCase()}`;
    mostrarMovimientos();
    const cuentaAlterna = cuentas.find((cuenta) => cuenta.tipo !== tipoCuenta);
    if (!cuentaAlterna) {
        cuentaAlternaMenu.hidden = true;
        cuentaFlecha.hidden = true;
        return;
    }
    cuentaAlternaLink.href = `./cuenta.html?tipo=${cuentaAlterna.tipo}`;
    cuentaAlternaNombre.textContent = accountTypes.get(cuentaAlterna.tipo);
    cuentaAlternaIcono.src = iconosCuenta[cuentaAlterna.tipo];
}
function cuentaSaldoActualizado(resultadoMovimiento) {
    cuentaActual = resultadoMovimiento;
    cuentaSaldo.textContent = formatBalance(
        cuentaActual.saldo,
        cuentaActual.moneda,
    );
}
async function mostrarMovimientos() {
    const mostrarUltimosMovimientos = await indexMovimientos([cuentaActual]);
    const ultimosMovimientos = mostrarUltimosMovimientos.slice(0, 3);
    tablaUltimosMovimientos.innerHTML = "";
    ultimosMovimientos.forEach((movimiento) => {
        const copia = filaUltimosMovimientos.content.cloneNode(true);
        copia.querySelector("[data-icono]").src = iconos[movimiento.tipo];
        copia.querySelector("[data-descripcion]").textContent =
            movimiento.descripcion?.trim() ||
            descripcionPorDefecto[movimiento.tipo];
        copia.querySelector("[data-detalle]").textContent =
            `${new Date(movimiento.fecha).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })} · ${etiquetas[movimiento.tipo]}`;
        const monto = copia.querySelector("[data-monto]");
        const entra =
            movimiento.tipo === "deposito" ||
            movimiento.cuentaDestinoId === cuentaActual.id;
        const signo = entra ? "+" : "−";
        const colorMovimiento = entra
            ? "text-paypal-success"
            : "text-paypal-text";
        monto.textContent = `${signo} ${formatBalance(movimiento.monto, movimiento.moneda)}`;
        monto.classList.add(colorMovimiento);
        tablaUltimosMovimientos.appendChild(copia);
    });
}

if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    mostrarCuenta();
    depositar.addEventListener("click", () => realizarOperacion(depositarSaldo));
    retirar.addEventListener("click", () => realizarOperacion(retirarSaldo));
    transferir.addEventListener("click", () => realizarOperacion((cuenta) =>
        transferirSaldo(cuenta, JSON.parse(session).id)));
    enviar.addEventListener("click", () => realizarOperacion((cuenta) =>
        transferirSaldo(cuenta, JSON.parse(session).id, true)));
    abrirCuentaBoton.addEventListener("click", async () => {
        if (!tipoPendiente) return;
        const cuentaNueva = await abrirCuenta(
            JSON.parse(session).id,
            tipoPendiente,
        );
        if (!cuentaNueva) return;
        window.location.reload();
    });
}

async function realizarOperacion(operacion) {
    if (!cuentaActual || estaCuentaBloqueada() || operacionEnCurso) return;
    operacionEnCurso = true;
    aplicarEstadoCuenta();
    try {
        const resultado = await operacion(cuentaActual);
        if (resultado) cuentaSaldoActualizado(resultado);
    } catch (error) {
        await showValidationError(error.message);
    } finally {
        // También refresca si cambió el saldo o el bloqueo durante una confirmación.
        const cuentas = await indexCuentas("id", cuentaActual.id);
        const actual = cuentas?.find((cuenta) => String(cuenta.id) === String(cuentaActual.id));
        if (actual) cuentaSaldoActualizado(actual);
        operacionEnCurso = false;
        aplicarEstadoCuenta();
        mostrarMovimientos();
    }
}

document.getElementById("logout").addEventListener("click", async () => {
    logoutAlert();
});

// CONFIRMACIÓN DE BLOQUEO DE CUENTA
const FRASE_CONFIRMACION = "deseo bloquear mi cuenta";

const btnAccionBloqueo = document.getElementById("bloquear-cuenta");
const textoAccionBloqueo = document.getElementById("texto-bloquear-cuenta");
const iconoCandado = document.getElementById("icono-candado-cuenta");
const botonesOperaciones = document.querySelectorAll("button.operaciones:not(#abrir-cuenta-boton)");

const modal = document.getElementById("modal-bloquear-cuenta");
const form = document.getElementById("form-bloquear-cuenta");
const inputConfirmacion = document.getElementById("input-confirmar-bloqueo");
const btnCancelar = document.getElementById("cancelar-bloqueo-cuenta");
const btnConfirmar = document.getElementById("confirmar-bloqueo-cuenta");

function estaCuentaBloqueada() {
    if (!cuentaActual) return false;
    return cuentaActual?.estado === "bloqueada"
}

async function guardarEstadoBloqueo(bloqueada) {
    if (!cuentaActual) return;
    const estadoActual = await actualizarEstado(cuentaActual.id, bloqueada ? "bloqueada": "activa")
    if(estadoActual === null) return
    cuentaActual.estado = estadoActual.estado

}

function aplicarEstadoCuenta() {
    const bloqueada = estaCuentaBloqueada();

    botonesOperaciones.forEach((boton) => {
        boton.disabled = bloqueada || operacionEnCurso;
        boton.classList.toggle("operacion-bloqueada", bloqueada);
    });
    if (btnAccionBloqueo) btnAccionBloqueo.disabled = operacionEnCurso;

    if (textoAccionBloqueo) {
        textoAccionBloqueo.textContent = bloqueada ? "Desbloquear cuenta" : "Bloquear cuenta";
    }
    if (iconoCandado) {
        iconoCandado.src = bloqueada ? CANDADO_DESBLOQUEAR_SRC : CANDADO_BLOQUEAR_SRC;
        iconoCandado.alt = bloqueada ? "Candado abierto para desbloquear" : "Candado para bloquear";
    }
    btnAccionBloqueo?.classList.toggle("btn-bloquear-cuenta--desbloquear", bloqueada);
}

function resetearModal() {
    inputConfirmacion.value = "";
    btnConfirmar.disabled = true;
}

btnAccionBloqueo?.addEventListener("click", async () => {
    if (!cuentaActual || operacionEnCurso) return;
    if (estaCuentaBloqueada()) {
        await guardarEstadoBloqueo(false);
        aplicarEstadoCuenta();
        return;
    }

    resetearModal();
    modal?.showModal();
    inputConfirmacion?.focus();
});

inputConfirmacion?.addEventListener("input", () => {
    btnConfirmar.disabled = inputConfirmacion.value !== FRASE_CONFIRMACION;
});

btnCancelar?.addEventListener("click", () => {
    modal?.close();
});

modal?.addEventListener("close", resetearModal);

form?.addEventListener("submit", async (event) => {
    if (inputConfirmacion.value !== FRASE_CONFIRMACION) {
        event.preventDefault();
        return;
    }

    await guardarEstadoBloqueo(true);
    aplicarEstadoCuenta();
});
