const accountTypes = new Map([
    ["ahorros", "Cuenta de ahorros"],
    ["corriente", "Cuenta corriente"],
    ["ahorros-menor", "Cuenta de ahorros para menores"],
]);

function maskAccountNumber(accountNumber) {
    const digits = typeof accountNumber === "string" ? accountNumber.replace(/[\s-]/g, "") : "";
    if (!/^\d{5,}$/.test(digits)) return "Número no disponible";
    return "•••• " + digits.slice(-4);
}

function formatBalance(balance, currency) {
    if (!Number.isFinite(balance) || typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
        return "Saldo no disponible";
    }
    return new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(balance);
}

const template = document.getElementById("dashboard-account-template");
const list = document.getElementById("dashboard-account-list");
const status = document.getElementById("dashboard-account-status");
let previousState = "";

export function renderAccounts(accounts, userId) {
    const ownAccounts = accounts?.filter((account) => String(account.usuarioId) === String(userId));
    const cards = ownAccounts?.map(({ tipo, numeroCuenta, saldo, moneda }) => ({
        type: accountTypes.get(tipo) ?? "Tipo de cuenta no disponible",
        number: maskAccountNumber(numeroCuenta),
        balance: formatBalance(saldo, moneda),
    }));
    const nextState = JSON.stringify(cards ?? null);
    if (nextState === previousState) return;
    previousState = nextState;

    const fragment = document.createDocumentFragment();
    for (const card of cards ?? []) {
        const item = template.content.cloneNode(true);
        item.querySelector("[data-account-type]").textContent = card.type;
        item.querySelector("[data-account-number]").textContent = card.number;
        item.querySelector("[data-account-balance]").textContent = card.balance;
        fragment.append(item);
    }
    list.replaceChildren(fragment);

    if (!cards) {
        status.textContent = "No se pudieron cargar las cuentas. Reintentando.";
    } else if (cards.length === 0) {
        status.textContent = "Aún no tienes cuentas.";
    } else {
        status.textContent = "";
    }
}
