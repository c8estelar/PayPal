import { SESSION_KEY } from "./config.js";

const userSession = sessionStorage.getItem(SESSION_KEY)
const logout = document.getElementById("logout")
if (!userSession) {
    window.location.replace('./login.html')
} else {
    const validUserSession = JSON.parse(userSession);

    const userName = document.getElementById("dashboard-user-name");
    userName.textContent = validUserSession.name;
}
function logoutAlert() {
    Swal.fire({
        title: 'Cerrar sesion',
        text: 'Desea cerrar sesion?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: 'rgb(116, 116, 116)',
        confirmButtonText: 'cerrar sesion'
    }).then((result) => {
        if (result.isConfirmed) {
            sessionStorage.removeItem(SESSION_KEY)
            window.location.replace('./login.html')
        }
    })
}
logout.addEventListener('click', (event) => {
    event.preventDefault()
    logoutAlert()

})
