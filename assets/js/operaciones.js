import { showValidationError, confirmAlert, successMovement } from "./Alerts.js";
import { actualizarSaldo, crearTransaccion } from "./api.js";

export async function pedirDatosDeposito() {
    const { value: formValues } = await Swal.fire({
        title: "Depositar a tu cuenta",
        html:
            '<div><label for="monto">monto</label><input type="number" name="monto" id="monto"></div>' +
            '<div><label for="descripcion">Descripcion</label><textarea name="descripcion" id="descripcion"></textarea></div>',
        focusConfirm: false,
        preConfirm: () => {
            return {
                monto: document.getElementById("monto").value,
                descripcion: document.getElementById("descripcion").value,
            };
        },
    });
    if (formValues) {
        return formValues;
    }
}
function armarDeposito(cuentaId, monto, moneda,  fecha, descripcion){
    return {
        cuentaId : cuentaId,
        tipo : "deposito",
        monto: monto,
        moneda : moneda,
        fecha : fecha,
        estado : "completada",
        descripcion: descripcion
    }   
}

export async function depositarSaldo(cuentaActual) {
    const datos = await pedirDatosDeposito();
    if (!datos) return
    if(datos.monto === "") return showValidationError("Ingresa un monto")
    datos.monto = Number(datos.monto);
    if(!Number.isFinite(datos.monto)) return showValidationError("El monto debe ser un numero")
    if (datos.monto <= 0) return showValidationError("El monto debe ser mayor a cero");
    const confirmacion = await confirmAlert(datos.monto, cuentaActual.moneda, cuentaActual.tipo)
    if (!confirmacion) return
    const nuevoSaldo = cuentaActual.saldo + datos.monto
    const cuentaActualizada = await actualizarSaldo(cuentaActual.id, nuevoSaldo)
    if (cuentaActualizada === null) return showValidationError("no se pudo realizar la actualizacion");
    const fechaDeposito = new Date().toISOString()
    const transaccion = armarDeposito(cuentaActual.id,datos.monto, cuentaActual.moneda ,fechaDeposito,datos.descripcion)
    const Enviartransaccion = await crearTransaccion(transaccion)
    if (Enviartransaccion === null) return showValidationError("no se pudo realizar la transaccion")
    successMovement()
    return cuentaActualizada
}
