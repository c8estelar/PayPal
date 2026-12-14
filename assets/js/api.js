import { endpoints, API_URL } from "./config.js";
export async function indexUsuarios(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.usuarios}?${campo}=${encodeURIComponent(valor)}`,
        );
        if (!res.ok) {
            console.error(`[API] Error al buscar usuarios por "${campo}": GET ${endpoints.usuarios} respondió ${res.status} ${res.statusText}`);
            return [];
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo buscar usuarios por "${campo}" (sin conexión con la API o respuesta inválida):`, error);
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
        if (!res.ok) {
            console.error(`[API] Error al registrar el usuario: POST ${endpoints.usuarios} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("[API] No se pudo registrar el usuario (sin conexión con la API o respuesta inválida):", error);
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
        if (!res.ok) {
            console.error(`[API] Error al crear la cuenta: POST ${endpoints.cuentas} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("[API] No se pudo crear la cuenta (sin conexión con la API o respuesta inválida):", error);
        return null;
    }
}
export async function borrarCuenta(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.cuentas}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            console.error(`[API] Error al borrar la cuenta ${id}: DELETE ${endpoints.cuentas}/${id} respondió ${res.status} ${res.statusText}`);
            return false;
        }
        return true;
    } catch (error) {
        console.error(`[API] No se pudo borrar la cuenta ${id} (sin conexión con la API):`, error);
        return false;
    }
}
export async function borrarUsuario(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.usuarios}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            console.error(`[API] Error al borrar el usuario ${id}: DELETE ${endpoints.usuarios}/${id} respondió ${res.status} ${res.statusText}`);
            return false;
        }
        return true;
    } catch (error) {
        console.error(`[API] No se pudo borrar el usuario ${id} (sin conexión con la API):`, error);
        return false;
    }
}
export async function indexCuentaUsuario(usuarioId) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.cuentas}?usuarioId=${encodeURIComponent(usuarioId)}`,
        );
        if (!res.ok) {
            console.error(`[API] Error al buscar las cuentas del usuario ${usuarioId}: GET ${endpoints.cuentas} respondió ${res.status} ${res.statusText}`);
            return [];
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo buscar las cuentas del usuario ${usuarioId} (sin conexión con la API o respuesta inválida):`, error);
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
        if (!res.ok) {
            console.error(`[API] Error al actualizar el saldo de la cuenta ${id}: PATCH ${endpoints.cuentas}/${id} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo actualizar el saldo de la cuenta ${id} (sin conexión con la API o respuesta inválida):`, error);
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
        console.error(`[API] Error al actualizar el usuario ${id}: PATCH ${endpoints.usuarios}/${id} respondió ${res.status} ${res.statusText}`);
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
        console.error(`[API] Error al actualizar la cuenta ${id}: PATCH ${endpoints.cuentas}/${id} respondió ${res.status} ${res.statusText}`);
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
        if (!res.ok) {
            console.error(`[API] Error al registrar la transacción (${transaccion.tipo}): POST ${endpoints.transacciones} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo registrar la transacción (${transaccion.tipo}) (sin conexión con la API o respuesta inválida):`, error);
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
            throw new Error(`La API de cuentas respondió ${res.status} ${res.statusText}.`);
        const data = await res.json();
        if (!Array.isArray(data))
            throw new Error("La respuesta de cuentas no es un arreglo.");
        return data;
    } catch (error) {
        if (error.name === "TimeoutError") {
            console.error(`[API] Error al buscar cuentas por "${campo}": la API tardó más de 4 segundos en responder.`, error);
        } else {
            console.error(`[API] Error al buscar cuentas por "${campo}": GET ${endpoints.cuentas} falló.`, error);
        }
        return null;
    }
}
export async function indexTransacciones(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.transacciones}?${campo}=${encodeURIComponent(valor)}`,
        );
        if (!res.ok) {
            console.error(`[API] Error al buscar transacciones por "${campo}": GET ${endpoints.transacciones} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo buscar transacciones por "${campo}" (sin conexión con la API o respuesta inválida):`, error);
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
        if (!res.ok) {
            console.error(`[API] Error al cambiar el estado de la cuenta ${id} a "${nuevoEstado}": PATCH ${endpoints.cuentas}/${id} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo cambiar el estado de la cuenta ${id} (sin conexión con la API o respuesta inválida):`, error);
        return null;
    }
}
export async function indexBolsillos(campo, valor) {
    try {
        const res = await fetch(
            `${API_URL}${endpoints.bolsillos}?${campo}=${encodeURIComponent(valor)}`,
            { cache: "no-store" },
        );
        if (!res.ok) {
            console.error(`[API] Error al buscar bolsillos por "${campo}": GET ${endpoints.bolsillos} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo buscar bolsillos por "${campo}" (sin conexión con la API o respuesta inválida):`, error);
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
        if (!res.ok) {
            console.error(`[API] Error al crear el bolsillo: POST ${endpoints.bolsillos} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("[API] No se pudo crear el bolsillo (sin conexión con la API o respuesta inválida):", error);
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
        if (!res.ok) {
            console.error(`[API] Error al actualizar el bolsillo ${id}: PATCH ${endpoints.bolsillos}/${id} respondió ${res.status} ${res.statusText}`);
            return null;
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`[API] No se pudo actualizar el bolsillo ${id} (sin conexión con la API o respuesta inválida):`, error);
        return null;
    }
}
export async function borrarBolsillo(id) {
    try {
        const res = await fetch(`${API_URL}${endpoints.bolsillos}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            console.error(`[API] Error al borrar el bolsillo ${id}: DELETE ${endpoints.bolsillos}/${id} respondió ${res.status} ${res.statusText}`);
            return false;
        }
        return true;
    } catch (error) {
        console.error(`[API] No se pudo borrar el bolsillo ${id} (sin conexión con la API):`, error);
        return false;
    }
}
