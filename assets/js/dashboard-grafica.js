import { formatBalance } from "./dashboard-accounts.js";

// Gráfica de ingresos y gastos del dashboard (Chart.js se carga por CDN en dashboard.html).
const UN_DIA = 86400000;
const periodos = {
    dias: { cantidad: 7, tamano: 1 },
    semanas: { cantidad: 4, tamano: 7 },
    mes: { cantidad: 30, tamano: 1 },
};

const lienzo = document.getElementById("chart-ingresos-gastos");
const selectCuenta = document.getElementById("chart-cuenta");
const botonesPeriodo = document.querySelectorAll("[data-periodo]");
const botonesLeyenda = document.querySelectorAll("[data-serie]");
const totalIngresos = document.getElementById("chart-total-ingresos");
const totalGastos = document.getElementById("chart-total-gastos");
const totalNeto = document.getElementById("chart-total-neto");
const vacio = document.getElementById("chart-vacio");
const estado = document.getElementById("chart-estado");
const botonTabla = document.getElementById("chart-ver-tabla");
const contenedorTabla = document.getElementById("chart-tabla-contenedor");
const cuerpoTabla = document.getElementById("chart-tabla-cuerpo");
const plantillaFila = document.getElementById("chart-fila-template");
const sinAnimacion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let grafica;
let cuentasUsuario = [];
let movimientos = [];
let periodoActual = "dias";
let gruposActuales = [];

function colorVariable(nombre) {
    return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
}

function inicioDelDia(fecha) {
    const copia = new Date(fecha);
    copia.setHours(0, 0, 0, 0);
    return copia;
}

function formatoCorto(fecha) {
    // "7 dic" (sin el "de" que agrega es-CO) para que quepa en el eje
    return `${fecha.getDate()} ${fecha.toLocaleDateString("es-CO", { month: "short" }).replace(".", "")}`;
}

// Ingreso o gasto según las cuentas que se están viendo.
// Una transferencia entre dos cuentas propias que se ven a la vez no cuenta.
function clasificar(movimiento, idsCuentas) {
    const sale = idsCuentas.includes(movimiento.cuentaId);
    const entra = idsCuentas.includes(movimiento.cuentaDestinoId);
    if (movimiento.tipo === "deposito") return sale || entra ? "ingreso" : null;
    if (movimiento.tipo === "retiro") return sale ? "gasto" : null;
    if (entra && sale) return null;
    if (entra) return "ingreso";
    if (sale) return "gasto";
    return null;
}

function armarPeriodos() {
    const { cantidad, tamano } = periodos[periodoActual];
    const hoy = inicioDelDia(new Date());
    const inicio = new Date(hoy.getTime() - (cantidad * tamano - 1) * UN_DIA);
    const grupos = [];
    for (let i = 0; i < cantidad; i++) {
        const desde = new Date(inicio.getTime() + i * tamano * UN_DIA);
        const hasta = new Date(desde.getTime() + (tamano - 1) * UN_DIA);
        let etiqueta = formatoCorto(desde);
        let nombreLargo = desde.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
        if (periodoActual === "dias") {
            etiqueta = desde.toLocaleDateString("es-CO", { weekday: "short", day: "numeric" });
        }
        if (tamano > 1) {
            // "7–13 dic" si la semana cae en un mismo mes, "30 nov – 6 dic" si no
            etiqueta = desde.getMonth() === hasta.getMonth()
                ? `${desde.getDate()}–${formatoCorto(hasta)}`
                : `${formatoCorto(desde)} – ${formatoCorto(hasta)}`;
            nombreLargo = `Semana del ${etiqueta}`;
        }
        grupos.push({ etiqueta, nombreLargo, ingresos: 0, gastos: 0 });
    }

    const tipoCuenta = selectCuenta.value;
    const idsCuentas = cuentasUsuario
        .filter((cuenta) => tipoCuenta === "" || cuenta.tipo === tipoCuenta)
        .map((cuenta) => cuenta.id);

    movimientos.forEach((movimiento) => {
        const clase = clasificar(movimiento, idsCuentas);
        if (!clase) return;
        const dia = inicioDelDia(movimiento.fecha);
        const posicion = Math.floor(Math.round((dia - inicio) / UN_DIA) / tamano);
        if (posicion < 0 || posicion >= cantidad) return;
        if (clase === "ingreso") grupos[posicion].ingresos += movimiento.monto;
        else grupos[posicion].gastos += movimiento.monto;
    });
    return grupos;
}

