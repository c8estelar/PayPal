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
        if (!res.ok) return false;
        return true;
    } catch (error) {
        console.error("Error en DELETE:", error);
        return false;
    }
}
export async function borrarUsuario(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) return false;
        return true;
    } catch (error) {
        console.error("Error en DELETE:", error);
        return false;
    }
}
export async function indexCuentaUsuario(usuarioId) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.cuentas}?usuarioId=${encodeURIComponent(usuarioId)}`,
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error al indexar: ", error);
        return [];
    }
}
export async function actualizarSaldo(id, nuevoSaldo) {
    try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                saldo: nuevoSaldo,
            }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en PATCH:", error);
        return null;
    }
}
export async function actualizarUsuario(id, cambios) {
    const res = await fetch(
        `${API_URL}${endpoints.usuarios}/${encodeURIComponent(id)}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cambios),
        },
    );
    if (!res.ok) {
        throw new Error(`No se pudo actualizar el usuario (HTTP ${res.status}).`);
    }
    if (res.status === 204) return null;
    return await res.json();
}
export async function actualizarCuenta(id, cambios) {
    const res = await fetch(
        `${API_URL}${endpoints.cuentas}/${encodeURIComponent(id)}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cambios),
        },
    );
    if (!res.ok) {
        throw new Error(`No se pudo actualizar la cuenta (HTTP ${res.status}).`);
    }
    if (res.status === 204) return null;
    return await res.json();
}
export async function crearTransaccion(transaccion) {
    try {
        const res = await fetch(`${API_URL}${endpoints.transacciones}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(transaccion),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en POST:", error);
        return null;
    }
}

export async function indexCuentas(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.cuentas}?${campo}=${encodeURIComponent(valor)}`,
            {
                cache: "no-store",
                signal: AbortSignal.timeout(4000),
            },
        );
        if (!res.ok)
            throw new Error("La API de cuentas no respondió correctamente.");
        const data = await res.json();
        if (!Array.isArray(data))
            throw new Error("La respuesta de cuentas no es un arreglo.");
        return data;
    } catch (error) {
        console.error("Error en GET:", error);
        return null;
    }
}
export async function indexTransacciones(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.transacciones}?${campo}=${encodeURIComponent(valor)}`,
        );
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error al indexar: ", error);
        return null;
    }
}
export async function indexMovimientos(cuentas) {
    const listaTransacciones = [];
    for (const cuenta of cuentas) {
        const transaccionesCargadas = await indexTransacciones(
            "cuentaId",
            cuenta.id,
        );
        const transferenciasCargadas = await indexTransacciones(
            "cuentaDestinoId",
            cuenta.id,
        );

        listaTransacciones.push(
            ...(transaccionesCargadas ?? []),
            ...(transferenciasCargadas ?? []),
        );
    }

    const listaOrdenada = listaTransacciones.filter(
        (transaccion, posicion) =>
            listaTransacciones.findIndex(
                (trans) => trans.id === transaccion.id,
            ) === posicion,
    );

    return listaOrdenada.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}
export async function actualizarEstado(id, nuevoEstado) {
    try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                estado: nuevoEstado,
            }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en PATCH:", error);
        return null;
    }
}
export async function indexBolsillos(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.bolsillos}?${campo}=${encodeURIComponent(valor)}`,
            { cache: "no-store" },
        );
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error al indexar: ", error);
        return null;
    }
}
export async function crearBolsillo(bolsillo) {
    try {
        const res = await fetch(`${API_URL}${endpoints.bolsillos}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(bolsillo),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en POST:", error);
        return null;
    }
}
export async function actualizarBolsillo(id, cambios) {
    try {
        const res = await fetch(`${API_URL}${endpoints.bolsillos}/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cambios),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en PATCH:", error);
        return null;
    }
}
export async function borrarBolsillo(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.bolsillos}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) return false;
        return true;
    } catch (error) {
        console.error("Error en DELETE:", error);
        return false;
    }
}
