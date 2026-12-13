import { SESSION_KEY } from "./config.js";
import {
    indexCuentas,
    indexBolsillos,
    crearBolsillo,
    actualizarBolsillo,
    borrarBolsillo,
    actualizarSaldo,
} from "./api.js";
import {
    formatBalance,
    accountTypes,
    iniciarMenuNavbar,
} from "./dashboard-accounts.js";
import { logoutAlert, showValidationError, successMovement } from "./Alerts.js";
import { formatearMonto } from "./operaciones.js";

const session = sessionStorage.getItem(SESSION_KEY);
let cuentasUsuario = [];
let bolsillos = [];
let pestanaActual = "bolsillo";
let bolsilloSeleccionado;
let modoFormulario = "crear";
let modoMonto = "abonar";

const textos = {
    bolsillo: {
        singular: "Bolsillo",
        nuevo: "Nuevo bolsillo",
        ayuda: "Aparta dinero para algo",
    },
    meta: {
        singular: "Meta",
        nuevo: "Nueva meta",
        ayuda: "Ahorra para un objetivo",
    },
};

// Resumen y pestañas
const total = document.getElementById("cartera-total");
const conteo = document.getElementById("cartera-conteo");
const botonCrear = document.getElementById("cartera-crear");
const pestanas = document.querySelectorAll("[data-pestana]");
const contadores = document.querySelectorAll("[data-contador]");
const navbarCuentas = document.querySelectorAll("[data-nav-cuenta]");

// Plantillas
const plantillaBolsillo = document.getElementById("plantilla-bolsillo");
const plantillaMeta = document.getElementById("plantilla-meta");
const plantillaNuevo = document.getElementById("plantilla-nuevo");
const plantillaConfeti = document.getElementById("plantilla-confeti");

// Modal crear / editar
const modalBolsillo = document.getElementById("modal-bolsillo");
const formBolsillo = document.getElementById("form-bolsillo");
const tituloBolsillo = document.getElementById("modal-bolsillo-titulo");
const campoTipo = document.getElementById("campo-tipo");
const campoCuenta = document.getElementById("campo-cuenta");
const camposMeta = document.getElementById("campos-meta");
const inputNombre = document.getElementById("bolsillo-nombre");
const selectCuenta = document.getElementById("bolsillo-cuenta");
const inputMetaMonto = document.getElementById("meta-monto");
const inputMetaFecha = document.getElementById("meta-fecha");
const errorBolsillo = document.getElementById("error-bolsillo");
const botonGuardar = document.getElementById("guardar-bolsillo");
const vistaPrevia = document.getElementById("vista-previa");

// Modal abonar / retirar
const modalMonto = document.getElementById("modal-monto");
const formMonto = document.getElementById("form-monto");
const tituloMonto = document.getElementById("modal-monto-titulo");
const montoDisponible = document.getElementById("monto-disponible");
const inputMonto = document.getElementById("monto-valor");
const errorMonto = document.getElementById("error-monto");
const botonConfirmarMonto = document.getElementById("confirmar-monto");

// Modal eliminar
const modalEliminar = document.getElementById("modal-eliminar");
const formEliminar = document.getElementById("form-eliminar");
const tituloEliminar = document.getElementById("modal-eliminar-titulo");
const detalleEliminar = document.getElementById("eliminar-detalle");

// ================= UTILIDADES =================
function leerMonto(texto) {
    const soloNumeros = texto.replace(/\D/g, "");
    if (soloNumeros === "") return 0;
    return Number(soloNumeros);
}

function porcentajeMeta(bolsillo) {
    if (bolsillo.tipo !== "meta" || !bolsillo.montoMeta) return 0;
    return Math.min(100, Math.round((bolsillo.saldo / bolsillo.montoMeta) * 100));
}

function buscarCuenta(cuentaId) {
    return cuentasUsuario.find((cuenta) => cuenta.id === cuentaId);
}

function nombreCuenta(cuentaId) {
    const cuenta = buscarCuenta(cuentaId);
    if (!cuenta) return "Cuenta no disponible";
    return accountTypes.get(cuenta.tipo);
}

function textoFechaMeta(bolsillo) {
    const fechaLimite = new Date(`${bolsillo.fechaLimite}T23:59:59`);
    const fechaTexto = fechaLimite.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
    const dias = Math.ceil((fechaLimite - new Date()) / 86400000);
    if (porcentajeMeta(bolsillo) >= 100) return `Lograda · ${fechaTexto}`;
    if (dias < 0) return `Fecha vencida · ${fechaTexto}`;
    if (dias === 0) return `Vence hoy · ${fechaTexto}`;
    if (dias === 1) return `Falta 1 día · ${fechaTexto}`;
    return `Faltan ${dias} días · ${fechaTexto}`;
}

