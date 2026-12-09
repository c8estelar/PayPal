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
        togglerIcon.src = "assets/img/eye_show.svg"
    }
    else{
        passwordField.type = "password"
        toggler.setAttribute("aria-pressed", "false")
        toggler.setAttribute("aria-label", "Mostrar contraseña")
        togglerIcon.src = "assets/img/eye.svg"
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

function getValidationError(step) {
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

            if (!isValidDate){
                return "Ingresa una fecha de nacimiento válida.";
            }

            if (value > now.toISOString().split("T")[0]) {
                return "La fecha de nacimiento no puede ser futura.";
            }
            
            if (value > minAdultDate){
                return "Debes tener al menos 18 años. Para crear una cuenta de Paypal siendo menor de edad, por favor dirigirse a las oficinas más cercanas con un adulto a cargo"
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

formSteps((step) => {
    const error = getValidationError(step);
    if (error) showValidationError(error);
    return !error;
});

regisForm.addEventListener("submit", (event) => {
    event.preventDefault();

    for (let step = 0; step < fields.length; step += 1) {
        const error = getValidationError(step);
        if (error) {
            showSteps(step);
            showValidationError(error);
            fields[step].focus();
            return;
        }
    }

    const formData = new FormData(regisForm);
    const usuarios = Object.fromEntries(formData.entries()); // AQUÍ ESTÁ EL REGISTRO
    console.log(usuarios);
});

