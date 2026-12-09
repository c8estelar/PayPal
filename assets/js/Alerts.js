import { SESSION_KEY } from "./config.js";
export function showValidationError(message) {
    Swal.fire({
        icon: "warning",
        title: "Revisa tus datos",
        text: message,
        confirmButtonText: "Entendido",
    });
}
export function userAlert(){
    Swal.fire(
      'Usuario no encontrado',
      'Su correo o contraseña no es correcta intente de nuevo',
      'error'
    )
}
export function logoutAlert(){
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
export async function confirmAlert(monto, tipoMoneda, tipoCuenta) {
    const result = await Swal.fire({
        title: "Confirmacion",
        text: `Vas a depositar ${monto} ${tipoMoneda} en tu cuenta ${tipoCuenta}. ¿Deseas continuar?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si, depositar",
        cancelButtonText: "Cancelar",
    })
    return result.isConfirmed
    }
export function successMovement(){
        Swal.fire(
      'Operación exitosa!',
      'Todo salio bien',
      'success'
    )
}