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