function cerrarMenus() {
    document.querySelectorAll(".bolsillo-menu[open]").forEach((menu) => {
        menu.removeAttribute("open");
    });
}

function celebrar() {
    const copia = plantillaConfeti.content.cloneNode(true);
    const confeti = copia.querySelector(".confeti");
    document.body.appendChild(copia);
    setTimeout(() => confeti.remove(), 3800);
}

// ================= PINTAR =================
function pintarResumen() {
    let totalApartado = 0;
    bolsillos.forEach((bolsillo) => {
        totalApartado += bolsillo.saldo;
    });
    const cantidadBolsillos = bolsillos.filter((b) => b.tipo === "bolsillo").length;
    const cantidadMetas = bolsillos.filter((b) => b.tipo === "meta").length;
    total.textContent = formatBalance(totalApartado, "COP");
    conteo.textContent = `${cantidadBolsillos} ${cantidadBolsillos === 1 ? "bolsillo" : "bolsillos"} · ${cantidadMetas} ${cantidadMetas === 1 ? "meta" : "metas"}`;
    contadores.forEach((contador) => {
        contador.textContent =
            contador.dataset.contador === "bolsillo" ? cantidadBolsillos : cantidadMetas;
    });
}

function conectarAcciones(copia, bolsillo) {
    copia.querySelector("[data-abonar]").addEventListener("click", () => {
        abrirModalMonto(bolsillo, "abonar");
    });
    copia.querySelector("[data-retirar]").addEventListener("click", () => {
        abrirModalMonto(bolsillo, "retirar");
    });
    copia.querySelector("[data-editar]").addEventListener("click", () => {
        cerrarMenus();
        abrirModalBolsillo("editar", bolsillo);
    });
    copia.querySelector("[data-eliminar]").addEventListener("click", () => {
        cerrarMenus();
        abrirModalEliminar(bolsillo);
    });
}

function tarjetaBolsillo(bolsillo) {
    const copia = plantillaBolsillo.content.cloneNode(true);
    copia.querySelector("li").setAttribute("data-color", bolsillo.color);
    copia.querySelector("[data-nombre]").textContent = bolsillo.nombre;
    copia.querySelector("[data-cuenta]").textContent = nombreCuenta(bolsillo.cuentaId);
    copia.querySelector("[data-saldo]").textContent = formatBalance(bolsillo.saldo, bolsillo.moneda);
    conectarAcciones(copia, bolsillo);
    return copia;
}

function tarjetaMeta(bolsillo) {
    const copia = plantillaMeta.content.cloneNode(true);
    const porcentaje = porcentajeMeta(bolsillo);
    const tarjeta = copia.querySelector("li");
    tarjeta.setAttribute("data-color", bolsillo.color);
    tarjeta.classList.toggle("meta-tarjeta--cumplida", porcentaje >= 100);
    copia.querySelector("[data-nombre]").textContent = bolsillo.nombre;
    copia.querySelector("[data-progreso]").setAttribute("stroke-dasharray", `${porcentaje} 100`);
    copia.querySelector("[data-porcentaje]").textContent = `${porcentaje}%`;
    copia.querySelector("[data-saldo]").textContent = formatBalance(bolsillo.saldo, bolsillo.moneda);
    copia.querySelector("[data-objetivo]").textContent = `de ${formatBalance(bolsillo.montoMeta, bolsillo.moneda)}`;
    copia.querySelector("[data-fecha]").textContent = textoFechaMeta(bolsillo);
    copia.querySelector("[data-cumplida]").hidden = porcentaje < 100;
    copia.querySelector("[data-cuenta]").textContent = `Desde tu ${nombreCuenta(bolsillo.cuentaId).toLowerCase()}`;
    conectarAcciones(copia, bolsillo);
    return copia;
}

function tarjetaNuevo(tipo) {
    const copia = plantillaNuevo.content.cloneNode(true);
    copia.querySelector("[data-nuevo-texto]").textContent = textos[tipo].nuevo;
    copia.querySelector("[data-nuevo-ayuda]").textContent = textos[tipo].ayuda;
    copia.querySelector("[data-nuevo]").addEventListener("click", () => {
        abrirModalBolsillo("crear", undefined, tipo);
    });
    return copia;
}

