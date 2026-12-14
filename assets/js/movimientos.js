export function direccionMovimiento(movimiento, cuentas) {
    if (movimiento.tipo === "deposito") return "entrada";
    if (movimiento.tipo === "retiro") return "salida";
    const pertenece = (id) => cuentas.some((cuenta) => String(cuenta.id) === String(id));
    const origenPropio = pertenece(movimiento.cuentaId);
    const destinoPropio = pertenece(movimiento.cuentaDestinoId);
    if (origenPropio && destinoPropio) return "interno";
    return destinoPropio ? "entrada" : "salida";
}

export function coincideCuentaMovimiento(movimiento, cuentas, tipo) {
    return tipo === "" || cuentas.some((cuenta) => cuenta.tipo === tipo &&
        [movimiento.cuentaId, movimiento.cuentaDestinoId].some((id) => String(id) === String(cuenta.id)));
}
