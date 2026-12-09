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
