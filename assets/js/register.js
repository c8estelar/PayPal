import { formSteps, showSteps } from "./steps.js";
import { showValidationError } from "./Alerts.js";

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

const observer = new MutationObserver(() => {

    const lastSection = sections[sections.length - 1];
    const isAccountStep = !lastSection.classList.contains("hidden");

    formContainer.classList.toggle("max-w-5xl", isAccountStep);
    formContainer.classList.toggle("max-w-md", !isAccountStep);

});

sections.forEach(section => {
    observer.observe(section, {
        attributes: true,
        attributeFilter: ["class"]
    });
});

// ==========================================
// VALIDACIONES
// ==========================================

function getValidationError(step) {

    // Validación de selección de cuenta
    if (step >= fields.length) {
        return selectedAccount
            ? ""
            : "Debes seleccionar y confirmar un tipo de cuenta.";
    }

    const value = fields[step].value.trim();

    if (!value) return "Este campo es obligatorio.";

    switch (step) {

        case 0:
            return fields[step].validity.valid
                ? ""
                : "Ingresa un correo electrónico válido.";

        case 1:
            return /^[\p{L}][\p{L}\s'-]*$/u.test(value) && value.length >= 3
                ? ""
                : "Ingresa un nombre válido, sin números ni símbolos.";

        case 2: {

            const now = new Date();

            const minAdultDate = [
                now.getFullYear() - 18,
                String(now.getMonth() + 1).padStart(2, "0"),
                String(now.getDate()).padStart(2, "0"),
            ].join("-");

            const [year, month, day] = value.split("-").map(Number);

            const birthDate = new Date(year, month - 1, day);

            const isValidDate =
                /^\d{4}-\d{2}-\d{2}$/.test(value) &&
                !Number.isNaN(birthDate.getTime()) &&
                birthDate.getFullYear() === year &&
                birthDate.getMonth() === month - 1 &&
                birthDate.getDate() === day;

            if (!isValidDate) {
                return "Ingresa una fecha de nacimiento válida.";
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (birthDate > today) {
                return "La fecha de nacimiento no puede ser futura.";
            }

            if (value > minAdultDate) {
                return "Debes tener al menos 18 años.";
            }

            return "";
        }

        case 3:
            return /^\d{6,10}$/.test(value)
                ? ""
                : "El documento debe tener entre 6 y 10 dígitos.";

        case 4:
            return /^3\d{9}$/.test(value)
                ? ""
                : "Ingresa un celular colombiano de 10 dígitos que empiece por 3.";

        case 5:
            return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value)
                ? ""
                : "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.";

        default:
            return "";
    }
}

// ==========================================
// NAVEGACIÓN ENTRE PASOS
// ==========================================

formSteps((step) => {

    const error = getValidationError(step);

    if (error) {
        showValidationError(error);
    }

    return !error;

});

// ==========================================
// CONFIRMAR SELECCIÓN DE CUENTA
// ==========================================

accountButtons.forEach(button => {

    button.addEventListener("click", async () => {

        const account = button.dataset.account;

        const accountName = account === "corriente"
            ? "Cuenta Corriente"
            : "Cuenta de Ahorros";

        const result = await Swal.fire({

            title: "¿Confirmas tu elección?",

            text: `Has seleccionado ${accountName}. ¿Deseas continuar?`,

            icon: "question",

            showCancelButton: true,

            confirmButtonText: "Sí, confirmar",

            cancelButtonText: "Cancelar",

            confirmButtonColor: "#1e40af",

            cancelButtonColor: "#6b7280",

            reverseButtons: true,

            focusCancel: true

        });

        // Si cancela, no modificamos la selección
        if (!result.isConfirmed) return;

        // Guardar la selección confirmada
        selectedAccount = account;

        accountInput.value = account;

        // Actualizar apariencia de las tarjetas
        accountCards.forEach(card => {

            const isSelected = card.dataset.accountCard === account;

            card.classList.toggle("border-blue-700", isSelected);
            card.classList.toggle("ring-2", isSelected);
            card.classList.toggle("ring-blue-100", isSelected);

            card.classList.toggle("border-gray-200", !isSelected);

        });

        // Actualizar botones
        accountButtons.forEach(accountButton => {

            const isSelected = accountButton.dataset.account === account;

            accountButton.setAttribute("aria-pressed", String(isSelected));

            accountButton.textContent = isSelected
                ? "Cuenta seleccionada"
                : "Seleccionar";

        });

        await Swal.fire({

            title: "¡Elección confirmada!",

            text: `Has seleccionado ${accountName}.`,

            icon: "success",

            confirmButtonText: "Continuar",

            confirmButtonColor: "#1e40af"

        });

    });

});

// ==========================================
// ENVÍO DEL FORMULARIO
// ==========================================

regisForm.addEventListener("submit", (event) => {

    event.preventDefault();

    // Validar los seis campos
    for (let step = 0; step < fields.length; step += 1) {

        const error = getValidationError(step);

        if (error) {

            showSteps(step);

            showValidationError(error);

            fields[step].focus();

            return;
        }

    }

    // Validar selección de cuenta
    if (!selectedAccount) {

        showValidationError(
            "Debes seleccionar y confirmar un tipo de cuenta."
        );

        return;
    }

    // Asignar número de cuenta correlativo según el tipo seleccionado
    accountNumberInput.value = String(getNextAccountNumber(selectedAccount));

    // Obtener datos del formulario
    const formData = new FormData(regisForm);

    const usuarios = Object.fromEntries(formData.entries());

    // Registro de demostración
    console.log(usuarios);

});