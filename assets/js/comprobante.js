import { accountTypes, formatBalance } from "./dashboard-accounts.js";
import { direccionMovimiento } from "./movimientos.js";

// Comprobante de depósitos, retiros y transferencias.
// La página solo necesita <dialog id="modal-comprobante"></dialog> y los CDN de jsPDF y SheetJS.
// El esqueleto no lleva datos del usuario: los datos se escriben siempre con textContent.
const esqueleto = `
    <div class="comprobante">
        <div class="comprobante-cabecera">
            <span class="comprobante-icono" data-c-icono aria-hidden="true">
                <svg viewBox="0 0 52 52" class="comprobante-check">
                    <circle cx="26" cy="26" r="24"></circle>
                    <path d="M15 27l7 7 15-15"></path>
                </svg>
            </span>
            <h2 id="comprobante-titulo" class="comprobante-titulo" data-c-titulo></h2>
            <p class="comprobante-monto" data-c-monto></p>
            <p class="comprobante-estado" data-c-estado></p>
        </div>
        <div class="comprobante-corte" aria-hidden="true"></div>
        <dl class="comprobante-detalles">
            <div><dt>Tipo</dt><dd data-c-tipo></dd></div>
            <div><dt data-c-cuenta-titulo>Cuenta</dt><dd data-c-cuenta></dd></div>
            <div data-c-fila-destino hidden><dt>Cuenta destino</dt><dd data-c-destino></dd></div>
            <div><dt>Fecha</dt><dd data-c-fecha></dd></div>
            <div><dt>Hora</dt><dd data-c-hora></dd></div>
            <div data-c-fila-descripcion hidden><dt>Descripción</dt><dd data-c-descripcion></dd></div>
            <div><dt>Referencia</dt><dd class="comprobante-referencia" data-c-referencia></dd></div>
        </dl>
        <div class="comprobante-acciones">
            <div class="comprobante-exportar" role="group" aria-label="Exportar comprobante">
                <button type="button" data-c-exportar="pdf">PDF</button>
                <button type="button" data-c-exportar="csv">CSV</button>
                <button type="button" data-c-exportar="xlsx">Excel</button>
            </div>
            <button type="button" class="comprobante-listo" data-c-cerrar>Listo</button>
        </div>
    </div>`;

const etiquetas = {
    deposito: "Depósito",
    retiro: "Retiro",
    transferencia: "Transferencia",
    envio: "Envío",
};

let modal;
let datosActuales;

function nombreCuenta(cuenta) {
    if (!cuenta) return "Cuenta no disponible";
    return `${accountTypes.get(cuenta.tipo)} · N.º ${cuenta.numeroCuenta}`;
}

// Arma los datos del comprobante desde la transacción y las cuentas del usuario
export function armarDatos(transaccion, cuentas) {
    const propia = (id) => cuentas.find((cuenta) => cuenta.id === id);
    const direccion = direccionMovimiento(transaccion, cuentas);
    const entra = direccion === "entrada";
    const fecha = new Date(transaccion.fecha);
    const cuentaPrincipal = propia(entra ? transaccion.cuentaDestinoId ?? transaccion.cuentaId : transaccion.cuentaId);
    const esTransferencia = transaccion.tipo === "transferencia" || transaccion.tipo === "envio";
    return {
        id: transaccion.id,
        referencia: transaccion.referencia ?? transaccion.id,
        clave: transaccion.tipo,
        tipo: etiquetas[transaccion.tipo] ?? "Movimiento",
        entra: entra,
        monto: transaccion.monto,
        moneda: transaccion.moneda,
        montoTexto: `${direccion === "interno" ? "" : entra ? "+ " : "− "}${formatBalance(transaccion.monto, transaccion.moneda)}`,
        estado: transaccion.estado === "completada" ? "Completada" : transaccion.estado ?? "Completada",
        cuenta: nombreCuenta(esTransferencia ? propia(transaccion.cuentaId) ?? transaccion.cuentaOrigen : cuentaPrincipal),
        cuentaTitulo: esTransferencia ? "Cuenta origen" : "Cuenta",
        destino: esTransferencia ? nombreCuenta(propia(transaccion.cuentaDestinoId) ?? transaccion.cuentaDestino) : "",
        fecha: fecha.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }),
        hora: fecha.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
        descripcion: transaccion.descripcion?.trim() ?? "",
    };
}

function pintar(datos, nuevo) {
    const q = (selector) => modal.querySelector(selector);
    q("[data-c-titulo]").textContent = nuevo ? (datos.clave === "transferencia" ? "Transferencia exitosa" : `${datos.tipo} exitoso`) : `Comprobante de ${datos.tipo.toLowerCase()}`;
    q("[data-c-monto]").textContent = datos.montoTexto;
    q("[data-c-estado]").textContent = datos.estado;
    q("[data-c-tipo]").textContent = datos.tipo;
    q("[data-c-cuenta-titulo]").textContent = datos.cuentaTitulo;
    q("[data-c-cuenta]").textContent = datos.cuenta;
    q("[data-c-fila-destino]").hidden = datos.destino === "";
    q("[data-c-destino]").textContent = datos.destino;
    q("[data-c-fecha]").textContent = datos.fecha;
    q("[data-c-hora]").textContent = datos.hora;
    q("[data-c-fila-descripcion]").hidden = datos.descripcion === "";
    q("[data-c-descripcion]").textContent = datos.descripcion;
    q("[data-c-referencia]").textContent = datos.referencia;
    q(".comprobante").classList.toggle("comprobante--nuevo", nuevo);
    q(".comprobante").classList.toggle("comprobante--entra", datos.entra);
}

