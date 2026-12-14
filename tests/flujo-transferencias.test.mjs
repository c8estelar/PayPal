import test from "node:test";
import assert from "node:assert/strict";
import { Low, Memory } from "lowdb";
import { createApp } from "../node_modules/json-server/lib/app.js";
import { API_URL } from "../assets/js/config.js";

const campos = new Map();
function elemento(id) {
    if (!campos.has(id)) campos.set(id, {
        value: "", textContent: "", hidden: false,
        classList: { toggle() {} },
        focus() {}, setAttribute() {}, addEventListener() {},
        appendChild(opcion) { if (!this.value) this.value = opcion.value; },
        querySelector(selector) { return elemento(selector); },
        querySelectorAll() { return []; },
        showModal() { this.abierto = true; },
    });
    return campos.get(id);
}
globalThis.document = {
    getElementById: elemento,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ value: "", textContent: "" }),
};
const { transferirSaldo } = await import("../assets/js/transferencia-form.js");

async function preparar(t, { externa = false, monto = "25.000", numero = "2001", cancelar, antesDeConfirmar, cuentasAdicionales = [] } = {}) {
    campos.clear();
    const origen = { id: "a", usuarioId: "u1", tipo: "ahorros", numeroCuenta: 1001, estado: "activa", moneda: "COP", saldo: 100000 };
    const destino = { id: "b", usuarioId: externa ? "u2" : "u1", tipo: "corriente", numeroCuenta: 2001, estado: "activa", moneda: "COP", saldo: 20000 };
    const db = new Low(new Memory(), { cuentas: [origen, destino, ...cuentasAdicionales], transacciones: [] });
    const servidor = createApp(db).listen(0, "127.0.0.1");
    await new Promise((resolver) => servidor.once("listening", resolver));
    t.after(() => new Promise((resolver) => servidor.close(resolver)));
    const local = `http://127.0.0.1:${servidor.address().port}`;
    const fetchReal = globalThis.fetch;
    const escrituras = [];
    t.mock.method(globalThis, "fetch", (url, opciones = {}) => {
        if (opciones.method) escrituras.push(opciones.method);
        return fetchReal(url.replace(API_URL, local), opciones);
    });
    const mensajes = [];
    const dialogos = [];
    globalThis.Swal = {
        isLoading: () => false,
        showValidationMessage: (mensaje) => mensajes.push(mensaje),
        async fire(opciones) {
            dialogos.push(opciones);
            const confirmacion = opciones.title === "Confirma tu transferencia";
            if (cancelar === (confirmacion ? "confirmacion" : "formulario")) return { isConfirmed: false };
            if (!opciones.preConfirm) return { isConfirmed: true };
            if (!confirmacion) {
                opciones.didOpen();
                elemento("transferencia-monto").value = monto;
                elemento("transferencia-numero").value = numero;
                elemento("transferencia-tipo").value = "corriente";
                elemento("transferencia-descripcion").value = "Prueba de integración";
            } else await antesDeConfirmar?.(db);
            const value = await opciones.preConfirm();
            return { isConfirmed: value !== false, value };
        },
    };
    return { db, origen, escrituras, mensajes, dialogos, ejecutar: () => transferirSaldo(structuredClone(origen), "u1", externa) };
}

test("flujo propio contra JSON Server: resumen, confirmación, dos saldos y comprobante", async (t) => {
    const { db, ejecutar, dialogos, escrituras } = await preparar(t);
    const resultado = await ejecutar();
    assert.equal(resultado.saldo, 75000);
    assert.deepEqual(db.data.cuentas.map((cuenta) => cuenta.saldo), [75000, 45000]);
    assert.deepEqual(escrituras, ["PATCH", "PATCH", "POST"]);
    assert.match(dialogos[1].text, /1001.*2001/);
    assert.equal(dialogos[1].focusCancel, true);
    assert.equal(elemento("modal-comprobante").abierto, true);
    assert.equal(elemento("[data-c-titulo]").textContent, "Transferencia exitosa");
    assert.match(elemento("[data-c-cuenta]").textContent, /1001/);
    assert.match(elemento("[data-c-destino]").textContent, /2001/);
});

test("flujo externo encuentra cuentas con número numérico en JSON Server y muestra ambos extremos", async (t) => {
    const { db, ejecutar } = await preparar(t, { externa: true, monto: "1.000,50" });
    await ejecutar();
    assert.equal(db.data.transacciones.length, 1);
    assert.deepEqual(db.data.cuentas.map((cuenta) => cuenta.saldo), [98999.5, 21000.5]);
    assert.match(elemento("[data-c-monto]").textContent, /^−/);
    assert.match(elemento("[data-c-destino]").textContent, /2001/);
});

for (const cancelar of ["formulario", "confirmacion"]) {
    test(`cancelar en ${cancelar} no modifica saldos ni crea movimientos`, async (t) => {
        const { db, ejecutar, escrituras } = await preparar(t, { cancelar });
        assert.equal(await ejecutar(), undefined);
        assert.deepEqual(escrituras, []);
        assert.deepEqual(db.data.cuentas.map((cuenta) => cuenta.saldo), [100000, 20000]);
        assert.equal(db.data.transacciones.length, 0);
    });
}

for (const [opciones, error] of [
    [{ monto: "-100" }, /numérico/],
    [{ monto: "100.001" }, /Saldo insuficiente/],
    [{ externa: true, numero: "9999" }, /No se encontró/],
    [{ externa: true, numero: "abc" }, /número de cuenta válido/],
    [{ externa: true, cuentasAdicionales: [{ id: "c", usuarioId: "u3", numeroCuenta: 2001, tipo: "corriente" }] }, /varias cuentas/],
]) {
    test(`validación del formulario sin escrituras: ${error.source}`, async (t) => {
        const { ejecutar, mensajes, escrituras } = await preparar(t, opciones);
        assert.equal(await ejecutar(), undefined);
        assert.match(mensajes[0], error);
        assert.deepEqual(escrituras, []);
    });
}

test("revalidación después de confirmar: cuenta bloqueada no permite escrituras", async (t) => {
    const { ejecutar, escrituras } = await preparar(t, {
        antesDeConfirmar: (db) => { db.data.cuentas[1].estado = "bloqueada"; },
    });
    await assert.rejects(ejecutar(), /activas/);
    assert.deepEqual(escrituras, []);
});

test("sin otra cuenta propia activa se explica el motivo y no se abre el formulario", async (t) => {
    const { db, ejecutar, dialogos, escrituras } = await preparar(t);
    db.data.cuentas[1].estado = "bloqueada";
    await ejecutar();
    assert.equal(dialogos[0].title, "Revisa tus datos");
    assert.match(dialogos[0].text, /otra cuenta propia activa/);
    assert.deepEqual(escrituras, []);
});