// Cuenta de 0 al valor final con un "ease out" (contador animado)
function animarNumero(elemento, valor, conSigno) {
    const duracion = sinAnimacion ? 0 : 700;
    const comienzo = performance.now();
    function escribir(numero) {
        const signo = conSigno && numero > 0 ? "+ " : conSigno && numero < 0 ? "− " : "";
        elemento.textContent = `${signo}${formatBalance(Math.abs(numero), "COP")}`;
    }
    function paso(ahora) {
        const avance = duracion === 0 ? 1 : Math.min(1, (ahora - comienzo) / duracion);
        const suave = 1 - Math.pow(1 - avance, 3);
        escribir(Math.round(valor * suave));
        if (avance < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
}

function pintarTotales(grupos) {
    let ingresos = 0;
    let gastos = 0;
    grupos.forEach((grupo) => {
        ingresos += grupo.ingresos;
        gastos += grupo.gastos;
    });
    const neto = ingresos - gastos;
    animarNumero(totalIngresos, ingresos, false);
    animarNumero(totalGastos, gastos, false);
    animarNumero(totalNeto, neto, true);
    totalNeto.classList.toggle("chart-neto--positivo", neto > 0);
    totalNeto.classList.toggle("chart-neto--negativo", neto < 0);
    vacio.hidden = ingresos !== 0 || gastos !== 0;
    lienzo.setAttribute(
        "aria-label",
        `Gráfica de barras: ingresos ${formatBalance(ingresos, "COP")} y gastos ${formatBalance(gastos, "COP")} en el periodo. Usa "Ver como tabla" para el detalle.`,
    );
}

function pintarTabla(grupos) {
    cuerpoTabla.innerHTML = "";
    grupos.forEach((grupo) => {
        const fila = plantillaFila.content.cloneNode(true);
        const neto = grupo.ingresos - grupo.gastos;
        fila.querySelector("[data-periodo-nombre]").textContent = grupo.etiqueta;
        fila.querySelector("[data-ingresos]").textContent = formatBalance(grupo.ingresos, "COP");
        fila.querySelector("[data-gastos]").textContent = formatBalance(grupo.gastos, "COP");
        fila.querySelector("[data-neto]").textContent =
            `${neto < 0 ? "− " : ""}${formatBalance(Math.abs(neto), "COP")}`;
        cuerpoTabla.appendChild(fila);
    });
}

const formatoEje = new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 });

