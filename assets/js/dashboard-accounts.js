export const accountTypes = new Map([
    ["ahorros", "Cuenta de ahorros"],
    ["corriente", "Cuenta corriente"]
]);

function maskAccountNumber(accountNumber) {
    const digits = typeof accountNumber === "string" ? accountNumber.replace(/[\s-]/g, "") : "";
    if (!/^\d{5,}$/.test(digits)) return "Número no disponible";
    return "•••• " + digits.slice(-4);
}

export function formatBalance(balance, currency) {
    if (!Number.isFinite(balance) || typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
        return "Saldo no disponible";
    }
    return new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(balance);
}

const template = document.getElementById("dashboard-account-template");
const list = document.getElementById("dashboard-account-list");
const status = document.getElementById("dashboard-account-status");
const bankCardStatus = document.getElementById("bank-card-status");
const bankCardShortcuts = document.querySelectorAll("[data-account-shortcut]");
const navbarCuentas = document.querySelectorAll("[data-nav-cuenta]");
let previousState = "";

function renderNavCuentas(cuentas) {
    if (!cuentas) return;
    navbarCuentas.forEach((cuentaNav) => {
        const tipoCuenta = cuentaNav.dataset.navCuenta;
        const tieneCuenta = cuentas.some((cuenta) => cuenta.tipo === tipoCuenta);
        if (tieneCuenta) {
            cuentaNav.href = `./cuenta.html?tipo=${tipoCuenta}`;
            cuentaNav.removeAttribute("aria-disabled");
        } else {
            cuentaNav.removeAttribute("href");
            cuentaNav.setAttribute("aria-disabled", "true");
        }
    });
}

function renderBankCardShortcuts(accounts) {
    const accountsFailedToLoad = accounts == null;
    const missingTypes = [];

    for (const shortcut of bankCardShortcuts) {
        const type = shortcut.dataset.accountShortcut;
        const account = accounts?.find((item) => item.tipo === type);
        const accountStatus = shortcut.querySelector("[data-account-status]");
        const balance = shortcut.querySelector("[data-account-balance]");

        shortcut.removeAttribute("href");
        shortcut.setAttribute("aria-disabled", "true");
        balance.textContent = "";

        if (accountsFailedToLoad) {
            accountStatus.textContent = "No se pudo cargar esta cuenta.";
            continue;
        }

        if (!account) {
            accountStatus.textContent = "No tienes esta cuenta.";
            missingTypes.push(accountTypes.get(type));
            continue;
        }

        shortcut.href = `./cuenta.html?tipo=${encodeURIComponent(type)}`;
        shortcut.removeAttribute("aria-disabled");
        accountStatus.textContent = "Saldo disponible";
        balance.textContent = formatBalance(account.saldo, account.moneda);
    }

    if (accountsFailedToLoad) {
        bankCardStatus.textContent = "No se pudieron cargar tus cuentas. Reintentando.";
    } else {
        bankCardStatus.textContent = missingTypes.length
            ? `No tienes ${missingTypes.map((type) => type.toLowerCase()).join(" ni ")}.`
            : "";
    }
}

export function renderAccounts(accounts, userId) {
    const ownAccounts = accounts?.filter((account) => String(account.usuarioId) === String(userId));
    renderBankCardShortcuts(ownAccounts);
    renderNavCuentas(ownAccounts);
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
