// PPL-22: Tarjetas de cuentas | Rama: PPL-22-Tarjetas-de-cuentas.
// PPL-22: Traduce los tipos que ya usa la API a etiquetas legibles.
const accountTypes = new Map([
    ["ahorros", "Cuenta de ahorros"],
    ["corriente", "Cuenta corriente"],
    ["ahorros-menor", "Cuenta de ahorros para menores"],
]);

// PPL-22: Enmascara el número de cuenta, no el ID interno de la base de datos.
function maskAccountNumber(accountNumber) {
    // PPL-22: El número se espera como texto para conservar ceros al inicio.
    const digits = typeof accountNumber === "string" ? accountNumber.replace(/[\s-]/g, "") : "";
    // PPL-22: Si faltan dígitos o el dato no existe, no se muestra un número inventado.
    if (!/^\d{5,}$/.test(digits)) return "Número no disponible";
    // PPL-22: slice(-4) conserva los últimos cuatro dígitos y oculta el resto.
    return "•••• " + digits.slice(-4);
}

// PPL-22: Da formato al saldo en la moneda propia de esa cuenta.
function formatBalance(balance, currency) {
    // PPL-22: Un saldo inválido o sin moneda no debe confundirse con un saldo de cero.
    if (!Number.isFinite(balance) || typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
        return "Saldo no disponible";
    }
    // PPL-22: Muestra el código COP o USD para distinguir ambas monedas.
    return new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(balance);
}

// PPL-22: Construye una función que el dashboard llama al recibir cada respuesta de cuentas.
export function createAccountCardsRenderer(userId) {
    // PPL-22: La plantilla define el HTML común; la lista y el aviso son los elementos que cambian.
    const template = document.getElementById("dashboard-account-template");
    const list = document.getElementById("dashboard-account-list");
    const status = document.getElementById("dashboard-account-status");
    // PPL-22: Guarda el último resultado visible para no reconstruir las tarjetas en cada consulta.
    let previousState = "";

    return function renderAccounts(accounts) {
        // PPL-22: null indica una consulta fallida. Un arreglo vacío indica que no hay cuentas.
        const ownAccounts = accounts?.filter((account) => String(account.usuarioId) === String(userId));
        // PPL-22: Prepara solo los textos visibles de las tarjetas, sin guardar números completos en el DOM.
        const cards = ownAccounts?.map(({ tipo, numeroCuenta, saldo, moneda }) => ({
            type: accountTypes.get(tipo) ?? "Tipo de cuenta no disponible",
            number: maskAccountNumber(numeroCuenta),
            balance: formatBalance(saldo, moneda),
        }));
        // PPL-22: Compara los datos ya formateados para evitar cambios de DOM innecesarios.
        const nextState = JSON.stringify(cards ?? null);
        if (nextState === previousState) return;
        previousState = nextState;

        // PPL-22: Agrupa las tarjetas para añadirlas juntas al HTML.
        const fragment = document.createDocumentFragment();
        for (const card of cards ?? []) {
            // PPL-22: Clona el contenido de la plantilla para generar una tarjeta independiente.
            const item = template.content.cloneNode(true);
            // PPL-22: textContent inserta los valores como texto, sin interpretarlos como HTML.
            item.querySelector("[data-account-type]").textContent = card.type;
            item.querySelector("[data-account-number]").textContent = card.number;
            item.querySelector("[data-account-balance]").textContent = card.balance;
            fragment.append(item);
        }
        // PPL-22: Sustituye la lista anterior, incluidas las cuentas que ya no devuelve la API.
        list.replaceChildren(fragment);

        // PPL-22: Distingue una API que no respondió de una consulta válida sin cuentas.
        if (!cards) {
            status.textContent = "No se pudieron cargar las cuentas. Reintentando.";
        } else if (cards.length === 0) {
            status.textContent = "Aún no tienes cuentas.";
        } else {
            status.textContent = "";
        }
    };
}
