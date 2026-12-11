import { formSteps, showSteps } from "./steps.js";
import { showValidationError } from "./Alerts.js";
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
        togglerIcon.src = "./assets/img/eye_show.svg"
    }
    else{
        passwordField.type = "password"
        toggler.setAttribute("aria-pressed", "false")
        toggler.setAttribute("aria-label", "Mostrar contraseña")
        togglerIcon.src = "./assets/img/eye.svg"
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
// GENERAR NÚMERO DE CUENTA
// ==========================================

function getNextAccountNumber(accountType) {

    const key = `accountNumber_${accountType}`;
    const lastNumber = Number(localStorage.getItem(key) || "0");
    const nextNumber = lastNumber + 1;

    localStorage.setItem(key, String(nextNumber));

    return nextNumber;

}

// ==========================================
// AMPLIAR EL FORMULARIO EN EL ÚLTIMO PASO
// ==========================================

const sections = document.querySelectorAll("[data-step]");

// Ruta de destino de la página de inicio de la cuenta
const ACCOUNT_HOME_URL = "./account-home.html";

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

function persistRegistrationData(usuario, cuenta) {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");

    users.push(usuario);
    accounts.push(cuenta);

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("accounts", JSON.stringify(accounts));
    localStorage.setItem("activeAccountId", cuenta.id);
    localStorage.setItem("activeUserId", usuario.id);
}

async function showAccountCreatedModal(usuario, cuenta) {
    const params = new URLSearchParams({
        accountId: cuenta.id,
        userId: usuario.id,
        type: cuenta.tipo,
        accountNumber: String(cuenta.numeroCuenta),
    });

    const targetUrl = `${ACCOUNT_HOME_URL}?${params.toString()}`;

    const result = await Swal.fire({
        title: "¡Cuenta creada con éxito!",
        icon: "success",
        width: "min(92vw, 30rem)",
        padding: "1.5rem",
        allowOutsideClick: false,
        allowEscapeKey: false,
        showCancelButton: false,
        confirmButtonText: "Ir al inicio de mi cuenta",
        confirmButtonColor: "#1e40af",
        customClass: {
            popup: "rounded-2xl shadow-xl",
            title: "text-xl sm:text-2xl font-bold text-gray-800",
            htmlContainer: "text-left text-sm sm:text-base text-gray-600 m-0 mt-3",
            confirmButton: "w-full sm:w-auto rounded-full px-6 py-3 font-semibold mt-4",
        },
        html: `
            <div class="space-y-2 rounded-xl bg-gray-50 p-4 border border-gray-200">
                <p><strong class="text-gray-800">Titular:</strong> ${usuario.nombre}</p>
                <p><strong class="text-gray-800">Tipo de cuenta:</strong> ${cuenta.nombreCuenta}</p>
                <p><strong class="text-gray-800">N.° de cuenta:</strong> ${cuenta.numeroCuenta}</p>
                <p><strong class="text-gray-800">Saldo inicial:</strong> $${cuenta.saldo.toLocaleString("es-CO")}</p>
            </div>
        `,
    });

    if (result.isConfirmed) {
        window.location.href = targetUrl;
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

    persistRegistrationData(usuarioCreado, cuenta);

    console.log("Usuario creado:", usuarioCreado);
    console.log("Cuenta creada:", cuenta);

    await showAccountCreatedModal(usuarioCreado, cuenta);
});