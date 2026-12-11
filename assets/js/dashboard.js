import { logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import { startDashboardBalance } from "./dashboard-balance.js";

const session = sessionStorage.getItem(SESSION_KEY);

if (!session) {
    window.location.replace("./index.html");
} else {
    const user = JSON.parse(session);
    document.getElementById("dashboard-user-name").textContent = user.name;
    startDashboardBalance(user.id);
}

document.getElementById("logout").addEventListener("click", async () => {
    logoutAlert()
});
