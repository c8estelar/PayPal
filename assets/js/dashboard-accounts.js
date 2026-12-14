export const accountTypes = new Map([
    ["ahorros", "Cuenta de ahorros"],
    ["corriente", "Cuenta corriente"]
]);

function formatAccountNumber(accountNumber) {
    const digits = String(accountNumber ?? "").replace(/[\s-]/g, "");
    if (!/^\d+$/.test(digits)) return "Número no disponible";
    return `N.º ${digits}`;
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
const irCuentas = document.querySelector("[data-ir-cuentas]");
const irCuentasOpciones = document.querySelectorAll("[data-ir-cuenta]");
let previousState = "";

// Menú hamburguesa de la navbar (solo se ve en celular, ver dashboard.css).
// Abre y cierra la lista de enlaces poniéndole la clase .menu-abierto al <header>.
// Se llama desde dashboard.js, cuenta.js e historial.js.
export function iniciarMenuNavbar() {
    const header = document.querySelector(".dashboard-navbar");
    const botonMenu = document.querySelector(".dashboard-nav-toggle");
    if (!header || !botonMenu) return;

    function cambiarMenu(abrir) {
        header.classList.toggle("menu-abierto", abrir);
        botonMenu.setAttribute("aria-expanded", String(abrir));
        botonMenu.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    }

    botonMenu.addEventListener("click", () => {
        cambiarMenu(!header.classList.contains("menu-abierto"));
    });

    // Al elegir un enlace se cierra (sirve para los saltos dentro del dashboard, como #dashboard-accounts)
    header.querySelectorAll(".dashboard-navbar-links a").forEach((enlace) => {
        enlace.addEventListener("click", () => cambiarMenu(false));
    });

    // Escape también lo cierra
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && header.classList.contains("menu-abierto")) {
            cambiarMenu(false);
            botonMenu.focus();
        }
    });
}

export function renderNavCuentas(cuentas) {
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

// Desplegable "Ir a cuentas" del saldo total: solo muestra las cuentas que el usuario tiene
function renderIrCuentas(cuentas) {
    if (!irCuentas) return;
    if (!cuentas) return;
    irCuentasOpciones.forEach((opcion) => {
        opcion.hidden = !cuentas.some((cuenta) => cuenta.tipo === opcion.dataset.irCuenta);
    });
    irCuentas.hidden = cuentas.length === 0;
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
    renderIrCuentas(ownAccounts);
    const cards = ownAccounts?.map(({ tipo, numeroCuenta, saldo, moneda }) => ({
        type: accountTypes.get(tipo) ?? "Tipo de cuenta no disponible",
        number: formatAccountNumber(numeroCuenta),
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
