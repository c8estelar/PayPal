import { showValidationError } from "./Alerts.js";
import { actualizarSaldo, crearTransaccion } from "./api.js";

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
async function confirmAlert(datos) {
    Swal.fire({
        title: "Confirmacion",
        text: `Deseas transferir: ${datos} confirmar?`,
        icon: "success",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "success",
    });const result = await swal.fire()
    };
export async function depositarSaldo() {
    const datos = await pedirDatosDeposito();
    if (!datos) return
    if(datos.monto === "") return showValidationError("Ingresa un monto")
    datos.monto = Number(datos.monto);
    if(!Number.isFinite(datos.monto)) return showValidationError("El monto debe ser un numero")
    if (datos.monto <= 0) return showValidationError("El monto debe ser mayor a cero");
    console.log(datos);
    await confirmAlert(datos.monto)
    // const cuenta = await actualizarSaldo(id, nuevoSaldo)
    // if (cuenta === null) error
    // transaccion = armarDeposito()
    // const Enviartransaccion = await crearTransaccion(transaccion)
}
