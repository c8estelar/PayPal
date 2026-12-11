import { indexCuentas } from "./api.js";
import { renderAccounts } from "./dashboard-accounts.js";

const REFRESH_DELAY = 5000;

export function startDashboardBalance(userId) {
    // El <p> del saldo se busca aquí: quien llama solo necesita pasar el id del usuario.
    const output = document.getElementById("dashboard-balance");

    function showMessage(message) {
        if (output.textContent !== message) output.textContent = message;
    }

    if (userId == null || userId === "") {
        showMessage("No se pudo identificar al usuario.");
        renderAccounts(null, userId);
        return;
    }

    async function refresh() {
        // El servidor ya devuelve solo las cuentas de este usuario. null = la API falló.
        const accounts = await indexCuentas("usuarioId", userId);

        if (accounts === null) {
            showMessage("No se pudo actualizar el saldo. Reintentando…");
        } else {
            showMessage(formatTotals(accounts));
        }

        renderAccounts(accounts, userId);
        // Se vuelve a consultar cada 5 s para que el saldo se mantenga al día.
        setTimeout(refresh, REFRESH_DELAY);
    }

    refresh();
}

// Suma los saldos por moneda (en centavos para evitar errores de decimales) y los deja en texto.
function formatTotals(accounts) {
    const totalsByCurrency = new Map();

    for (const { moneda, saldo } of accounts) {
        if (!/^[A-Z]{3}$/.test(moneda) || !Number.isFinite(saldo)) continue;
        const cents = Math.round(saldo * 100);
        totalsByCurrency.set(moneda, (totalsByCurrency.get(moneda) ?? 0) + cents);
    }

    const amounts = [...totalsByCurrency]
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([currency, cents]) =>
            new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(cents / 100),
        );

    return amounts.length ? amounts.join(" · ") : "Aún no tienes cuentas.";
}
