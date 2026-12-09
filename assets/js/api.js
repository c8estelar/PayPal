import { endpoints, API_URL } from "./config.js";
export async function indexUsuarios(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.usuarios}?${campo}=${encodeURIComponent(valor)}`,
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error al indexar: ", error);
        return [];
    }
}
export async function registrarUsuario(usuario) {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(usuario),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en POST:", error);
        return null;
    }
}
export async function crearCuenta(cuenta) {
    try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cuenta),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en POST:", error);
        return null;
    }
}
export async function borrarCuenta(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}/${id}`, {
            method: "DELETE",
        });
    } catch (error) {
        console.error("Error en POST:", error);
    }
}
export async function borrarUsuarios(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}/${id}`, {
            method: "DELETE",
        });
    } catch (error) {
        console.error("Error en POST:", error);
    }
}

const url = new URL(endpoints.cuentas, API_URL);
export async function refresh() {
        try {
            const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
            if (!response.ok) throw new Error("La API de cuentas no respondió correctamente.");
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("La respuesta de cuentas no es un arreglo.");
            return data
        } catch {
            const message = "No se pudo actualizar el saldo. Reintentando…";
            if (output.textContent !== message) output.textContent = message;
        }
}