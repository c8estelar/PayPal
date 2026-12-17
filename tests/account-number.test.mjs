import test from "node:test";
import assert from "node:assert/strict";
import { getNextAccountNumber } from "../assets/js/account-number.js";

function useLocalStorage(t, initialValues = {}) {
    const values = new Map(Object.entries(initialValues));
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: {
            getItem(key) {
                return values.has(key) ? values.get(key) : null;
            },
            setItem(key, value) {
                values.set(key, String(value));
            },
        },
    });
    t.after(() => {
        if (descriptor) {
            Object.defineProperty(globalThis, "localStorage", descriptor);
        } else {
            delete globalThis.localStorage;
        }
    });
    return values;
}

test("comparte el contador entre tipos de cuenta", (t) => {
    const values = useLocalStorage(t);

    assert.equal(getNextAccountNumber(), 1);
    assert.equal(getNextAccountNumber(), 2);
    assert.equal(values.get("accountNumber"), "2");
});

test("continúa desde el mayor contador anterior separado por tipo", (t) => {
    useLocalStorage(t, {
        accountNumber_ahorros: "4",
        accountNumber_corriente: "2",
    });

    assert.equal(getNextAccountNumber(), 5);
    assert.equal(getNextAccountNumber(), 6);
});

test("rechaza avanzar más allá del rango entero seguro", (t) => {
    useLocalStorage(t, { accountNumber: String(Number.MAX_SAFE_INTEGER) });

    assert.throws(getNextAccountNumber, RangeError);
});
