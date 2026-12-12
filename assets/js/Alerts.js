import { SESSION_KEY } from "./config.js";
export function showValidationError(message) {
    Swal.fire({
        icon: "warning",
        title: "Revisa tus datos",
        text: message,
        confirmButtonText: "Entendido",
    });
}
export function userAlert() {
    Swal.fire(
        "Usuario no encontrado",
        "Su correo o contraseña no es correcta intente de nuevo",
        "error",
    );
}
export async function confirmAlert(monto, tipoMoneda, tipoCuenta) {
    const result = await Swal.fire({
        title: "Confirmacion",
        text: `Vas a depositar ${monto} ${tipoMoneda} en tu cuenta ${tipoCuenta}. ¿Deseas continuar?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si, depositar",
        cancelButtonText: "Cancelar",
    });
    return result.isConfirmed;
}
export async function confirmAlertRetiro(monto, tipoMoneda, tipoCuenta) {
    const result = await Swal.fire({
        title: "Confirmacion",
        text: `Vas a retirar ${monto} ${tipoMoneda} en tu cuenta ${tipoCuenta}. ¿Deseas continuar?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si, retirar",
        cancelButtonText: "Cancelar",
    });
    return result.isConfirmed;
}
export function successMovement() {
    Swal.fire("Operación exitosa!",
        "Todo salio bien",
        "success");
}
export function logoutAlert() {
    Swal.fire({
        title: "Cerrar sesión",
        text: "¿Seguro que quieres cerrar tu sesión de PayPal?",
        icon: "question",
        iconColor: "#0070e0",
        showCancelButton: true,
        confirmButtonText: "Cerrar sesión",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        focusCancel: true,
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            title: "!text-paypal-dark !text-2xl font-display",
            htmlContainer: "!text-paypal-text !text-base",
            actions: "gap-3",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
            cancelButton:
                "rounded-full border border-paypal-primary px-6 py-2 font-semibold text-paypal-primary transition-colors hover:bg-paypal-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
    }).then((result) => {
        if (result.isConfirmed) {
            sessionStorage.removeItem(SESSION_KEY);
            window.location.replace("./index.html");
        }
    });
}
