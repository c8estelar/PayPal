import { SESSION_KEY } from "./config.js";

// Estilo compartido para las alertas que se arman fuera de este archivo:
// Swal.fire({ ...estiloPaypal, title: "...", ... })
export const estiloPaypal = {
    iconColor: "#0070e0",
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
};

export function showValidationError(message) {
    Swal.fire({
        icon: "warning",
        title: "Revisa tus datos",
        text: message,
        confirmButtonText: "Entendido",
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            title: "!text-paypal-dark !text-2xl font-display",
            htmlContainer: "!text-paypal-text !text-base",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
    });
}
export function userAlert() {
    Swal.fire({
        icon: "error",
        title: "Usuario no encontrado",
        text: "Tu correo o contraseña no son correctos. Intenta de nuevo.",
        confirmButtonText: "Entendido",
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            title: "!text-paypal-dark !text-2xl font-display",
            htmlContainer: "!text-paypal-text !text-base",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
    });
}
export async function confirmAlert(monto, tipoMoneda, tipoCuenta) {
    const result = await Swal.fire({
        title: "Confirma tu depósito",
        text: `Vas a depositar ${monto.toLocaleString("es-CO")} ${tipoMoneda} en tu cuenta ${tipoCuenta}. ¿Deseas continuar?`,
        icon: "question",
        iconColor: "#0070e0",
        showCancelButton: true,
        confirmButtonText: "Sí, depositar",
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
    });
    return result.isConfirmed;
}
export async function confirmAlertRetiro(monto, tipoMoneda, tipoCuenta) {
    const result = await Swal.fire({
        title: "Confirma tu retiro",
        text: `Vas a retirar ${monto.toLocaleString("es-CO")} ${tipoMoneda} de tu cuenta ${tipoCuenta}. ¿Deseas continuar?`,
        icon: "question",
        iconColor: "#0070e0",
        showCancelButton: true,
        confirmButtonText: "Sí, retirar",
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
    });
    return result.isConfirmed;
}
export function successMovement() {
    Swal.fire({
        title: "¡Operación exitosa!",
        text: "Todo salió bien",
        icon: "success",
        iconColor: "#0070e0",
        confirmButtonText: "Listo",
        buttonsStyling: false,
        customClass: {
            popup: "!rounded-2xl !p-6 font-body",
            title: "!text-paypal-dark !text-2xl font-display",
            htmlContainer: "!text-paypal-text !text-base",
            confirmButton:
                "rounded-full bg-paypal-primary px-6 py-2 font-semibold text-white transition-colors hover:bg-paypal-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paypal-primary",
        },
    });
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
            window.location.replace("./login.html");
        }
    });
}
