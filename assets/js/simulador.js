import { SESSION_KEY } from "./config.js";
import { formatBalance, iniciarMenuNavbar } from "./dashboard-accounts.js";
import { logoutAlert } from "./Alerts.js";

// Simulador de crédito (solo cálculo). Cuota fija, sistema francés.
// Tasas de referencia por tipo de crédito; el usuario las puede ajustar.
const tiposCredito = {
    libre: {
        monto: { min: 1000000, max: 100000000, paso: 500000, inicial: 10000000 },
        plazo: { min: 6, max: 60, paso: 1, inicial: 36 },
        tasa: 24,
        comparar: [12, 24, 36, 48],
    },
    vehiculo: {
        monto: { min: 10000000, max: 250000000, paso: 1000000, inicial: 60000000 },
        plazo: { min: 12, max: 84, paso: 1, inicial: 60 },
        tasa: 17,
        comparar: [36, 48, 60, 72],
    },
    vivienda: {
        monto: { min: 50000000, max: 800000000, paso: 5000000, inicial: 200000000 },
        plazo: { min: 60, max: 240, paso: 12, inicial: 180 },
        tasa: 12.5,
        comparar: [120, 180, 216, 240],
    },
};
const limitesTasa = { min: 5, max: 35, paso: 0.1 };
const sinAnimacion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const session = sessionStorage.getItem(SESSION_KEY);
const form = document.getElementById("simulador-form");
const campos = {
    monto: { texto: document.getElementById("monto-texto"), rango: document.getElementById("monto-rango") },
    plazo: { texto: document.getElementById("plazo-texto"), rango: document.getElementById("plazo-rango") },
    tasa: { texto: document.getElementById("tasa-texto"), rango: document.getElementById("tasa-rango") },
};
const cuota = document.getElementById("resultado-cuota");
const resumen = document.getElementById("resultado-resumen");
const total = document.getElementById("resultado-total");
const intereses = document.getElementById("resultado-intereses");
const tasaMensual = document.getElementById("resultado-mensual");
const listaComparar = document.getElementById("comparar-lista");
const plantillaComparar = document.getElementById("comparar-plantilla");

let tipoActual = "libre";
let cuotaMostrada = 0;

// ================= CÁLCULO =================
function tasaMensualDesdeAnual(tasaAnual) {
    return Math.pow(1 + tasaAnual / 100, 1 / 12) - 1;
}

function calcular(monto, plazo, tasaAnual) {
    const i = tasaMensualDesdeAnual(tasaAnual);
    const valorCuota = i === 0 ? monto / plazo : (monto * i) / (1 - Math.pow(1 + i, -plazo));
    const totalPagar = valorCuota * plazo;
    return {
        cuota: Math.round(valorCuota),
        total: Math.round(totalPagar),
        intereses: Math.round(totalPagar - monto),
        tasaMensual: i * 100,
    };
}

// ================= FORMATO =================
const formatoEntero = new Intl.NumberFormat("es-CO");
const formatoTasa = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

function cop(valor) {
    return formatBalance(valor, "COP");
}

function leerNumero(nombre, texto) {
    // Tasa: acepta "12,5" o "12.5". Monto y plazo: solo dígitos ("10.000.000")
    if (nombre === "tasa") return Number(texto.replace(",", ".").replace(/[^\d.]/g, ""));
    return Number(texto.replace(/\D/g, ""));
}

function escribirTexto(nombre, valor) {
    const input = campos[nombre].texto;
    if (nombre === "tasa") input.value = formatoTasa.format(valor);
    else input.value = formatoEntero.format(valor);
}

// Pinta la parte recorrida del slider
function pintarRelleno(rango) {
    const porcentaje = ((rango.value - rango.min) / (rango.max - rango.min)) * 100;
    rango.setAttribute("style", `--relleno: ${porcentaje}%`);
}

function valor(nombre) {
    return Number(campos[nombre].rango.value);
}

