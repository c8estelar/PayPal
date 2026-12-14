import test from "node:test";
import assert from "node:assert/strict";
import { leerMontoTransferencia, validarTransferencia } from "../assets/js/transferencias.js";
import { direccionMovimiento, coincideCuentaMovimiento } from "../assets/js/movimientos.js";
import { indexMovimientos } from "../assets/js/api.js";

const origen = { id: "a", usuarioId: "u1", tipo: "ahorros", numeroCuenta: 1001, estado: "activa", moneda: "COP", saldo: 100000 };
const destino = { id: "b", usuarioId: "u1", tipo: "corriente", numeroCuenta: 1002, estado: "activa", moneda: "COP", saldo: 20000 };
const datos = { origenId: "a", destinoId: "b", usuarioId: "u1", monto: 25000 };
let caso = 0;

// Simula el contrato HTTP de JSON Server y permite fallar antes o después de guardar.
async function preparar(t, interceptar = () => {}, cuentas = [origen, destino]) {
    const db = { cuentas: structuredClone(cuentas), transacciones: [] };
    const llamadas = [];
    t.mock.method(console, "error", () => {});
    t.mock.method(globalThis, "fetch", async (url, opciones = {}) => {
        const ruta = new URL(url);
        const [coleccion, id] = ruta.pathname.slice(1).split("/");
        const metodo = opciones.method ?? "GET";
        const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
        const llamada = { coleccion, id, metodo, cuerpo, ruta };
        llamadas.push(llamada);
        const fallo = await interceptar(llamada, db);
        if (fallo) return fallo;
        if (metodo === "GET") {
            const filas = db[coleccion].filter((fila) => [...ruta.searchParams].every(([campo, valor]) => String(fila[campo]) === valor));
            return Response.json(filas);
        }
        if (metodo === "PATCH") {
            const cuenta = db.cuentas.find((item) => item.id === id);
            Object.assign(cuenta, cuerpo);
            return Response.json(cuenta);
        }
        const registrada = { ...cuerpo, id: `servidor-${db.transacciones.length}` };
        db.transacciones.push(registrada);
        return Response.json(registrada, { status: 201 });
    });
    const { ejecutarTransferencia } = await import(`../assets/js/transferencias.js?caso=${caso++}`);
    return { db, llamadas, ejecutarTransferencia };
}

test("montos colombianos: enteros, miles y centavos", () => {
    for (const [entrada, esperado] of [["25000", 25000], ["25.000", 25000], ["25.000,50", 25000.5], ["0,01", 0.01]]) {
        assert.equal(leerMontoTransferencia(entrada), esperado);
    }
});

test("rechaza negativos, cero, texto, infinitos, formatos ambiguos y exceso de precisión", () => {
    for (const entrada of ["", "0", "-100", "abc100", "1e3", "Infinity", "25.00", "1,234", "1 000", "900719925474099100"]) {
        assert.throws(() => leerMontoTransferencia(entrada), Error, entrada);
    }
});

test("valida pertenencia, destino, bloqueo, moneda y saldo antes de escribir", () => {
    for (const [a, b, monto, usuario, externa] of [
        [origen, origen, 1, "u1"], [origen, undefined, 1, "u1"],
        [origen, destino, 1, "otro"], [origen, destino, 100001, "u1"],
        [{ ...origen, estado: "bloqueada" }, destino, 1, "u1"],
        [origen, { ...destino, estado: "bloqueada" }, 1, "u1"],
        [origen, { ...destino, moneda: "USD" }, 1, "u1"],
        [origen, destino, NaN, "u1"], [origen, destino, -1, "u1"],
        [origen, { ...destino, saldo: -1 }, 1, "u1"],
        [origen, destino, 1, "u1", true],
        [origen, { ...destino, usuarioId: "u2" }, 1, "u1", false],
    ]) assert.throws(() => validarTransferencia(a, b, monto, usuario, externa));
});

test("transferencia propia actualiza ambos saldos, conserva el total y registra una vez", async (t) => {
    const { db, ejecutarTransferencia } = await preparar(t);
    const resultado = await ejecutarTransferencia({ ...datos, descripcion: "  Ahorro  " });
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [75000, 45000]);
    assert.equal(db.transacciones.length, 1);
    assert.equal(resultado.transaccion.descripcion, "Ahorro");
    assert.equal(resultado.transaccion.tipo, "transferencia");
    assert.deepEqual(resultado.transaccion.cuentaDestino, { tipo: "corriente", numeroCuenta: 1002 });
    assert.equal((await indexMovimientos(db.cuentas)).length, 1);
});

test("transferencia externa permite enviar todo el saldo y aparece al receptor", async (t) => {
    const externa = { ...destino, usuarioId: "u2" };
    const { db, ejecutarTransferencia } = await preparar(t, undefined, [origen, externa]);
    await ejecutarTransferencia({ ...datos, monto: 100000, externa: true });
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [0, 120000]);
    assert.equal((await indexMovimientos([externa]))[0].cuentaDestinoId, "b");
});

test("opera centavos sin residuos de punto flotante", async (t) => {
    const { db, ejecutarTransferencia } = await preparar(t, undefined, [{ ...origen, saldo: 0.3 }, { ...destino, saldo: 0.1 }]);
    await ejecutarTransferencia({ ...datos, monto: 0.2 });
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [0.1, 0.3]);
});

