export const userFields = [
    document.getElementById("email"),
    document.getElementById("name"),
    document.getElementById("date"),
    document.getElementById("document"),
    document.getElementById("number"),
    document.getElementById("password"),
];

function generateUniqueId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function validateUserStep(step) {
    const field = userFields[step];
    if (!field) return "";

    const value = field.value.trim();

    if (!value) return "Este campo es obligatorio.";

    switch (step) {
        case 0:
            return field.validity.valid
                ? ""
                : "Ingresa un correo electrónico válido.";

        case 1:
            return /^[\p{L}][\p{L}\s'-]*$/u.test(value) && value.length >= 3
                ? ""
                : "Ingresa un nombre válido, sin números ni símbolos.";

        case 2: {
            const now = new Date();
            const minAdultDate = [
                now.getFullYear() - 18,
                String(now.getMonth() + 1).padStart(2, "0"),
                String(now.getDate()).padStart(2, "0"),
            ].join("-");

            const [year, month, day] = value.split("-").map(Number);
            const birthDate = new Date(year, month - 1, day);

            const isValidDate =
                /^\d{4}-\d{2}-\d{2}$/.test(value) &&
                !Number.isNaN(birthDate.getTime()) &&
                birthDate.getFullYear() === year &&
                birthDate.getMonth() === month - 1 &&
                birthDate.getDate() === day;

            if (!isValidDate) {
                return "Ingresa una fecha de nacimiento válida.";
            }

            if (year < 1930) {
                return "El año de nacimiento no puede ser menor a 1930.";
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (birthDate > today) {
                return "La fecha de nacimiento no puede ser futura.";
            }

            if (value > minAdultDate) {
                return "Debes tener al menos 18 años.";
            }

            return "";
        }

        case 3:
            return /^\d{6,10}$/.test(value)
                ? ""
                : "El documento debe tener entre 6 y 10 dígitos.";

        case 4:
            return /^3\d{9}$/.test(value)
                ? ""
                : "Ingresa un celular colombiano de 10 dígitos que empiece por 3.";

        case 5:
            return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value)
                ? ""
                : "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.";

        default:
            return "";
    }
}

export function createUserObject() {
    return {
        id: generateUniqueId(),
        email: userFields[0].value.trim(),
        nombre: userFields[1].value.trim(),
        fechaNacimiento: userFields[2].value.trim(),
        documento: userFields[3].value.trim(),
        telefono: userFields[4].value.trim(),
        contrasena: userFields[5].value,
        fotoPerfil: null,
    };
}