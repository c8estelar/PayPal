import { indexUsuarios } from "./api.js";
import { SESSION_KEY } from "./config.js";
import { formSteps } from "./steps.js";
import { userAlert } from "./Alerts.js";
const logForm = document.getElementById("logForm");
const emailUser = document.getElementById("emailUser")
const passwordField = document.getElementById("password")
const toggler = document.getElementById("toggle-password")
const togglerIcon = document.getElementById("toggle-password-icon")
const countrySelect = document.getElementById("country")
const countryFlag = document.getElementById("country-flag")
countrySelect.addEventListener("change", (event)=>{
    countryFlag.src = `../assets/img/banderas/${countrySelect.value}.svg`
})
formSteps((step)=>{
    if(step != 0) return false
    emailUser.textContent = logForm.elements.user.value
    return true
})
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
logForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(logForm);
    const logInData = Object.fromEntries(formData.entries()); // logIn usuarios
    const enteredEmail = String(logInData.user || "").trim().toLowerCase();
    const enteredPassword = String(logInData.password || "").trim();

    if (enteredEmail === "administrador@correo.com" && enteredPassword === "el amigos") {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
            id: "administrador",
            name: "Administrador",
            email: "administrador@correo.com",
            role: "administrador",
        }));
        window.location.replace("./administracion.html");
        return;
    }

    let userLogIn = [];
    if (logInData.user.includes("@")) {
        userLogIn = await indexUsuarios("email", logInData.user);
    } else {
        userLogIn = await indexUsuarios("telefono:contains", logInData.user);
    }
    const validUser = userLogIn.find(
        (user) =>
            user.telefono === logInData.user || user.email === logInData.user,
    );
    if (!validUser) {
        userAlert()
        return;
        
    }
    if (logInData.password !== validUser.contrasena) {
        userAlert()
        return;
    }
    const sessionData = {
        id: validUser.id,
        name: validUser.nombre,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    window.location.href = "./dashboard.html";
});
