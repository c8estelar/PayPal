import { showValidationError, confirmAlert, successMovement } from "./Alerts.js";
import { actualizarSaldo, crearTransaccion, indexCuentaUsuario } from "./api.js";

export async function pedirDatosDeposito() {
    const { value: formValues } = await Swal.fire({
        title: "Depositar a tu cuenta",
        html:
            '<div><label for="tipo">Cuenta destino</label><select name="tipo" id="tipo"><option value="ahorros">ahorros</option><option value="corriente">corriente</option></select></div>' +
            '<div><label for="monto">monto</label><input type="number" name="monto" id="monto"></div>' +
            '<div><label for="descripcion">Descripcion</label><textarea name="descripcion" id="descripcion"></textarea></div>',
        focusConfirm: false,
        preConfirm: () => {
            return {
                cuenta: document.getElementById("tipo").value,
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

export async function depositarSaldo(validUserSession) {
    const datos = await pedirDatosDeposito();
    if (!datos) return
    if(datos.monto === "") return showValidationError("Ingresa un monto")
    datos.monto = Number(datos.monto);
    if(!Number.isFinite(datos.monto)) return showValidationError("El monto debe ser un numero")
    if (datos.monto <= 0) return showValidationError("El monto debe ser mayor a cero");
    const usuarioId = validUserSession.id
    const cuentasUsuario = await indexCuentaUsuario(usuarioId)
    const cuentaDondeTransfiere = cuentasUsuario.find((cuenta) => cuenta.tipo === datos.cuenta)
    if(!cuentaDondeTransfiere) return showValidationError(`No tienes una cuenta ${datos.cuenta}`)
    const confirmacion = await confirmAlert(datos.monto, cuentaDondeTransfiere.moneda, cuentaDondeTransfiere.tipo)
    if (!confirmacion) return
    const nuevoSaldo = cuentaDondeTransfiere.saldo + datos.monto
    const cuentaActualizada = await actualizarSaldo(cuentaDondeTransfiere.id, nuevoSaldo)
    if (cuentaActualizada === null) return showValidationError("no se pudo realizar la actualizacion");
    const fechaDeposito = new Date().toISOString()
    const transaccion = armarDeposito(cuentaDondeTransfiere.id,datos.monto, cuentaDondeTransfiere.moneda ,fechaDeposito,datos.descripcion)
    const Enviartransaccion = await crearTransaccion(transaccion)
    if (Enviartransaccion === null) return showValidationError("no se pudo realizar la transaccion")
    successMovement()
    return Enviartransaccion
}