test("reconsulta saldo y bloqueo al ejecutar y rechaza sin escrituras", async (t) => {
    const { db, llamadas, ejecutarTransferencia } = await preparar(t);
    db.cuentas[0].saldo = 10;
    await assert.rejects(ejecutarTransferencia(datos), /Saldo insuficiente/);
    db.cuentas[0].saldo = 100000;
    db.cuentas[1].estado = "bloqueada";
    await assert.rejects(ejecutarTransferencia(datos), /activas/);
    assert.equal(llamadas.filter((item) => item.metodo !== "GET").length, 0);
});

for (const fallo of ["origen", "destino", "registro"]) {
    test(`revierte saldos cuando falla ${fallo}`, async (t) => {
        const { db, ejecutarTransferencia } = await preparar(t, ({ metodo, id }) => {
            if ((fallo === "origen" && metodo === "PATCH" && id === "a") ||
                (fallo === "destino" && metodo === "PATCH" && id === "b") ||
                (fallo === "registro" && metodo === "POST")) return new Response(null, { status: 500 });
        });
        await assert.rejects(ejecutarTransferencia(datos));
        assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [100000, 20000]);
        assert.equal(db.transacciones.length, 0);
    });
}

test("revierte un PATCH guardado cuya respuesta se perdió", async (t) => {
    let fallar = true;
    const { db, ejecutarTransferencia } = await preparar(t, ({ metodo, id, cuerpo }, db) => {
        if (fallar && metodo === "PATCH" && id === "b") {
            fallar = false;
            Object.assign(db.cuentas[1], cuerpo);
            throw new Error("Respuesta perdida");
        }
    });
    await assert.rejects(ejecutarTransferencia(datos));
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [100000, 20000]);
});

test("si se pierde la respuesta del POST verifica la referencia y no duplica ni revierte", async (t) => {
    const { db, ejecutarTransferencia } = await preparar(t, ({ metodo, cuerpo }, db) => {
        if (metodo === "POST") {
            db.transacciones.push({ ...cuerpo, id: "respuesta-perdida" });
            throw new Error("Respuesta perdida");
        }
    });
    const resultado = await ejecutarTransferencia(datos);
    assert.equal(resultado.transaccion.id, db.transacciones[0].id);
    assert.equal(db.transacciones.length, 1);
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [75000, 45000]);
});

test("un registro incierto bloquea el reenvío y muestra referencia para revisión", async (t) => {
    const { db, ejecutarTransferencia } = await preparar(t, ({ metodo, coleccion }) => {
        if (coleccion === "transacciones") throw new Error(`Sin conexión: ${metodo}`);
    });
    await assert.rejects(ejecutarTransferencia(datos), /Referencia:/);
    await assert.rejects(ejecutarTransferencia(datos), /pendiente de revisión/);
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [75000, 45000]);
});

test("no sobrescribe un saldo ajeno si cambia antes de la compensación", async (t) => {
    const { db, ejecutarTransferencia } = await preparar(t, ({ metodo }, db) => {
        if (metodo === "POST") {
            db.cuentas[1].saldo += 100;
            return new Response(null, { status: 500 });
        }
    });
    await assert.rejects(ejecutarTransferencia(datos), /Referencia:/);
    assert.deepEqual(db.cuentas.map((cuenta) => cuenta.saldo), [75000, 45100]);
});

test("impide dos transferencias simultáneas en la misma pestaña", async (t) => {
    let continuar;
    const pausa = new Promise((resolver) => { continuar = resolver; });
    const { db, ejecutarTransferencia } = await preparar(t, async ({ metodo }) => {
        if (metodo === "GET") await pausa;
    });
    const primera = ejecutarTransferencia(datos);
    await assert.rejects(ejecutarTransferencia(datos), /en curso/);
    continuar();
    await primera;
    assert.equal(db.transacciones.length, 1);
});

test("historial: transferencia propia visible desde las dos cuentas y dirección según filtro", () => {
    const movimiento = { tipo: "transferencia", cuentaId: "a", cuentaDestinoId: "b" };
    assert.equal(coincideCuentaMovimiento(movimiento, [origen, destino], "ahorros"), true);
    assert.equal(coincideCuentaMovimiento(movimiento, [origen, destino], "corriente"), true);
    assert.equal(direccionMovimiento(movimiento, [origen, destino]), "interno");
    assert.equal(direccionMovimiento(movimiento, [origen]), "salida");
    assert.equal(direccionMovimiento(movimiento, [destino]), "entrada");
});

test("comprobantes conservan origen y destino externos y no suman ingresos en transferencias propias", async () => {
    globalThis.document = { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null };
    const { armarDatos } = await import("../assets/js/comprobante.js");
    const movimiento = { id: "tx", tipo: "transferencia", cuentaId: "a", cuentaDestinoId: "b", cuentaOrigen: origen, cuentaDestino: destino, monto: 25000, moneda: "COP", fecha: "2026-12-14T12:00:00Z", estado: "completada" };
    const propio = armarDatos(movimiento, [origen, destino]);
    assert.equal(propio.montoTexto.startsWith("+"), false);
    assert.match(propio.cuenta, /1001/);
    assert.match(propio.destino, /1002/);
    const enviado = armarDatos(movimiento, [origen]);
    assert.match(enviado.montoTexto, /^−/);
    assert.match(enviado.destino, /1002/);
    const recibido = armarDatos(movimiento, [destino]);
    assert.match(recibido.montoTexto, /^\+/);
    assert.match(recibido.cuenta, /1001/);
    assert.match(recibido.destino, /1002/);
    const deposito = armarDatos({ ...movimiento, tipo: "deposito", cuentaId: "a", cuentaDestinoId: "a" }, [origen]);
    assert.match(deposito.montoTexto, /^\+/);
    assert.equal(deposito.destino, "");
});
