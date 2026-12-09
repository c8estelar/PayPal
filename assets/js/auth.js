import { indexUsuarios } from "./api.js";
import { SESSION_KEY } from "./config.js";
import { formSteps } from "./steps.js";
import { userAlert } from "./Alerts.js";
const logForm = document.getElementById("logForm");
formSteps()
logForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(logForm);
    const logInData = Object.fromEntries(formData.entries()); // logIn usuarios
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
