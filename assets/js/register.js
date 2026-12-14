import { SESSION_KEY } from "./config.js";
import { formSteps, showSteps } from "./steps.js";
import { showValidationError, estiloPaypal } from "./Alerts.js";
import { userFields, validateUserStep, createUserObject } from "./userRegister.js";
import {
    initAccountSelection,
    hasSelectedAccount,
    createAccountObject,
} from "./accountRegister.js";
import { registrarUsuario, crearCuenta } from "./api.js";

const regisForm = document.getElementById("regisForm");
const passwordField = document.getElementById("password")
const toggler = document.getElementById("toggle-password")
const togglerIcon = document.getElementById("toggle-password-icon")
toggler.addEventListener('click', (event)=>{
    if(passwordField.type === "password"){
        passwordField.type = "text"
        toggler.setAttribute("aria-pressed", "true")
        toggler.setAttribute("aria-label", "Ocultar contraseña")
        togglerIcon.src = "../assets/img/eye_show.svg"
    }
    else{
        passwordField.type = "password"
        toggler.setAttribute("aria-pressed", "false")
        toggler.setAttribute("aria-label", "Mostrar contraseña")
        togglerIcon.src = "../assets/img/eye.svg"
    }
})
const fields = [
    document.getElementById("email"),
    document.getElementById("name"),
    document.getElementById("date"),
    document.getElementById("document"),
    document.getElementById("number"),
    document.getElementById("password"),
];

// ==========================================
// SELECCIÓN DE CUENTA
// ==========================================

const accountButtons = document.querySelectorAll("[data-account]");
const accountCards = document.querySelectorAll("[data-account-card]");
const accountInput = document.getElementById("accountType");
const accountNumberInput = document.getElementById("accountNumber");

let selectedAccount = null;

// ==========================================
// AMPLIAR EL FORMULARIO EN EL ÚLTIMO PASO
// ==========================================

const sections = document.querySelectorAll("[data-step]");
const formContainer = document.getElementById("formContainer");

// Ruta de destino de la página de inicio de la cuenta
const ACCOUNT_HOME_URL = "./dashboard.html";

const observer = new MutationObserver(() => {
    const lastSection = sections[sections.length - 1];
    const isAccountStep = !lastSection.classList.contains("hidden");

    formContainer.classList.toggle("max-w-5xl", isAccountStep);
    formContainer.classList.toggle("max-w-md", !isAccountStep);
});

sections.forEach((section) => {
    observer.observe(section, {
        attributes: true,
        attributeFilter: ["class"],
    });
});

formSteps((step) => {
    if (step < userFields.length) {
        const error = validateUserStep(step);
        if (error) {
            showValidationError(error);
            return false;
        }
        return true;
    }

    if (!hasSelectedAccount()) {
        showValidationError("Debes seleccionar y confirmar un tipo de cuenta.");
        return false;
    }

    return true;
});

initAccountSelection();
async function showAccountCreatedModal(usuario, cuenta) {
    const result = await Swal.fire({
        ...estiloPaypal,
        title: "¡Cuenta creada con éxito!",
        icon: "success",
        width: "min(92vw, 30rem)",
        allowOutsideClick: false,
        allowEscapeKey: false,
        showCancelButton: false,
        confirmButtonText: "Ir al inicio de mi cuenta",
        customClass: {
            ...estiloPaypal.customClass,
            htmlContainer: "!mx-0 !mt-3 !text-left !text-paypal-text !text-base",
        },
        html: `
            <div class="space-y-2 rounded-xl border border-paypal-border bg-paypal-background p-4">
                <p class="m-0"><strong class="text-paypal-dark">Titular:</strong> ${usuario.nombre}</p>
                <p class="m-0"><strong class="text-paypal-dark">Tipo de cuenta:</strong> ${cuenta.nombreCuenta}</p>
                <p class="m-0"><strong class="text-paypal-dark">N.° de cuenta:</strong> ${cuenta.numeroCuenta}</p>
                <p class="m-0"><strong class="text-paypal-dark">Saldo inicial:</strong> $${cuenta.saldo.toLocaleString("es-CO")}</p>
            </div>
        `,
    });

    if (result.isConfirmed) {
        window.location.href = ACCOUNT_HOME_URL;
    }
}

regisForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    for (let step = 0; step < userFields.length; step += 1) {
        const error = validateUserStep(step);

        if (error) {
            showSteps(step);
            showValidationError(error);
            userFields[step].focus();
            return;
        }
    }

    if (!hasSelectedAccount()) {
        showValidationError("Debes seleccionar y confirmar un tipo de cuenta.");
        return;
    }

    const usuarioCreado = await registrarUsuario(createUserObject());
    if (!usuarioCreado) {
        showValidationError("No se pudo registrar el usuario.");
        return;
    }
    const cuenta = await crearCuenta(createAccountObject(usuarioCreado.id));
    if (!cuenta) {
        showValidationError("No se pudo crear la cuenta.");
        return;
    }
    const sessionData = {
        id: usuarioCreado.id,
        name: usuarioCreado.nombre,
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    await showAccountCreatedModal(usuarioCreado, cuenta);
});