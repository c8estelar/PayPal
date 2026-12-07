const steps = document.querySelectorAll("[data-step]");
let actualStep = 0;
const buttonSend = document.querySelectorAll(".btn-send");
export function showSteps(i) {
    steps.forEach((step, idx) => {
        step.classList.toggle("hidden", idx !== i);
    });
    actualStep = i;
}
export function formSteps() {
    buttonSend.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (actualStep < steps.length - 1) {
                showSteps(actualStep + 1);
            }
        });
    });
}
// FUNCION QUE APLICA EL CAMBIO DE CAMPO EN LOGIN Y REGISTER//