// ================= ANIMACIONES =================
function animarCuota(destino) {
    const inicio = cuotaMostrada;
    const duracion = sinAnimacion ? 0 : 450;
    const comienzo = performance.now();
    function paso(ahora) {
        const avance = duracion === 0 ? 1 : Math.min(1, (ahora - comienzo) / duracion);
        const suave = 1 - Math.pow(1 - avance, 3);
        cuotaMostrada = Math.round(inicio + (destino - inicio) * suave);
        cuota.textContent = cop(cuotaMostrada);
        if (avance < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
    // Reinicia el "pulso": quitar la clase, forzar un cuadro y volver a ponerla
    cuota.classList.remove("simulador-cuota--pulso");
    requestAnimationFrame(() => cuota.classList.add("simulador-cuota--pulso"));
}

// ================= PINTAR =================
function pintarResultado() {
    const monto = valor("monto");
    const plazo = valor("plazo");
    const tasa = valor("tasa");
    const resultado = calcular(monto, plazo, tasa);
    animarCuota(resultado.cuota);
    resumen.textContent = `${plazo} cuotas de un crédito por ${cop(monto)}`;
    total.textContent = cop(resultado.total);
    intereses.textContent = cop(resultado.intereses);
    tasaMensual.textContent = `${formatoTasa.format(resultado.tasaMensual)} % M.V.`;
    pintarComparacion();
}

function pintarComparacion() {
    const monto = valor("monto");
    const tasa = valor("tasa");
    const plazoActual = valor("plazo");
    listaComparar.innerHTML = "";
    tiposCredito[tipoActual].comparar.forEach((plazo) => {
        const resultado = calcular(monto, plazo, tasa);
        const porcentajeIntereses = Math.round((resultado.intereses / resultado.total) * 100);
        const copia = plantillaComparar.content.cloneNode(true);
        const boton = copia.querySelector("button");
        boton.setAttribute("aria-pressed", String(plazo === plazoActual));
        copia.querySelector("[data-plazo]").textContent = plazo >= 24 && plazo % 12 === 0
            ? `${plazo} meses · ${plazo / 12} años`
            : `${plazo} meses`;
        copia.querySelector("[data-cuota]").textContent = cop(resultado.cuota);
        copia.querySelector("[data-total]").textContent = `Total: ${cop(resultado.total)}`;
        copia.querySelector("[data-barra]").setAttribute("style", `--intereses: ${porcentajeIntereses}%`);
        copia.querySelector("[data-intereses]").textContent = `${porcentajeIntereses} % del total son intereses`;
        boton.addEventListener("click", () => {
            ponerValor("plazo", plazo);
            pintarResultado();
        });
        listaComparar.appendChild(copia);
    });
}

// ================= CAMPOS =================
function configurarRango(nombre, limites) {
    const rango = campos[nombre].rango;
    rango.min = limites.min;
    rango.max = limites.max;
    rango.step = limites.paso;
    const contenedor = document.querySelector(`[data-campo="${nombre}"]`);
    const formatoLimite = nombre === "monto"
        ? (n) => cop(n)
        : nombre === "plazo" ? (n) => `${n} meses` : (n) => `${n} %`;
    contenedor.querySelector("[data-min]").textContent = formatoLimite(limites.min);
    contenedor.querySelector("[data-max]").textContent = formatoLimite(limites.max);
}

function ponerValor(nombre, numero) {
    const rango = campos[nombre].rango;
    const ajustado = Math.min(Number(rango.max), Math.max(Number(rango.min), numero));
    rango.value = ajustado;
    pintarRelleno(rango);
    escribirTexto(nombre, Number(rango.value));
}

function aplicarTipo(tipo) {
    tipoActual = tipo;
    const datos = tiposCredito[tipo];
    configurarRango("monto", datos.monto);
    configurarRango("plazo", datos.plazo);
    configurarRango("tasa", limitesTasa);
    ponerValor("monto", datos.monto.inicial);
    ponerValor("plazo", datos.plazo.inicial);
    ponerValor("tasa", datos.tasa);
    pintarResultado();
}

function conectarCampo(nombre) {
    const { texto, rango } = campos[nombre];
    // Slider: recalcula en vivo
    rango.addEventListener("input", () => {
        pintarRelleno(rango);
        escribirTexto(nombre, Number(rango.value));
        pintarResultado();
    });
    // Texto: formatea mientras escribe y aplica al salir o con Enter
    function aplicarTexto() {
        const numero = leerNumero(nombre, texto.value);
        ponerValor(nombre, Number.isFinite(numero) && numero > 0 ? numero : Number(rango.value));
        pintarResultado();
    }
    texto.addEventListener("input", () => {
        if (nombre === "tasa") return;
        const numero = leerNumero(nombre, texto.value);
        texto.value = numero ? formatoEntero.format(numero) : "";
    });
    texto.addEventListener("change", aplicarTexto);
    texto.addEventListener("keydown", (event) => {
        if (event.key === "Enter") aplicarTexto();
    });
}

// ================= INICIO =================
if (!session) {
    window.location.replace("./login.html");
} else {
    iniciarMenuNavbar();
    document.getElementById("logout").addEventListener("click", async () => {
        logoutAlert();
    });

    conectarCampo("monto");
    conectarCampo("plazo");
    conectarCampo("tasa");
    form.addEventListener("change", (event) => {
        if (event.target.name === "tipo") aplicarTipo(event.target.value);
    });
    // El formulario nunca se envía: todo se calcula en vivo
    form.addEventListener("submit", (event) => {
        event.preventDefault();
    });

    aplicarTipo(tipoActual);
}
