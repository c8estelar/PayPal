import { indexCuentas } from "./api.js";
let accounts = null;
const REFRESH_DELAY = 5000;
export async function startDashboardBalance(userId, output, onAccounts) {
    const data = await indexCuentas();
    accounts = data;
    const totalsByCurrency = new Map();
    for (const account of accounts) {
        if (String(account.usuarioId) !== String(userId)) continue;
        const { moneda, saldo } = account;
        if (!/^[A-Z]{3}$/.test(moneda) || !Number.isFinite(saldo))
            throw new Error("Saldo o moneda inválidos.");
        const cents = Math.round(saldo * 100);
        totalsByCurrency.set(
            moneda,
            (totalsByCurrency.get(moneda) ?? 0) + cents,
        );
    }
    const sortedTotals = [...totalsByCurrency].sort(([first], [second]) =>
        first.localeCompare(second),
    );
    const amounts = sortedTotals.map(([currency, cents]) =>
        new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency,
            currencyDisplay: "code",
        }).format(cents / 100),
    );
    const message = amounts.length
        ? amounts.join(" · ")
        : "Aún no tienes cuentas.";
    if (output.textContent !== message) output.textContent = message;
    setTimeout(indexCuentas, REFRESH_DELAY);
    onAccounts?.(accounts);
    if (userId == null || userId === "") {
        output.textContent = "No se pudo identificar al usuario.";
        onAccounts?.(null);
        return;
    }
}
