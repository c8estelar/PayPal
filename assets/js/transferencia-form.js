import { indexCuentas } from "./api.js";
import { estiloPaypal, showValidationError } from "./Alerts.js";
import { accountTypes, formatBalance } from "./dashboard-accounts.js";
import { mostrarComprobante } from "./comprobante.js";
import { ejecutarTransferencia, leerMontoTransferencia, validarTransferencia } from "./transferencias.js";

const claseCampo = "w-full rounded-xl border border-paypal-border bg-paypal-surface px-4 py-3 text-base text-paypal-text outline-none focus:border-paypal-primary";
const nombreCuenta = (cuenta) => `${accountTypes.get(cuenta.tipo)} · N.º ${cuenta.numeroCuenta}`;

export async function transferirSaldo(cuentaActual, usuarioId, externa = false) {
    const cuentas = await indexCuentas("usuarioId", usuarioId);
    if (cuentas === null) throw new Error("No se pudieron cargar tus cuentas.");
    const destinos = cuentas.filter((cuenta) => String(cuenta.id) !== String(cuentaActual.id) &&
        cuenta.estado === "activa" && cuenta.moneda === cuentaActual.moneda);
    if (!externa && destinos.length === 0) {
        await showValidationError("Necesitas otra cuenta propia activa y en la misma moneda para transferir.");
        return;
    }
    const resultado = await Swal.fire({
        ...estiloPaypal,
        title: externa ? "Enviar a otro usuario" : "Transferir entre tus cuentas",
        html: `<div class="flex flex-col gap-4 text-left">
            ${externa ? `
                <label for="transferencia-numero" class="text-sm font-semibold">Número de cuenta destino
                    <input id="transferencia-numero" type="text" inputmode="numeric" autocomplete="off" class="${claseCampo}">
                </label>
                <label for="transferencia-tipo" class="text-sm font-semibold">Tipo de cuenta destino
                    <select id="transferencia-tipo" class="${claseCampo}">
                        <option value="ahorros">Cuenta de ahorros</option>
                        <option value="corriente">Cuenta corriente</option>
                    </select>
                </label>` : `
                <label for="transferencia-destino" class="text-sm font-semibold">Cuenta destino
                    <select id="transferencia-destino" class="${claseCampo}"></select>
                </label>`}
            <label for="transferencia-monto" class="text-sm font-semibold">Monto
                <input id="transferencia-monto" type="text" inputmode="decimal" autocomplete="off"
                    placeholder="25.000 o 25.000,50" class="${claseCampo}">
            </label>
            <label for="transferencia-descripcion" class="text-sm font-semibold">Descripción (opcional)
                <textarea id="transferencia-descripcion" rows="2" maxlength="200" class="${claseCampo}"></textarea>
            </label>
        </div>`,
        showCancelButton: true,
        confirmButtonText: "Continuar",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        focusConfirm: false,
        showLoaderOnConfirm: true,
        allowOutsideClick: () => !Swal.isLoading(),
        allowEscapeKey: () => !Swal.isLoading(),
        didOpen: () => {
            if (!externa) {
                const select = document.getElementById("transferencia-destino");
                destinos.forEach((cuenta) => {
                    const opcion = document.createElement("option");
                    opcion.value = cuenta.id;
                    opcion.textContent = nombreCuenta(cuenta);
                    select.appendChild(opcion);
                });
            }
            document.getElementById(externa ? "transferencia-numero" : "transferencia-monto").focus();
        },
        preConfirm: async () => {
            try {
                const monto = leerMontoTransferencia(document.getElementById("transferencia-monto").value);
                let destino;
                if (externa) {
                    const numero = document.getElementById("transferencia-numero").value.trim();
                    if (!/^\d+$/.test(numero)) throw new Error("Ingresa un número de cuenta válido.");
                    const encontradas = await indexCuentas("numeroCuenta", numero);
                    if (encontradas === null) throw new Error("No se pudo consultar la cuenta destino.");
                    const tipo = document.getElementById("transferencia-tipo").value;
                    const coincidencias = encontradas.filter((cuenta) => cuenta.tipo === tipo);
                    if (coincidencias.length > 1) throw new Error("Hay varias cuentas con ese número y tipo. No es posible identificar el destino.");
                    destino = coincidencias[0];
                } else {
                    destino = destinos.find((cuenta) => String(cuenta.id) === document.getElementById("transferencia-destino").value);
                }
                const actuales = await indexCuentas("id", cuentaActual.id);
                if (actuales === null) throw new Error("No se pudo consultar el saldo disponible.");
                const origen = actuales.find((cuenta) => String(cuenta.id) === String(cuentaActual.id));
                validarTransferencia(origen, destino, monto, usuarioId, externa);
                return {
                    origen,
                    destino,
                    monto,
                    descripcion: document.getElementById("transferencia-descripcion").value.trim(),
                };
            } catch (error) {
                Swal.showValidationMessage(error.message);
                return false;
            }
        },
    });
    if (!resultado.isConfirmed) return;
    const { origen, destino, monto, descripcion } = resultado.value;
    const confirmacion = await Swal.fire({
        ...estiloPaypal,
        title: "Confirma tu transferencia",
        text: `Vas a transferir ${formatBalance(monto, origen.moneda)} de ${nombreCuenta(origen)} a ${nombreCuenta(destino)}.${descripcion ? ` Descripción: ${descripcion}.` : ""} ¿Deseas continuar?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Sí, transferir",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        focusCancel: true,
        showLoaderOnConfirm: true,
        allowOutsideClick: () => !Swal.isLoading(),
        allowEscapeKey: () => !Swal.isLoading(),
        preConfirm: async () => {
            try {
                return await ejecutarTransferencia({
                    origenId: origen.id,
                    destinoId: destino.id,
                    usuarioId,
                    monto,
                    descripcion,
                    externa,
                });
            } catch (error) {
                // Cierra la confirmación para que un fallo no habilite un reenvío accidental.
                return { error: error.message };
            }
        },
    });
    if (!confirmacion.isConfirmed) return;
    const movimiento = confirmacion.value;
    if (movimiento.error) throw new Error(movimiento.error);
    const cuentasPropias = externa ? [movimiento.origen] : [movimiento.origen, movimiento.destino];
    mostrarComprobante(movimiento.transaccion, cuentasPropias, true);
    return movimiento.origen;
}
