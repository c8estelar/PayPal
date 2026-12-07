const steps = document.querySelectorAll("[data-step]");
let actualStep = 0;
const buttonSend = document.querySelectorAll(".btn-send");
export function showSteps(i) {
    steps.forEach((step, idx) => {
        step.classList.toggle("hidden", idx !== i);
    });
    actualStep = i;
}
export function formSteps(validateStep) {
    buttonSend.forEach((btn) => {
        btn.addEventListener("click", (event) => {
            if (actualStep >= steps.length - 1) return;
            event.preventDefault();
            if (validateStep && !validateStep(actualStep)) return;
            showSteps(actualStep + 1);
        });
    });
}
// FUNCION QUE APLICA EL CAMBIO DE CAMPO EN LOGIN Y REGISTER//
