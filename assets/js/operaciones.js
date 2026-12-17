import { showValidationError, confirmAlert,confirmAlertRetiro } from "./Alerts.js";
import { actualizarSaldo, crearTransaccion } from "./api.js";
import { accountTypes } from "./dashboard-accounts.js";
import { mostrarComprobante } from "./comprobante.js";

export function formatearMonto(inputMonto){
    let montoNormalizado = inputMonto.value.replace(/\D/g, "")
    if(montoNormalizado === ""){
        inputMonto.value= ""
        return 
    } 
        montoNormalizado = Number(montoNormalizado)
        const montoFormateado = new Intl.NumberFormat("es-CO").format(montoNormalizado)
        inputMonto.value = montoFormateado;
}
export async function pedirDatosDeposito() {
    const { value: formValues } = await Swal.fire({
        title: "Depositar a tu cuenta",
        imageUrl: "../assets/img/depositar.svg",
        imageWidth: 64,
        imageHeight: 64,
        imageAlt: "",
        html: `
            <div class="mt-2 flex flex-col gap-5 text-left">
                <div class="flex flex-col gap-2">
                    <label for="monto" class="text-sm font-semibold text-paypal-text">Monto</label>
                    <input type="text" name="monto" id="monto" inputmode="numeric" placeholder="0"
                        class="w-full rounded-xl border border-paypal-border bg-paypal-surface px-4 py-3 text-2xl text-paypal-text outline-none transition-colors placeholder:text-paypal-muted focus:border-paypal-primary focus:ring-1 focus:ring-paypal-primary">
                </div>
                <div class="flex flex-col gap-2">
                    <label for="descripcion" class="text-sm font-semibold text-paypal-text">
                        Descripción <span class="font-normal text-paypal-muted">(opcional)</span>
                    </label>
                    <textarea name="descripcion" id="descripcion" rows="3" placeholder="Ej.: Ahorro del mes"
                        class="w-full resize-none rounded-xl border border-paypal-border bg-paypal-surface px-4 py-3 text-base text-paypal-text outline-none transition-colors placeholder:text-paypal-muted focus:border-paypal-primary focus:ring-1 focus:ring-paypal-primary"></textarea>
                </div>
            </div>`,
        showCancelButton: true,
        confirmButtonText: "Continuar",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            image: "!mb-0 !mt-2 rounded-full bg-paypal-background p-3",
            title: "!text-paypal-heading !text-2xl font-display",
            htmlContainer: "!mx-0 !text-paypal-text !text-base",
            actions: "gap-3",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
            cancelButton:
                "rounded-full border border-paypal-primary px-6 py-2 font-semibold text-paypal-link transition-colors hover:bg-paypal-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
        focusConfirm: false,
        didOpen: () =>{
            const inputMonto = document.getElementById("monto")
            inputMonto.focus()
            inputMonto.addEventListener("input", ()=>{
                formatearMonto(inputMonto)
            })
            
        },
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
export async function pedirDatosRetiro() {
    const { value: formValues } = await Swal.fire({
        title: "Retirar desde tu cuenta",
        imageUrl: "../assets/img/retirar.svg",
        imageWidth: 64,
        imageHeight: 64,
        imageAlt: "",
        html: `
            <div class="mt-2 flex flex-col gap-5 text-left">
                <div class="flex flex-col gap-2">
                    <label for="monto" class="text-sm font-semibold text-paypal-text">Monto</label>
                    <input type="text" name="monto" id="monto" inputmode="numeric" placeholder="0"
                        class="w-full rounded-xl border border-paypal-border bg-paypal-surface px-4 py-3 text-2xl text-paypal-text outline-none transition-colors placeholder:text-paypal-muted focus:border-paypal-primary focus:ring-1 focus:ring-paypal-primary">
                </div>
            </div>`,
        showCancelButton: true,
        confirmButtonText: "Continuar",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            image: "!mb-0 !mt-2 rounded-full bg-paypal-background p-3",
            title: "!text-paypal-heading !text-2xl font-display",
            htmlContainer: "!mx-0 !text-paypal-text !text-base",
            actions: "gap-3",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
            cancelButton:
                "rounded-full border border-paypal-primary px-6 py-2 font-semibold text-paypal-link transition-colors hover:bg-paypal-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
        focusConfirm: false,
        didOpen: () =>{
            const inputMonto = document.getElementById("monto")
            inputMonto.focus()
            inputMonto.addEventListener("input", ()=>{
                formatearMonto(inputMonto)
            })
        },
        preConfirm: () => {
            return {
                monto: document.getElementById("monto").value,
            };
        },
    });
    if (formValues) {
        return formValues;
    }
}
function armarRetiro(cuentaId, monto, moneda,  fecha){
    return {
        cuentaId : cuentaId,
        tipo : "retiro",
        monto: monto,
        moneda : moneda,
        fecha : fecha,
        estado : "completada",
    }   
}
export async function retirarSaldo(cuentaActual) {
    const datos = await pedirDatosRetiro();
    if (!datos) return
    datos.monto = datos.monto.replace(/\D/g,"")
    if(datos.monto === "") return showValidationError("Ingresa un monto")
    datos.monto = Number(datos.monto);
    if(!Number.isFinite(datos.monto)) return showValidationError("El monto debe ser un numero")
    if (datos.monto <= 0) return showValidationError("El monto debe ser mayor a cero");
    if(datos.monto>cuentaActual.saldo)return showValidationError("Saldo insuficiente para retirar")
    const confirmacion = await confirmAlertRetiro(datos.monto, cuentaActual.moneda, accountTypes.get(cuentaActual.tipo))
    if (!confirmacion) return
    const nuevoSaldo = cuentaActual.saldo - datos.monto
    const cuentaActualizada = await actualizarSaldo(cuentaActual.id, nuevoSaldo)
    if (cuentaActualizada === null) return showValidationError("no se pudo realizar la actualizacion");
    const fechaRetiro = new Date().toISOString()
    const transaccion = armarRetiro(cuentaActual.id,datos.monto, cuentaActual.moneda ,fechaRetiro)
    const Enviartransaccion = await crearTransaccion(transaccion)
    if (Enviartransaccion === null) return showValidationError("no se pudo realizar la transaccion")
    mostrarComprobante(Enviartransaccion, [cuentaActualizada], true)
    return cuentaActualizada
}
function armarDeposito(cuentaId, monto, moneda,  fecha, descripcion){
    return {
        cuentaId : cuentaId,
        cuentaDestinoId : cuentaId,
        tipo : "deposito",
        monto : monto,
        moneda : moneda,
        fecha : fecha,
        estado : "completada",
        descripcion: descripcion
    }   
}

export async function depositarSaldo(cuentaActual) {
    const datos = await pedirDatosDeposito();
    if (!datos) return
    datos.monto = datos.monto.replace(/\D/g, "")
    if(datos.monto === "") return showValidationError("Ingresa un monto")
    datos.monto = Number(datos.monto);
    if(!Number.isFinite(datos.monto)) return showValidationError("El monto debe ser un numero")
    if (datos.monto <= 0) return showValidationError("El monto debe ser mayor a cero");
    const confirmacion = await confirmAlert(datos.monto, cuentaActual.moneda, accountTypes.get(cuentaActual.tipo))
    if (!confirmacion) return
    const nuevoSaldo = cuentaActual.saldo + datos.monto
    const cuentaActualizada = await actualizarSaldo(cuentaActual.id, nuevoSaldo)
    if (cuentaActualizada === null) return showValidationError("no se pudo realizar la actualizacion");
    const fechaDeposito = new Date().toISOString()
    const transaccion = armarDeposito(cuentaActual.id,datos.monto, cuentaActual.moneda ,fechaDeposito,datos.descripcion)
    const Enviartransaccion = await crearTransaccion(transaccion)
    if (Enviartransaccion === null) return showValidationError("no se pudo realizar la transaccion")
    mostrarComprobante(Enviartransaccion, [cuentaActualizada], true)
    return cuentaActualizada
}