function crearGrafica(grupos) {
    const azul = colorVariable("--paypal-blue-primary");
    const dorado = colorVariable("--paypal-gold-dark");
    const textoSuave = colorVariable("--paypal-gray-muted");
    const texto = colorVariable("--paypal-text-dark");
    const bordeSuave = colorVariable("--paypal-gray-border-soft");

    Chart.defaults.font.family = "Inter, Arial, sans-serif";
    Chart.defaults.color = textoSuave;

    const barra = {
        borderRadius: { topLeft: 4, topRight: 4 },
        borderSkipped: "start",
        maxBarThickness: 24,
        categoryPercentage: 0.7,
        barPercentage: 0.9,
    };

    grafica = new Chart(lienzo, {
        type: "bar",
        data: {
            labels: grupos.map((g) => g.etiqueta),
            datasets: [
                {
                    ...barra,
                    label: "Ingresos",
                    data: grupos.map((g) => g.ingresos),
                    backgroundColor: azul,
                    hoverBackgroundColor: colorVariable("--paypal-blue-navy"),
                },
                {
                    ...barra,
                    label: "Gastos",
                    data: grupos.map((g) => g.gastos),
                    backgroundColor: dorado,
                    hoverBackgroundColor: "#b07c00",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: sinAnimacion ? false : { duration: 800, easing: "easeOutQuart" },
            interaction: { mode: "index", intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: colorVariable("--paypal-white"),
                    borderColor: bordeSuave,
                    borderWidth: 1,
                    titleColor: texto,
                    bodyColor: texto,
                    footerColor: texto,
                    padding: 12,
                    cornerRadius: 12,
                    boxPadding: 6,
                    usePointStyle: true,
                    titleFont: { weight: "700" },
                    footerFont: { weight: "700" },
                    callbacks: {
                        title: (items) => gruposActuales[items[0].dataIndex].nombreLargo,
                        label: (item) => `${item.dataset.label}: ${formatBalance(item.raw, "COP")}`,
                        footer: (items) => {
                            const grupo = gruposActuales[items[0].dataIndex];
                            const neto = grupo.ingresos - grupo.gastos;
                            return `Neto: ${neto < 0 ? "− " : "+ "}${formatBalance(Math.abs(neto), "COP")}`;
                        },
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    border: { color: bordeSuave },
                    ticks: { maxRotation: 0, autoSkip: periodoActual === "mes", autoSkipPadding: 12 },
                },
                y: {
                    beginAtZero: true,
                    border: { display: false },
                    grid: { color: bordeSuave },
                    ticks: {
                        maxTicksLimit: 5,
                        callback: (valor) => formatoEje.format(valor),
                    },
                },
            },
        },
    });
}

function actualizar() {
    const grupos = armarPeriodos();
    gruposActuales = grupos;
    pintarTotales(grupos);
    pintarTabla(grupos);
    if (!grafica) {
        crearGrafica(grupos);
        return;
    }
    grafica.options.scales.x.ticks.autoSkip = periodoActual === "mes";
    grafica.data.labels = grupos.map((g) => g.etiqueta);
    grafica.data.datasets[0].data = grupos.map((g) => g.ingresos);
    grafica.data.datasets[1].data = grupos.map((g) => g.gastos);
    grafica.update();
}

// Chart.js guarda los colores como texto, así que al cambiar de tema
// se vuelve a crear la gráfica para que lea las variables nuevas.
function redibujarConTema() {
    if (!grafica) return;
    grafica.destroy();
    crearGrafica(gruposActuales);
    // Respeta las series que el usuario ocultó con la leyenda
    botonesLeyenda.forEach((boton) => {
        const visible = boton.getAttribute("aria-pressed") !== "false";
        grafica.setDatasetVisibility(Number(boton.dataset.serie), visible);
    });
    grafica.update("none");
}

document.addEventListener("tema-cambiado", redibujarConTema);

export function iniciarGrafica(cuentas, listaMovimientos) {
    if (typeof Chart === "undefined") {
        estado.textContent = "No se pudo cargar la gráfica.";
        return;
    }
    cuentasUsuario = cuentas;
    movimientos = listaMovimientos;
    estado.textContent = "";

    // Solo se dejan en el filtro las cuentas que el usuario tiene
    [...selectCuenta.options].forEach((opcion) => {
        if (opcion.value === "") return;
        if (!cuentas.some((cuenta) => cuenta.tipo === opcion.value)) opcion.remove();
    });

    actualizar();

    selectCuenta.addEventListener("change", actualizar);
    botonesPeriodo.forEach((boton) => {
        boton.addEventListener("click", () => {
            periodoActual = boton.dataset.periodo;
            botonesPeriodo.forEach((otro) => {
                otro.setAttribute("aria-pressed", String(otro === boton));
            });
            actualizar();
        });
    });
    botonesLeyenda.forEach((boton) => {
        boton.addEventListener("click", () => {
            const serie = Number(boton.dataset.serie);
            const visible = !grafica.isDatasetVisible(serie);
            grafica.setDatasetVisibility(serie, visible);
            boton.setAttribute("aria-pressed", String(visible));
            grafica.update();
        });
    });
    botonTabla.addEventListener("click", () => {
        contenedorTabla.hidden = !contenedorTabla.hidden;
        botonTabla.setAttribute("aria-expanded", String(!contenedorTabla.hidden));
        botonTabla.textContent = contenedorTabla.hidden ? "Ver como tabla" : "Ocultar tabla";
    });
}
