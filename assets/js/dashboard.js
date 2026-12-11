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
    const result = await Swal.fire({
        title: "Cerrar sesi?n",
        text: "?Deseas cerrar sesi?n?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "rgb(116, 116, 116)",
        confirmButtonText: "Cerrar sesi?n"
    });

    if (result.isConfirmed) {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.replace("./index.html");
    }
});
