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
export async function registrarUsuarios() {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(Usuarios),
        });
        const data = await res.json();
    } catch (error) {
        console.error("Error en POST:", error);
    }
}
export async function crearCuentas(cuenta) {
        try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cuenta),
        });
        const data = await res.json();
    } catch (error) {
        console.error("Error en POST:", error);
    }
    
}
export async function borrarCuentas(id) {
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