function pintarLista(tipo) {
    const lista = document.getElementById(`lista-${tipo}`);
    lista.innerHTML = "";
    bolsillos
        .filter((bolsillo) => bolsillo.tipo === tipo)
        .forEach((bolsillo) => {
            const tarjeta = tipo === "meta" ? tarjetaMeta(bolsillo) : tarjetaBolsillo(bolsillo);
            lista.appendChild(tarjeta);
        });
    lista.appendChild(tarjetaNuevo(tipo));
}

function pintarTodo() {
    pintarResumen();
    pintarLista("bolsillo");
    pintarLista("meta");
}

function cambiarPestana(tipo) {
    pestanaActual = tipo;
    pestanas.forEach((pestana) => {
        const activa = pestana.dataset.pestana === tipo;
        pestana.setAttribute("aria-selected", String(activa));
        document.getElementById(`panel-${pestana.dataset.pestana}`).hidden = !activa;
    });
}

// ================= MODAL CREAR / EDITAR =================
function tipoElegido() {
    return formBolsillo.querySelector('input[name="tipo"]:checked').value;
}

function colorElegido() {
    return formBolsillo.querySelector('input[name="color"]:checked').value;
}

function actualizarVistaPrevia() {
    const tipo = modoFormulario === "editar" ? bolsilloSeleccionado.tipo : tipoElegido();
    camposMeta.hidden = modoFormulario === "editar" || tipo !== "meta";
    vistaPrevia.setAttribute("data-color", colorElegido());
    vistaPrevia.querySelector("[data-vista-tipo]").textContent = textos[tipo].singular;
    vistaPrevia.querySelector("[data-vista-nombre]").textContent =
        inputNombre.value.trim() || textos[tipo].nuevo;
    let detalle = formatBalance(0, "COP");
    if (modoFormulario === "editar") {
        detalle = formatBalance(bolsilloSeleccionado.saldo, bolsilloSeleccionado.moneda);
    } else if (tipo === "meta") {
        detalle = `Meta: ${formatBalance(leerMonto(inputMetaMonto.value), "COP")}`;
    }
    vistaPrevia.querySelector("[data-vista-detalle]").textContent = detalle;
}

function mostrarError(elemento, mensaje) {
    elemento.textContent = mensaje;
    elemento.hidden = false;
}

function marcarRadio(nombre, valor) {
    const radio = formBolsillo.querySelector(`input[name="${nombre}"][value="${valor}"]`);
    if (radio) radio.checked = true;
}

function abrirModalBolsillo(modo, bolsillo, tipo = pestanaActual) {
    if (cuentasUsuario.length === 0) {
        showValidationError("Necesitas una cuenta para crear bolsillos o metas.");
        return;
    }
    modoFormulario = modo;
    bolsilloSeleccionado = bolsillo;
    errorBolsillo.hidden = true;
    campoTipo.hidden = modo === "editar";
    campoCuenta.hidden = modo === "editar";
    if (modo === "editar") {
        tituloBolsillo.textContent = `Editar ${textos[bolsillo.tipo].singular.toLowerCase()}`;
        botonGuardar.textContent = "Guardar cambios";
        inputNombre.value = bolsillo.nombre;
        marcarRadio("color", bolsillo.color);
    } else {
        tituloBolsillo.textContent = "Crear";
        botonGuardar.textContent = "Crear";
        inputNombre.value = "";
        inputMetaMonto.value = "";
        inputMetaFecha.value = "";
        marcarRadio("tipo", tipo);
        marcarRadio("color", "azul");
        const cuentaDisponible = cuentasUsuario.find((cuenta) => cuenta.estado !== "bloqueada");
        if (cuentaDisponible) selectCuenta.value = cuentaDisponible.tipo;
    }
    inputMetaFecha.setAttribute("min", new Date().toISOString().slice(0, 10));
    actualizarVistaPrevia();
    modalBolsillo.showModal();
    inputNombre.focus();
}

function prepararSelectCuentas() {
    const opciones = [...selectCuenta.options];
    opciones.forEach((opcion) => {
        const cuenta = cuentasUsuario.find((c) => c.tipo === opcion.value);
        if (!cuenta) {
            opcion.remove();
            return;
        }
        const bloqueada = cuenta.estado === "bloqueada";
        opcion.disabled = bloqueada;
        opcion.textContent = bloqueada
            ? `${accountTypes.get(cuenta.tipo)} (bloqueada)`
            : `${accountTypes.get(cuenta.tipo)} · ${formatBalance(cuenta.saldo, cuenta.moneda)}`;
    });
}

