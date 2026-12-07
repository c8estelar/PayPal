import { SESSION_KEY } from "./config.js";

const userSession = sessionStorage.getItem(SESSION_KEY)


if (!userSession){
    window.location.href = "./index.html"
} else{
    const validUserSession = JSON.parse(userSession);

    const userName = document.getElementById("dashboard-user-name");
    userName.textContent = validUserSession.name;
}
const validUserSession = JSON.parse(userSession)