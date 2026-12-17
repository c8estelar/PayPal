const ACCOUNT_NUMBER_KEY = "accountNumber";
const LEGACY_ACCOUNT_NUMBER_KEYS = [
    "accountNumber_ahorros",
    "accountNumber_corriente",
];

function readCounter(key) {
    const value = Number(localStorage.getItem(key));
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

export function getNextAccountNumber() {
    const lastNumber = Math.max(
        readCounter(ACCOUNT_NUMBER_KEY),
        ...LEGACY_ACCOUNT_NUMBER_KEYS.map(readCounter),
    );
    if (lastNumber >= Number.MAX_SAFE_INTEGER) {
        throw new RangeError("Se agotó el rango de números de cuenta disponibles.");
    }

    const nextNumber = lastNumber + 1;
    localStorage.setItem(ACCOUNT_NUMBER_KEY, String(nextNumber));
    return nextNumber;
}