async function guardarBolsillo(event) {
    event.preventDefault();
    const nombre = inputNombre.value.trim();
    if (nombre === "") return mostrarError(errorBolsillo, "Ponle un nombre.");

    if (modoFormulario === "editar") {
        const cambios = { nombre: nombre, color: colorElegido() };
        modalBolsillo.close();
        const actualizado = await actualizarBolsillo(bolsilloSeleccionado.id, cambios);
        if (actualizado === null) return showValidationError("No se pudieron guardar los cambios.");
        bolsillos = bolsillos.map((b) => (b.id === actualizado.id ? actualizado : b));
        pintarTodo();
        return;
    }

    const tipo = tipoElegido();
    const cuenta = cuentasUsuario.find((c) => c.tipo === selectCuenta.value);
    if (!cuenta) return mostrarError(errorBolsillo, "Elige una cuenta.");
    if (cuenta.estado === "bloqueada")
        return mostrarError(errorBolsillo, "Esa cuenta está bloqueada. Elige otra.");

    const nuevo = {
        id: crypto.randomUUID(),
        usuarioId: JSON.parse(session).id,
        cuentaId: cuenta.id,
        tipo: tipo,
        nombre: nombre,
        color: colorElegido(),
        saldo: 0,
        moneda: cuenta.moneda,
        fechaCreacion: new Date().toISOString(),
    };
    if (tipo === "meta") {
        const montoMeta = leerMonto(inputMetaMonto.value);
        if (montoMeta <= 0) return mostrarError(errorBolsillo, "Indica cuánto quieres ahorrar.");
        if (inputMetaFecha.value === "") return mostrarError(errorBolsillo, "Elige una fecha para tu meta.");
        if (inputMetaFecha.value < new Date().toISOString().slice(0, 10))
            return mostrarError(errorBolsillo, "La fecha no puede estar en el pasado.");
        nuevo.montoMeta = montoMeta;
        nuevo.fechaLimite = inputMetaFecha.value;
    }

    modalBolsillo.close();
    const creado = await crearBolsillo(nuevo);
    if (creado === null) return showValidationError("No se pudo crear. Intenta de nuevo.");
    bolsillos.push(creado);
    pintarTodo();
    cambiarPestana(tipo);
}

// ================= MODAL ABONAR / RETIRAR =================
function abrirModalMonto(bolsillo, modo) {
    const cuenta = buscarCuenta(bolsillo.cuentaId);
    if (!cuenta) return showValidationError("La cuenta asociada ya no existe.");
    if (cuenta.estado === "bloqueada")
        return showValidationError(`Tu ${accountTypes.get(cuenta.tipo).toLowerCase()} está bloqueada. Desbloquéala para mover dinero.`);
    bolsilloSeleccionado = bolsillo;
    modoMonto = modo;
    errorMonto.hidden = true;
    inputMonto.value = "";
    if (modo === "abonar") {
        tituloMonto.textContent = `Abonar a ${bolsillo.nombre}`;
        montoDisponible.textContent = `Disponible en tu ${accountTypes.get(cuenta.tipo).toLowerCase()}: ${formatBalance(cuenta.saldo, cuenta.moneda)}`;
        botonConfirmarMonto.textContent = "Abonar";
    } else {
        tituloMonto.textContent = `Retirar de ${bolsillo.nombre}`;
        montoDisponible.textContent = `Disponible en ${bolsillo.nombre}: ${formatBalance(bolsillo.saldo, bolsillo.moneda)}. Volverá a tu ${accountTypes.get(cuenta.tipo).toLowerCase()}.`;
        botonConfirmarMonto.textContent = "Retirar";
    }
    modalMonto.showModal();
    inputMonto.focus();
}

async function moverDinero(bolsillo, cuenta, monto, modo) {
    const nuevoSaldoCuenta = modo === "abonar" ? cuenta.saldo - monto : cuenta.saldo + monto;
    const nuevoSaldoBolsillo = modo === "abonar" ? bolsillo.saldo + monto : bolsillo.saldo - monto;
    const cuentaActualizada = await actualizarSaldo(cuenta.id, nuevoSaldoCuenta);
    if (cuentaActualizada === null) return null;
    const bolsilloActualizado = await actualizarBolsillo(bolsillo.id, { saldo: nuevoSaldoBolsillo });
    if (bolsilloActualizado === null) {
        // Si falla el bolsillo, devolvemos la cuenta a como estaba
        await actualizarSaldo(cuenta.id, cuenta.saldo);
        return null;
    }
    cuentasUsuario = cuentasUsuario.map((c) => (c.id === cuentaActualizada.id ? cuentaActualizada : c));
    bolsillos = bolsillos.map((b) => (b.id === bolsilloActualizado.id ? bolsilloActualizado : b));
    return bolsilloActualizado;
}

