import { formSteps, showSteps } from "./steps.js";
import { showValidationError } from "./Alerts.js";
import { userFields, validateUserStep, createUserObject } from "./userRegister.js";
import {
    initAccountSelection,
    hasSelectedAccount,
    createAccountObject,
} from "./accountRegister.js";

const regisForm = document.getElementById("regisForm");
const formContainer = document.getElementById("formContainer");
const sections = document.querySelectorAll("[data-step]");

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

regisForm.addEventListener("submit", (event) => {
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

    const usuario = createUserObject();
    const cuenta = createAccountObject(usuario.id);

    console.log("Usuario creado:", usuario);
    console.log("Cuenta creada:", cuenta);
});