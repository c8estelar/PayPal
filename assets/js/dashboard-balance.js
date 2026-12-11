import { API_URL, endpoints } from "./config.js";
import { renderAccounts } from "./dashboard-accounts.js";

const REFRESH_DELAY = 5000;

export function startDashboardBalance(userId) {
    const output = document.getElementById("dashboard-balance");

    function showMessage(message) {
        if (output.textContent !== message) output.textContent = message;
    }

    if (userId == null || userId === "") {
        output.textContent = "No se pudo identificar al usuario.";
        renderAccounts(null, userId);
        return;
    }

    const url = new URL(endpoints.cuentas, API_URL);
    url.searchParams.set("usuarioId", userId);

    async function refresh() {
        let accounts = null;
        try {
            const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
            if (!response.ok) throw new Error("La API de cuentas no respondió correctamente.");
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("La respuesta de cuentas no es un arreglo.");
            accounts = data;
            const totalsByCurrency = {};

            for (const account of accounts) {
                if (String(account.usuarioId) !== String(userId)) continue;
                const { moneda, saldo } = account;
                if (!/^[A-Z]{3}$/.test(moneda) || !Number.isFinite(saldo)) throw new Error("Saldo o moneda inválidos.");
                // Sumamos centavos para evitar errores al acumular decimales.
                const cents = Math.round(saldo * 100);
                totalsByCurrency[moneda] = (totalsByCurrency[moneda] || 0) + cents;
            }

            const amounts = Object.keys(totalsByCurrency).sort().map(currency => (
                new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(totalsByCurrency[currency] / 100)
            ));
            showMessage(amounts.length ? amounts.join(" · ") : "Aún no tienes cuentas.");
        } catch {
            showMessage("No se pudo actualizar el saldo. Reintentando…");
        } finally {
            setTimeout(refresh, REFRESH_DELAY);
            renderAccounts(accounts, userId);
        }
    }

    refresh();
}