// Filas Campo / Valor que comparten CSV, Excel y PDF
function filasDetalle(datos) {
    const filas = [
        ["Tipo", datos.tipo],
        [datos.cuentaTitulo, datos.cuenta],
    ];
    if (datos.destino) filas.push(["Cuenta destino", datos.destino]);
    filas.push(["Fecha", datos.fecha], ["Hora", datos.hora]);
    if (datos.descripcion) filas.push(["Descripción", datos.descripcion]);
    filas.push(["Estado", datos.estado], ["Referencia", datos.referencia]);
    return filas;
}

function nombreArchivo(datos, extension) {
    return `comprobante-${datos.clave}-${datos.id}.${extension}`;
}

// ================= PDF (jsPDF) =================
function exportarPdf(datos) {
    const { jsPDF } = window.jspdf;
    const ancho = 80;
    const filas = filasDetalle(datos);
    const doc = new jsPDF({ unit: "mm", format: [ancho, 90 + filas.length * 7] });
    const azulOscuro = [20, 44, 142];
    const azul = [0, 112, 224];
    const texto = [44, 46, 47];
    const gris = [104, 113, 115];
    const centro = ancho / 2;

    // Cabecera azul con la marca
    doc.setFillColor(...azulOscuro);
    doc.rect(0, 0, ancho, 24, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(18);
    doc.text("PayPal", centro, 13, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Comprobante de operación", centro, 19, { align: "center" });

    // Título y monto
    doc.setTextColor(...texto);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(datos.tipo, centro, 34, { align: "center" });
    doc.setTextColor(...(datos.entra ? [41, 153, 118] : texto));
    doc.setFontSize(17);
    // jsPDF no trae el signo "−" en su fuente base: se usa "-"
    doc.text(datos.montoTexto.replace("−", "-"), centro, 44, { align: "center" });
    doc.setTextColor(...gris);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(datos.estado, centro, 50, { align: "center" });

    // Línea punteada tipo recibo
    doc.setDrawColor(...gris);
    doc.setLineDashPattern([1.2, 1.2], 0);
    doc.line(6, 56, ancho - 6, 56);
    doc.setLineDashPattern([], 0);

    // Detalles: etiqueta a la izquierda, valor a la derecha
    let y = 64;
    filas.forEach(([campo, valor]) => {
        const lineas = doc.splitTextToSize(String(valor), 40);
        doc.setTextColor(...gris);
        doc.setFont("helvetica", "normal");
        doc.text(campo, 6, y);
        doc.setTextColor(...texto);
        doc.setFont("helvetica", "bold");
        doc.text(lineas, ancho - 6, y, { align: "right" });
        y += 6 + (lineas.length - 1) * 3.5;
    });

    // Pie
    doc.setDrawColor(...azul);
    doc.setLineWidth(0.6);
    doc.line(6, y, ancho - 6, y);
    doc.setTextColor(...gris);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    const pie = doc.splitTextToSize(
        `Generado el ${new Date().toLocaleString("es-CO")} · Este comprobante es informativo y no requiere firma. ©1999–2026 PayPal, Inc.`,
        ancho - 12,
    );
    doc.text(pie, centro, y + 6, { align: "center" });

    doc.save(nombreArchivo(datos, "pdf"));
}

// ================= CSV y Excel (SheetJS) =================
function exportarHoja(datos, formato) {
    const filas = [
        ["Campo", "Valor"],
        ["Monto", datos.montoTexto.startsWith("−") ? -datos.monto : datos.monto],
        ["Moneda", datos.moneda],
        ...filasDetalle(datos),
    ];
    const hoja = XLSX.utils.aoa_to_sheet(filas);
    hoja["!cols"] = [{ wch: 16 }, { wch: 40 }];
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Comprobante");
    XLSX.writeFile(libro, nombreArchivo(datos, formato), { bookType: formato });
}

function exportar(formato) {
    if (formato === "pdf") {
        if (!window.jspdf) return;
        exportarPdf(datosActuales);
        return;
    }
    if (typeof XLSX === "undefined") return;
    exportarHoja(datosActuales, formato);
}

function prepararModal() {
    if (modal) return;
    modal = document.getElementById("modal-comprobante");
    modal.innerHTML = esqueleto;
    modal.setAttribute("aria-labelledby", "comprobante-titulo");
    modal.querySelector("[data-c-cerrar]").addEventListener("click", () => modal.close());
    modal.querySelectorAll("[data-c-exportar]").forEach((boton) => {
        boton.addEventListener("click", () => exportar(boton.dataset.cExportar));
    });
    // Clic en el fondo oscuro cierra el comprobante
    modal.addEventListener("click", (event) => {
        if (event.target === modal) modal.close();
    });
}

// nuevo = true justo después de hacer la operación (animación del check y título "exitoso")
export function mostrarComprobante(transaccion, cuentas, nuevo = false) {
    prepararModal();
    datosActuales = armarDatos(transaccion, cuentas);
    pintar(datosActuales, nuevo);
    modal.showModal();
    modal.querySelector("[data-c-cerrar]").focus();
}
