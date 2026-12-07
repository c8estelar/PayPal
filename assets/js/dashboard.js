import { SESSION_KEY } from "./config.js";

const userSession = sessionStorage.getItem(SESSION_KEY)


if (!userSession){
    window.location.href = "./index.html"
}
const validUserSession = JSON.parse(userSession)