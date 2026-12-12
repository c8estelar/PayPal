import { crearCuenta } from "./api.js"
import { accountTypes } from "./dashboard-accounts.js"
import { estiloPaypal } from "./Alerts.js"
export function tipoFaltante(cuentas){
    const cuentasDisponibles = ["ahorros", "corriente"]
    return cuentasDisponibles.find((cuentaD) => !cuentas.some((cuenta)=> cuenta.tipo === cuentaD))
}
function siguienteNumeroCuenta(tipo){
    const key = `accountNumber_${tipo}`;
    const lastNumber = Number(localStorage.getItem(key) || "0");
    const nextNumber = lastNumber + 1;

    localStorage.setItem(key, String(nextNumber));
    return nextNumber;
}
export async function abrirCuenta(usuarioId, tipo) {
    const nombre = accountTypes.get(tipo)
    const result = await Swal.fire({
                ...estiloPaypal,
                title: `¿Abrir tu ${nombre.toLowerCase()}?`,
                text: "Empezará con saldo COP 0.",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Sí, confirmar",
                cancelButtonText: "Cancelar",
                reverseButtons: true,
                focusCancel: true,
            });
            if (!result.isConfirmed) return null;
    const cuentaNueva = {
        id: crypto.randomUUID(),
        usuarioId: usuarioId,
        tipo: tipo,
        nombreCuenta: nombre,
        numeroCuenta: siguienteNumeroCuenta(tipo),
        moneda: "COP",
        saldo: 0,
        estado: "activa",
        fechaCreacion: new Date().toISOString(),
    }
    return await crearCuenta(cuentaNueva)
}