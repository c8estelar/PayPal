import { SESSION_KEY } from "./config.js";
import { indexCuentas } from "./api.js";
import { formatBalance, accountTypes } from "./dashboard-accounts.js";
import { logoutAlert, showValidationError } from "./Alerts.js";
import { depositarSaldo } from "./operaciones.js";
const session = sessionStorage.getItem(SESSION_KEY);
const cuentaTitulo = document.getElementById("cuenta-titulo")
const cuentaSaldo = document.getElementById("cuenta-saldo")
const cuentaBreadcrumb = document.getElementById("cuenta-breadcrumb")
const cuentaAlternaLink = document.getElementById("cuenta-alterna-link")
const cuentaAlternaNombre = document.getElementById("cuenta-alterna-nombre")
const cuentaAlternaMenu = document.getElementById("cuenta-alterna-menu")
const cuentaFlecha = document.getElementById("cuenta-flecha")
const botonesDepositar = document.querySelectorAll("[data-depositar]")
let depositoEnCurso = false
let cuentaActual
async function mostrarCuenta() {
    const cuentaMostrar = new URLSearchParams(location.search)
    const tipoCuenta = cuentaMostrar.get("tipo")
    const cuentasDisponibles = ["ahorros", "corriente"]
    if(!cuentasDisponibles.includes(tipoCuenta)){
        window.location.replace("./dashboard.html")
        return
    }
    const user = JSON.parse(session)
    const cuentas = await indexCuentas("usuarioId" , user.id)
    document.getElementById("dashboard-user-name").textContent = user.name
    if(cuentas === null){
        showValidationError("Imposible encontrar cuenta")
        window.location.replace("./dashboard.html")
        return
    }
    cuentaActual = cuentas.find((cuenta) => cuenta.tipo === tipoCuenta)
    if(!cuentaActual){
        window.location.replace("./dashboard.html")
        return
    }
    cuentaTitulo.textContent = accountTypes.get(cuentaActual.tipo)
    cuentaBreadcrumb.textContent = accountTypes.get(cuentaActual.tipo)
    cuentaSaldo.textContent = formatBalance(cuentaActual.saldo, cuentaActual.moneda)
    const cuentaAlterna = cuentas.find((cuenta)=> cuenta.tipo !== tipoCuenta)
    if(!cuentaAlterna){
        cuentaAlternaMenu.hidden = true
        cuentaFlecha.hidden = true
        return
    }
    cuentaAlternaLink.href = `./cuenta.html?tipo=${cuentaAlterna.tipo}`
    cuentaAlternaNombre.textContent = accountTypes.get(cuentaAlterna.tipo)
}

if (!session) {
    window.location.replace("./index.html");
}else{
    mostrarCuenta()
    botonesDepositar.forEach((boton) => boton.addEventListener("click", async ()=>{
        if(!cuentaActual || depositoEnCurso) return
        depositoEnCurso = true
        botonesDepositar.forEach((elemento) => elemento.disabled = true)
        try {
            const resultadoDeposito = await depositarSaldo(cuentaActual)
            if(!resultadoDeposito) return
            cuentaActual = resultadoDeposito
            cuentaSaldo.textContent = formatBalance(cuentaActual.saldo, cuentaActual.moneda)
        } finally {
            depositoEnCurso = false
            botonesDepositar.forEach((elemento) => elemento.disabled = false)
        }
    }))
}
document.getElementById("logout").addEventListener("click", async () => {
    logoutAlert()
});


