import { endpoints, API_URL } from "./config.js";
export async function indexUsuarios(campo, valor) {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}?${campo}=${encodeURIComponent(valor)}`);
        if (!res.ok) return [];
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error al indexar: ", error);
        return [];
    }
}