async function confirmarMonto(event) {
    event.preventDefault();
    const monto = leerMonto(inputMonto.value);
    const cuenta = buscarCuenta(bolsilloSeleccionado.cuentaId);
    if (monto <= 0) return mostrarError(errorMonto, "Ingresa un monto mayor a cero.");
    if (modoMonto === "abonar" && monto > cuenta.saldo)
        return mostrarError(errorMonto, "No tienes saldo suficiente en la cuenta.");
    if (modoMonto === "retirar" && monto > bolsilloSeleccionado.saldo)
        return mostrarError(errorMonto, `${bolsilloSeleccionado.nombre} no tiene ese saldo.`);

    modalMonto.close();
    const porcentajeAntes = porcentajeMeta(bolsilloSeleccionado);
    const actualizado = await moverDinero(bolsilloSeleccionado, cuenta, monto, modoMonto);
    if (actualizado === null) return showValidationError("No se pudo completar el movimiento.");
    pintarTodo();
    prepararSelectCuentas();
    if (porcentajeAntes < 100 && porcentajeMeta(actualizado) >= 100) {
        celebrar();
        return;
    }
    successMovement();
}

// ================= MODAL ELIMINAR =================
function abrirModalEliminar(bolsillo) {
    bolsilloSeleccionado = bolsillo;
    tituloEliminar.textContent = `¿Eliminar ${bolsillo.nombre}?`;
    detalleEliminar.textContent =
        bolsillo.saldo > 0
            ? `Los ${formatBalance(bolsillo.saldo, bolsillo.moneda)} que tiene volverán a tu ${nombreCuenta(bolsillo.cuentaId).toLowerCase()}. Esta acción no se puede deshacer.`
            : "Esta acción no se puede deshacer.";
    modalEliminar.showModal();
}

async function confirmarEliminar(event) {
    event.preventDefault();
    modalEliminar.close();
    const bolsillo = bolsilloSeleccionado;
    const cuenta = buscarCuenta(bolsillo.cuentaId);
    if (bolsillo.saldo > 0) {
        if (!cuenta) return showValidationError("La cuenta asociada ya no existe.");
        if (cuenta.estado === "bloqueada")
            return showValidationError("La cuenta está bloqueada. Desbloquéala para recibir el dinero.");
        const devuelto = await moverDinero(bolsillo, cuenta, bolsillo.saldo, "retirar");
        if (devuelto === null) return showValidationError("No se pudo devolver el dinero a la cuenta.");
    }
    const borrado = await borrarBolsillo(bolsillo.id);
    if (!borrado) return showValidationError("No se pudo eliminar. Intenta de nuevo.");
    bolsillos = bolsillos.filter((b) => b.id !== bolsillo.id);
    pintarTodo();
    prepararSelectCuentas();
}

// ================= INICIO =================
async function cargarCartera() {
    const user = JSON.parse(session);
    const cuentas = await indexCuentas("usuarioId", user.id);
    const datos = await indexBolsillos("usuarioId", user.id);
    if (cuentas === null || datos === null) {
        total.textContent = "No disponible";
        showValidationError("No se pudo cargar tu cartera. Intenta más tarde.");
        return;
    }
    cuentasUsuario = cuentas;
    bolsillos = datos;
    navbarCuentas.forEach((enlace) => {
        const tieneCuenta = cuentas.some((cuenta) => cuenta.tipo === enlace.dataset.navCuenta);
        if (!tieneCuenta) {
            enlace.removeAttribute("href");
            enlace.setAttribute("aria-disabled", "true");
        }
    });
    prepararSelectCuentas();
    pintarTodo();
}

if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    document.getElementById("logout").addEventListener("click", async () => {
        logoutAlert();
    });
    cargarCartera();

    pestanas.forEach((pestana) => {
        pestana.addEventListener("click", () => cambiarPestana(pestana.dataset.pestana));
    });
    botonCrear.addEventListener("click", () => abrirModalBolsillo("crear"));

    formBolsillo.addEventListener("input", actualizarVistaPrevia);
    formBolsillo.addEventListener("change", actualizarVistaPrevia);
    formBolsillo.addEventListener("submit", guardarBolsillo);
    inputMetaMonto.addEventListener("input", () => formatearMonto(inputMetaMonto));
    inputMonto.addEventListener("input", () => formatearMonto(inputMonto));
    formMonto.addEventListener("submit", confirmarMonto);
    formEliminar.addEventListener("submit", confirmarEliminar);

    document.querySelectorAll("[data-cerrar]").forEach((boton) => {
        boton.addEventListener("click", () => {
            document.getElementById(boton.dataset.cerrar).close();
        });
    });
}
