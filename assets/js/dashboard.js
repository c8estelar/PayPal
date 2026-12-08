import { SESSION_KEY } from "./config.js";
// PPL-21: Saldo total consolidado | Rama: PPL-21-Saldo-total-consolidado. El cálculo vive en un módulo separado.
import { startDashboardBalance } from "./dashboard-balance.js";
// PPL-22: Tarjetas de cuentas | Rama: PPL-22-Tarjetas-de-cuentas.
import { createAccountCardsRenderer } from "./dashboard-accounts.js";

const userSession = sessionStorage.getItem(SESSION_KEY)
const logout = document.getElementById("logout")
if (!userSession){
    window.location.replace('./index.html')
} else{
    const validUserSession = JSON.parse(userSession);

    const userName = document.getElementById("dashboard-user-name");
    userName.textContent = validUserSession.name;

    // PPL-21: Usa el ID de la sesión para pedir sus cuentas y entrega el elemento donde se mostrará el saldo.
    // PPL-22: Las tarjetas reciben la misma respuesta que el saldo, sin duplicar consultas.
    const renderAccounts = createAccountCardsRenderer(validUserSession.id);
    startDashboardBalance(validUserSession.id, document.getElementById("dashboard-balance"), renderAccounts);
}
function logoutAlert(){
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
    window.location.replace('./index.html')
  }
})
}
logout.addEventListener('click', (event)=>{
    event.preventDefault()
    logoutAlert()

})
