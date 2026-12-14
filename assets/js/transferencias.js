import { indexCuentas, actualizarSaldo, crearTransaccion, indexTransacciones } from "./api.js";

let enCurso = false;
let requiereRevision = false;

export function leerMontoTransferencia(valor) {
    const texto = String(valor).trim();
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(texto)) {
        throw new Error("Ingresa un monto numérico. Ejemplo: 25.000 o 25.000,50.");
    }
    const monto = Number(texto.replaceAll(".", "").replace(",", "."));
    if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");
    centavos(monto);
    return monto;
}

function centavos(valor) {
    const resultado = Math.round(valor * 100);
    if (!Number.isFinite(valor) || !Number.isSafeInteger(resultado) ||
        Math.abs(valor * 100 - resultado) > 0.000001) {
        throw new Error("El monto o saldo no es válido. Usa como máximo dos decimales.");
    }
    return resultado;
}

export function validarTransferencia(origen, destino, monto, usuarioId, externa = false) {
    if (!origen || !destino) throw new Error("No se encontró la cuenta de origen o destino.");
    if (String(origen.usuarioId) !== String(usuarioId)) throw new Error("La cuenta de origen no te pertenece.");
    if (String(origen.id) === String(destino.id)) throw new Error("Selecciona una cuenta diferente a la de origen.");
    const propia = String(destino.usuarioId) === String(usuarioId);
    if (externa && propia) throw new Error("Para mover dinero entre tus cuentas usa «Transferir a cuenta».");
    if (!externa && !propia) throw new Error("Selecciona una de tus cuentas como destino.");
    if (origen.estado !== "activa" || destino.estado !== "activa") {
        throw new Error("Ambas cuentas deben estar activas para transferir.");
    }
    if (!/^[A-Z]{3}$/.test(origen.moneda) || origen.moneda !== destino.moneda) {
        throw new Error("Las cuentas deben usar la misma moneda.");
    }
    const importe = centavos(monto);
    const saldoOrigen = centavos(origen.saldo);
    const saldoDestino = centavos(destino.saldo);
    if (importe <= 0) throw new Error("El monto debe ser mayor a cero.");
    if (saldoOrigen < 0 || saldoDestino < 0) throw new Error("No se pudo validar el saldo de las cuentas.");
    if (importe > saldoOrigen) throw new Error("Saldo insuficiente para transferir.");
    if (!Number.isSafeInteger(saldoDestino + importe)) throw new Error("El monto supera el saldo permitido.");
    return { saldoOrigen: (saldoOrigen - importe) / 100, saldoDestino: (saldoDestino + importe) / 100 };
}

async function consultarCuenta(id) {
    const cuentas = await indexCuentas("id", id);
    if (cuentas === null) throw new Error("No se pudieron consultar las cuentas. Intenta de nuevo.");
    return cuentas.find((cuenta) => String(cuenta.id) === String(id));
}

// Solo revierte un saldo si todavía coincide con el que escribió esta operación.
async function revertir(cambios) {
    for (const { cuenta, saldo } of [...cambios].reverse()) {
        const actual = await consultarCuenta(cuenta.id);
        if (actual?.saldo === cuenta.saldo) continue;
        if (actual?.saldo !== saldo) throw new Error("El saldo cambió durante la operación.");
        const restaurada = await actualizarSaldo(cuenta.id, cuenta.saldo);
        if (!restaurada && (await consultarCuenta(cuenta.id))?.saldo !== cuenta.saldo) {
            throw new Error("No se pudo restablecer el saldo.");
        }
    }
}

export async function ejecutarTransferencia({ origenId, destinoId, usuarioId, monto, descripcion = "", externa = false }) {
    if (requiereRevision) throw new Error("Hay una transferencia pendiente de revisión. Revisa tus movimientos antes de volver a operar.");
    if (enCurso) throw new Error("Ya hay una transferencia en curso.");
    enCurso = true;
    const cambios = [];
    const referencia = crypto.randomUUID();
    try {
        // Se vuelven a leer saldo y estado después de la confirmación.
        const [origen, destino] = await Promise.all([consultarCuenta(origenId), consultarCuenta(destinoId)]);
        const saldos = validarTransferencia(origen, destino, monto, usuarioId, externa);
        cambios.push({ cuenta: origen, saldo: saldos.saldoOrigen });
        const origenActualizado = await actualizarSaldo(origen.id, saldos.saldoOrigen);
        if (!origenActualizado) throw new Error("No se pudo actualizar la cuenta de origen.");
        cambios.push({ cuenta: destino, saldo: saldos.saldoDestino });
        const destinoActualizado = await actualizarSaldo(destino.id, saldos.saldoDestino);
        if (!destinoActualizado) throw new Error("No se pudo actualizar la cuenta de destino.");
        const detalle = (cuenta) => ({ tipo: cuenta.tipo, numeroCuenta: cuenta.numeroCuenta });
        const transaccion = {
            referencia,
            cuentaId: origen.id,
            cuentaDestinoId: destino.id,
            cuentaOrigen: detalle(origen),
            cuentaDestino: detalle(destino),
            tipo: "transferencia",
            monto,
            moneda: origen.moneda,
            fecha: new Date().toISOString(),
            estado: "completada",
            descripcion: descripcion.trim(),
        };
        let registrada = await crearTransaccion(transaccion);
        if (registrada?.referencia !== referencia) {
            // Un POST puede haberse guardado aunque se pierda su respuesta.
            const existentes = await indexTransacciones("referencia", referencia);
            if (!Array.isArray(existentes)) {
                requiereRevision = true;
                throw new Error("No se pudo verificar el registro de la transferencia.");
            }
            registrada = existentes.find((item) => item.referencia === referencia);
            if (!registrada) throw new Error("No se pudo registrar la transferencia.");
        }
        return { origen: origenActualizado, destino: destinoActualizado, transaccion: registrada };
    } catch (error) {
        if (cambios.length && !requiereRevision) {
            try {
                await revertir(cambios);
            } catch {
                requiereRevision = true;
            }
        }
        if (requiereRevision) {
            throw new Error(`No se pudo verificar o revertir la operación. Revisa tus saldos y movimientos antes de repetirla. Referencia: ${referencia}`);
        }
        throw error;
    } finally {
        enCurso = false;
    }
}
