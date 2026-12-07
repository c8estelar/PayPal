import { formSteps } from "./steps.js";
const regisForm = document.getElementById('regisForm')
formSteps()
regisForm.addEventListener("submit", async (event)=> {
    event.preventDefault();
    const formData = new FormData(regisForm);
    const Usuarios = Object.fromEntries(formData.entries()) //Registro usuarios
    console.log(Usuarios)
})

