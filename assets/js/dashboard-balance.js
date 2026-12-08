// PPL-21: Saldo total consolidado | Rama: PPL-21-Saldo-total-consolidado.
// PPL-21: Reutiliza la dirección de la API y la ruta de cuentas del proyecto.
import { API_URL, endpoints } from "./config.js";

// PPL-21: Espera 5 segundos desde que termina cada intento.
const REFRESH_DELAY = 5000;

// PPL-21: Recibe el ID del usuario y el elemento donde se mostrará su saldo.
// PPL-22: El tercer argumento es opcional y permite renderizar las tarjetas con esta consulta.
export function startDashboardBalance(userId, output, onAccounts) {
    // PPL-21: `== null` cubre `null` y `undefined`; la segunda condición detecta un ID vacío.
    if (userId == null || userId === "") {
        // PPL-21: Muestra un aviso y sale antes de consultar la API sin un usuario.
        output.textContent = "No se pudo identificar al usuario.";
        // PPL-22: Evita dejar las tarjetas en carga si no hay un ID de usuario.
        onAccounts?.(null);
        return;
    }

    // PPL-21: Combina la dirección de la API con la ruta `/cuentas`.
    const url = new URL(endpoints.cuentas, API_URL);
    // PPL-21: Envía `usuarioId` como parámetro para pedir solo las cuentas de la sesión.
    url.searchParams.set("usuarioId", userId);

    // PPL-21: Cada consulta vuelve a calcular el total desde cero con los datos más recientes.
    async function refresh() {
        // PPL-22: null distingue una consulta fallida de una respuesta vacía.
        let accounts = null;
        try {
            // PPL-21: `await` espera la respuesta sin bloquear la página. `no-store` evita usar la caché y la señal cancela la petición tras 4 segundos.
            const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
            // PPL-21: `fetch` puede devolver un 404 o 500 sin lanzar un error. `throw` manda esos casos a `catch` en vez de tratarlos como un saldo cero.
            if (!response.ok) throw new Error("La API de cuentas no respondió correctamente.");
            // PPL-21: Lee el cuerpo JSON de la respuesta; se espera un arreglo de cuentas.
            const data = await response.json();
            // PPL-22: Solo entrega a las tarjetas una respuesta que sea un arreglo.
            if (!Array.isArray(data)) throw new Error("La respuesta de cuentas no es un arreglo.");
            accounts = data;
            // PPL-21: El `Map` guarda un total por código de moneda. Así no se suman COP y USD entre sí.
            const totalsByCurrency = new Map();

            // PPL-21: Recorre las cuentas recibidas para acumular sus saldos.
            for (const account of accounts) {
                // PPL-21: Convierte ambos IDs a texto para que, por ejemplo, 7 y "7" se comparen igual. `continue` salta la cuenta si pertenece a otro usuario.
                if (String(account.usuarioId) !== String(userId)) continue;
                // PPL-21: Extrae los campos `moneda` y `saldo` de la cuenta actual.
                const { moneda, saldo } = account;
                // PPL-21: La expresión regular exige tres letras mayúsculas; `Number.isFinite` rechaza textos y valores no finitos. Si falla alguna validación, no se muestra un total parcial.
                if (!/^[A-Z]{3}$/.test(moneda) || !Number.isFinite(saldo)) throw new Error("Saldo o moneda inválidos.");
                // PPL-21: Convierte el saldo a centavos antes de sumar: 10,25 pasa a 1025. Sumar enteros evita acumular imprecisiones de los decimales.
                const cents = Math.round(saldo * 100);
                // PPL-21: `get` lee el total anterior y `?? 0` usa cero si la moneda aún no existe. `set` guarda ese total más los centavos de la cuenta.
                totalsByCurrency.set(moneda, (totalsByCurrency.get(moneda) ?? 0) + cents);
            }

            // PPL-21: `[...totalsByCurrency]` crea pares `[moneda, total]`. `sort` toma la moneda de cada par y la ordena por código para mantener el mismo orden en pantalla.
            const sortedTotals = [...totalsByCurrency].sort(([first], [second]) => first.localeCompare(second));
            // PPL-21: `map` transforma cada par `[moneda, centavos]` en un texto para mostrar.
            const amounts = sortedTotals.map(([currency, cents]) => (
                // PPL-21: Divide entre 100 para recuperar el monto en unidades y lo formatea para Colombia con el código de moneda visible.
                new Intl.NumberFormat("es-CO", { style: "currency", currency, currencyDisplay: "code" }).format(cents / 100)
            ));
            // PPL-21: Si hay totales, `join` los separa con un punto medio. Si no hay cuentas, muestra un aviso distinto de un saldo de cero.
            const message = amounts.length ? amounts.join(" · ") : "Aún no tienes cuentas.";
            // PPL-21: Solo cambia el texto cuando el resultado es distinto, para no repetir los anuncios del lector de pantalla.
            if (output.textContent !== message) output.textContent = message;
        } catch {
            // PPL-21: Si falla la consulta o el cálculo, muestra un aviso en vez de un total que no se pudo comprobar.
            const message = "No se pudo actualizar el saldo. Reintentando…";
            if (output.textContent !== message) output.textContent = message;
        } finally {
            // PPL-21: `finally` se ejecuta tanto si la consulta tuvo éxito como si falló. `setTimeout` agenda el siguiente intento sin solapar peticiones.
            setTimeout(refresh, REFRESH_DELAY);
            // PPL-22: Envía el resultado a las tarjetas; ?. permite omitir el renderizador.
            onAccounts?.(accounts);
        }
    }

    // PPL-21: Consulta el saldo al abrir el dashboard sin esperar al primer intervalo.
    refresh();
}
