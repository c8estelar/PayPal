import {
    actualizarCuenta,
    actualizarUsuario,
    indexCuentas,
    indexUsuarios,
} from "./api.js";
import { estiloPaypal, logoutAlert } from "./Alerts.js";
import { SESSION_KEY } from "./config.js";
import {
    accountTypes,
    formatBalance,
    iniciarMenuNavbar,
    renderNavCuentas,
} from "./dashboard-accounts.js";

const profilePhoto = document.querySelector("#profile-photo");
const changePhotoButton = document.querySelector("#change-photo");
const changePasswordButton = document.querySelector("#change-password");
const profileName = document.querySelector("#dashboard-user-name");
const profileEmail = document.querySelector("#profile-email");
const profilePhone = document.querySelector("#profile-phone");
const profileJoinedYear = document.querySelector("#profile-joined-year");
const profileDocument = document.querySelector("#profile-document");
const profileBirthDate = document.querySelector("#profile-birth-date");
const profileNationality = document.querySelector("#profile-nationality");
const profileUserId = document.querySelector("#profile-user-id");
const profileStatus = document.querySelector("#profile-data-status");
const accountList = document.querySelector("#profile-accounts-list");
const accountStatus = document.querySelector("#profile-accounts-status");
const accountTemplate = document.querySelector("#profile-account-template");
const addressList = document.querySelector("#profile-addresses-list");
const addressStatus = document.querySelector("#profile-addresses-status");
const addressTemplate = document.querySelector("#profile-address-template");
const languageSelect = document.querySelector("#profile-language");
const timeZoneSelect = document.querySelector("#profile-time-zone");
let activeSession = null;
let currentUser = null;
let currentAccounts = [];

iniciarMenuNavbar();

changePhotoButton.addEventListener("click", openPhotoEditModal);
changePasswordButton.addEventListener("click", openChangePasswordModal);
document.getElementById("logout")?.addEventListener("click", logoutAlert);

function readSession() {
    const storedSession = sessionStorage.getItem(SESSION_KEY);
    if (!storedSession) {
        window.location.replace("./login.html");
        return null;
    }

    try {
        const session = JSON.parse(storedSession);
        if (
            session &&
            (typeof session.id === "string" || typeof session.id === "number")
        ) {
            return session;
        }
    } catch (error) {
        console.error("No se pudo leer la sesión activa.", error);
    }

    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("./login.html");
    return null;
}

function setValue(element, value, fallback = "No registrado") {
    element.textContent =
        typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function parseDate(value) {
    if (!value) return null;

    const dateOnly =
        typeof value === "string"
            ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
            : null;
    const date = dateOnly
        ? new Date(
            Number(dateOnly[1]),
            Number(dateOnly[2]) - 1,
            Number(dateOnly[3]),
        )
        : new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    if (
        dateOnly &&
        (date.getFullYear() !== Number(dateOnly[1]) ||
            date.getMonth() !== Number(dateOnly[2]) - 1 ||
            date.getDate() !== Number(dateOnly[3]))
    ) {
        return null;
    }

    return date;
}

function formatDate(value) {
    const date = parseDate(value);
    if (!date) return null;

    return date.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function getJoinedYear(user, accounts) {
    const dates = [
        user.fechaCreacion,
        user.createdAt,
        ...accounts
            .filter(Boolean)
            .map((account) => account.fechaCreacion),
    ]
        .filter(Boolean)
        .map(parseDate)
        .filter(Boolean)
        .sort((left, right) => left - right);

    return dates.length > 0
        ? String(dates[0].getFullYear())
        : "No disponible";
}

function maskPhone(value) {
    const digits = String(value ?? "").replace(/\D/g, "");
    if (!digits) return "No registrado";

    const localNumber =
        digits.length > 10 && digits.startsWith("57")
            ? digits.slice(-10)
            : digits;
    if (localNumber.length < 3) return "••••";

    return `${localNumber.slice(0, 1)}** ****${localNumber.slice(-2)}`;
}

function maskDocument(value) {
    const digits = String(value ?? "").replace(/\s/g, "");
    if (!digits) return "No registrado";
    return `•••• ${digits.slice(-2)}`;
}

function renderUser(user, session) {
    setValue(profileName, user.nombre, session.name || "Nombre no disponible");
    setValue(profileEmail, user.email);
    setValue(profilePhone, maskPhone(user.telefono));
    setValue(profileDocument, maskDocument(user.documento));
    setValue(profileBirthDate, formatDate(user.fechaNacimiento));
    setValue(
        profileNationality,
        user.nacionalidad ?? user.pais,
        "No registrada",
    );
    setValue(profileUserId, String(user.id ?? session.id));
    profilePhoto.src =
        typeof user.fotoPerfil === "string" &&
        user.fotoPerfil.startsWith("data:image/")
            ? user.fotoPerfil
            : "../assets/img/userPerfil.svg";

    if (typeof user.idioma === "string") {
        const language = user.idioma.toLowerCase();
        languageSelect.value = language.startsWith("en") ? "en" : "es";
    }
    if (
        user.zonaHoraria === "America/Los_Angeles" ||
        user.zonaHoraria === "America/Bogota"
    ) {
        timeZoneSelect.value = user.zonaHoraria;
    }

    renderAddresses(user.direcciones ?? user.direccion);
}

function renderAddresses(value) {
    if (!addressList || !addressStatus || !addressTemplate) return;

    const addresses = Array.isArray(value)
        ? value.filter(Boolean)
        : value
            ? [value]
            : [];
    addressList.replaceChildren();

    if (addresses.length === 0) {
        addressStatus.textContent = "No hay direcciones registradas.";
        addressStatus.hidden = false;
        return;
    }

    const fragment = document.createDocumentFragment();
    addresses.forEach((address, index) => {
        const item = addressTemplate.content.cloneNode(true);
        const label =
            typeof address === "object"
                ? address.alias ?? address.tipo ?? `Dirección ${index + 1}`
                : `Dirección ${index + 1}`;
        const detail =
            typeof address === "string"
                ? address
                : [
                    address.direccion,
                    address.ciudad,
                    address.departamento,
                    address.codigoPostal,
                ]
                    .filter((part) => typeof part === "string" && part.trim())
                    .join(", ");

        item.querySelector("[data-address-label]").textContent = label;
        item.querySelector("[data-address-detail]").textContent =
            detail || "Detalle no disponible";
        fragment.append(item);
    });

    addressList.replaceChildren(fragment);
    addressStatus.hidden = true;
}

function renderAccounts(accounts) {
    accountList.replaceChildren();
    if (accounts.length === 0) {
        accountStatus.textContent = "No hay cuentas asociadas a este usuario.";
        accountStatus.hidden = false;
        return;
    }

    const fragment = document.createDocumentFragment();
    accounts.forEach((account) => {
        const item = accountTemplate.content.cloneNode(true);
        const accountName =
            account.nombreCuenta ?? accountTypes.get(account.tipo) ?? "Cuenta";
        const accountNumber =
            account.numeroCuenta == null
                ? "Número no disponible"
                : `N.º ${account.numeroCuenta}`;
        const creationDate = formatDate(account.fechaCreacion);

        item.querySelector("[data-account-name]").textContent = accountName;
        item.querySelector("[data-account-number]").textContent = accountNumber;
        item.querySelector("[data-account-created]").textContent = creationDate
            ? `Abierta el ${creationDate}`
            : "Fecha de apertura no disponible";
        item.querySelector("[data-account-balance]").textContent = formatBalance(
            Number(account.saldo),
            account.moneda,
        );
        item.querySelector("[data-edit-account]").dataset.accountId =
            String(account.id);
        fragment.append(item);
    });

    accountList.replaceChildren(fragment);
    accountStatus.hidden = true;
}

const userEditFields = new Map([
    [
        "nombre",
        {
            title: "Actualizar nombre",
            label: "Nombre completo",
            inputType: "text",
            placeholder: "Ingresa tu nombre",
            currentLabel: "Nombre actual",
            maxLength: 100,
            autocomplete: "name",
        },
    ],
    [
        "email",
        {
            title: "Actualizar correo electrónico principal",
            label: "Correo electrónico",
            inputType: "email",
            placeholder: "nombre@ejemplo.com",
            currentLabel: "Correo actual",
            maxLength: 254,
            autocomplete: "email",
        },
    ],
    [
        "telefono",
        {
            title: "Actualizar número de celular principal",
            label: "Número de celular",
            inputType: "tel",
            placeholder: "3001234567",
            currentLabel: "Número actual",
            maxLength: 10,
            autocomplete: "tel",
        },
    ],
    [
        "documento",
        {
            title: "Actualizar identificación nacional",
            label: "Identificación nacional",
            inputType: "text",
            placeholder: "Ingresa tu número de documento",
            currentLabel: "Identificación actual",
            maxLength: 10,
            autocomplete: "off",
            inputMode: "numeric",
        },
    ],
    [
        "fechaNacimiento",
        {
            title: "Actualizar fecha de nacimiento",
            label: "Fecha de nacimiento",
            inputType: "date",
            currentLabel: "Fecha actual",
            autocomplete: "bday",
        },
    ],
]);

function createModalField(labelText, type, value = "", options = {}) {
    const wrapper = document.createElement("label");
    wrapper.style.display = "block";
    wrapper.style.textAlign = "left";

    const label = document.createElement("span");
    label.textContent = labelText;
    label.style.display = "block";
    label.style.marginBottom = "0.5rem";
    label.style.fontWeight = "600";

    const input = document.createElement("input");
    input.type = type;
    input.required = true;
    input.placeholder = options.placeholder ?? "";
    input.autocomplete = options.autocomplete ?? "off";
    if (type !== "file") input.value = value;
    if (options.maxLength) input.maxLength = options.maxLength;
    if (options.inputMode) input.inputMode = options.inputMode;
    if (options.accept) input.accept = options.accept;
    Object.assign(input.style, {
        display: "block",
        boxSizing: "border-box",
        width: "100%",
        height: "4.25rem",
        margin: "0",
        padding: "0 0.875rem",
        border: "2px solid var(--paypal-blue-primary)",
        borderRadius: "0.75rem",
        backgroundColor: "var(--paypal-white)",
        color: "var(--paypal-text-strong)",
        font: "inherit",
    });

    wrapper.append(label, input);
    return { wrapper, input };
}

function createModalContent() {
    const content = document.createElement("div");
    content.style.display = "grid";
    content.style.gap = "1.25rem";
    content.style.textAlign = "left";
    return content;
}

function appendModalText(content, text, isEmphasized = false) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    paragraph.style.margin = "0";
    paragraph.style.fontWeight = isEmphasized ? "600" : "400";
    content.append(paragraph);
}

function openEditModal(title, content, preConfirm, didOpen) {
    return Swal.fire({
        ...estiloPaypal,
        title,
        html: content,
        width: "min(42rem, calc(100vw - 2rem))",
        heightAuto: false,
        showCloseButton: true,
        showCancelButton: false,
        confirmButtonText: "Continuar",
        focusConfirm: false,
        showLoaderOnConfirm: true,
        allowOutsideClick: () => !Swal.isLoading(),
        didOpen: () => {
            const actions = Swal.getActions();
            const confirmButton = Swal.getConfirmButton();
            actions.style.width = "100%";
            actions.style.justifyContent = "center";
            confirmButton.style.setProperty("width", "80%", "important");
            confirmButton.style.setProperty("height", "3rem", "important");
            confirmButton.style.setProperty(
                "border-radius",
                "999px",
                "important",
            );
            confirmButton.style.setProperty(
                "background-color",
                "#000",
                "important",
            );
            confirmButton.style.setProperty("color", "#fff", "important");
            didOpen?.();
        },
        preConfirm,
    });
}

function validateUserField(field, value) {
    if (!value) return "Este campo es obligatorio.";

    if (field === "nombre" && !/^[\p{L}][\p{L}\s'-]{2,}$/u.test(value)) {
        return "Ingresa un nombre válido de al menos 3 caracteres.";
    }
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Ingresa un correo electrónico válido.";
    }
    if (field === "telefono" && !/^3\d{9}$/.test(value)) {
        return "Ingresa un celular colombiano de 10 dígitos que empiece por 3.";
    }
    if (field === "documento" && !/^\d{6,10}$/.test(value)) {
        return "El documento debe tener entre 6 y 10 dígitos.";
    }
    if (field === "fechaNacimiento") {
        const date = parseDate(value);
        if (!date || date.getFullYear() < 1930) {
            return "Ingresa una fecha de nacimiento válida.";
        }

        const latestAllowedDate = new Date();
        latestAllowedDate.setHours(0, 0, 0, 0);
        latestAllowedDate.setFullYear(
            latestAllowedDate.getFullYear() - 18,
        );
        if (date > latestAllowedDate) {
            return "Debes tener al menos 18 años.";
        }
    }

    return "";
}

function getUserFieldValue(field) {
    const value = currentUser[field];
    if (field === "fechaNacimiento") {
        return typeof value === "string" ? value.slice(0, 10) : "";
    }
    return String(value ?? "");
}

function getCurrentUserFieldDisplay(field) {
    if (field === "telefono") return maskPhone(currentUser.telefono);
    if (field === "documento") return maskDocument(currentUser.documento);
    if (field === "fechaNacimiento") {
        return formatDate(currentUser.fechaNacimiento) ?? "No registrado";
    }
    return String(currentUser[field] ?? "No registrado");
}

async function saveUserChanges(changes) {
    if (!currentUser || !activeSession) {
        throw new Error("No se encontró el usuario de la sesión actual.");
    }

    const savedUser = await actualizarUsuario(currentUser.id, changes);
    currentUser = {
        ...currentUser,
        ...changes,
        ...(savedUser ?? {}),
    };

    if (typeof changes.nombre === "string") {
        activeSession = { ...activeSession, name: currentUser.nombre };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeSession));
    }

    renderUser(currentUser, activeSession);
}

async function openUserEditModal(field) {
    const config = userEditFields.get(field);
    if (!config) return;
    if (!currentUser) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "error",
            title: "No se pudo cargar el perfil",
            text: "Intenta de nuevo antes de editar tus datos.",
        });
        return;
    }

    const { wrapper, input } = createModalField(
        config.label,
        config.inputType,
        getUserFieldValue(field),
        config,
    );
    const content = createModalContent();
    content.append(wrapper);
    appendModalText(
        content,
        `${config.currentLabel}: ${getCurrentUserFieldDisplay(field)}`,
        true,
    );
    appendModalText(
        content,
        "Confirma que el dato sea correcto antes de continuar.",
    );

    const result = await openEditModal(
        config.title,
        content,
        async () => {
            const value = input.value.trim();
            const validationError = validateUserField(field, value);
            if (validationError) {
                Swal.showValidationMessage(validationError);
                return false;
            }

            try {
                await saveUserChanges({ [field]: value });
                return true;
            } catch (error) {
                console.error("No se pudo guardar el dato del perfil.", error);
                Swal.showValidationMessage(
                    "No se pudieron guardar los cambios. Inténtalo nuevamente.",
                );
                return false;
            }
        },
        () => input.focus(),
    );

    if (result.isConfirmed) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "success",
            title: "Dato actualizado",
            text: "El cambio se guardó correctamente.",
            confirmButtonText: "Listo",
        });
    }
}

async function openChangePasswordModal() {
    if (
        !currentUser ||
        typeof currentUser.contrasena !== "string" ||
        !currentUser.contrasena
    ) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "error",
            title: "No se pudo cargar el perfil",
            text: "Intenta de nuevo antes de cambiar tu contraseña.",
        });
        return;
    }

    const currentPassword = createModalField(
        "Contraseña actual",
        "password",
        "",
        { autocomplete: "current-password" },
    );
    const newPassword = createModalField(
        "Nueva contraseña",
        "password",
        "",
        { autocomplete: "new-password" },
    );
    const confirmPassword = createModalField(
        "Confirmar nueva contraseña",
        "password",
        "",
        { autocomplete: "new-password" },
    );
    const content = createModalContent();
    content.append(
        currentPassword.wrapper,
        newPassword.wrapper,
        confirmPassword.wrapper,
    );
    appendModalText(
        content,
        "Usa al menos 8 caracteres, con mayúscula, minúscula, número y símbolo.",
    );

    const result = await openEditModal(
        "Cambiar contraseña",
        content,
        async () => {
            const currentValue = currentPassword.input.value;
            const newValue = newPassword.input.value;
            const confirmationValue = confirmPassword.input.value;

            if (currentValue !== currentUser.contrasena) {
                Swal.showValidationMessage("La contraseña actual no es correcta.");
                return false;
            }
            if (
                !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(
                    newValue,
                )
            ) {
                Swal.showValidationMessage(
                    "La nueva contraseña no cumple los requisitos indicados.",
                );
                return false;
            }
            if (newValue === currentValue) {
                Swal.showValidationMessage(
                    "La nueva contraseña debe ser diferente a la actual.",
                );
                return false;
            }
            if (newValue !== confirmationValue) {
                Swal.showValidationMessage("Las contraseñas nuevas no coinciden.");
                return false;
            }

            try {
                await saveUserChanges({ contrasena: newValue });
                return true;
            } catch (error) {
                console.error("No se pudo cambiar la contraseña.", error);
                Swal.showValidationMessage(
                    "No se pudo guardar la nueva contraseña. Inténtalo nuevamente.",
                );
                return false;
            }
        },
        () => currentPassword.input.focus(),
    );

    if (result.isConfirmed) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "success",
            title: "Contraseña actualizada",
            text: "La nueva contraseña quedó guardada.",
            confirmButtonText: "Listo",
        });
    }
}

function prepareProfileImage(file) {
    return new Promise((resolve, reject) => {
        const imageUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
            try {
                const maxDimension = 320;
                if (!image.naturalWidth || !image.naturalHeight) {
                    throw new Error("La imagen no tiene dimensiones válidas.");
                }
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
                );
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext("2d");
                if (!context) throw new Error("No se pudo procesar la imagen.");

                context.fillStyle = "#fff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                for (let quality = 0.82; quality >= 0.42; quality -= 0.1) {
                    const dataUrl = canvas.toDataURL("image/jpeg", quality);
                    if (dataUrl.length <= 90 * 1024) {
                        resolve(dataUrl);
                        return;
                    }
                }
                reject(
                    new Error("La imagen no se pudo comprimir al tamaño permitido."),
                );
            } catch (error) {
                reject(error);
            } finally {
                URL.revokeObjectURL(imageUrl);
            }
        };
        image.onerror = () => {
            URL.revokeObjectURL(imageUrl);
            reject(new Error("No se pudo leer el archivo de imagen."));
        };
        image.src = imageUrl;
    });
}

async function openPhotoEditModal() {
    if (!currentUser) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "error",
            title: "No se pudo cargar el perfil",
            text: "Intenta de nuevo antes de cambiar tu foto.",
        });
        return;
    }

    const { wrapper, input } = createModalField(
        "Selecciona una imagen",
        "file",
        "",
        { accept: "image/*" },
    );
    const content = createModalContent();
    content.append(wrapper);
    appendModalText(
        content,
        "La foto se ajustará y se guardará en los datos de tu perfil.",
    );

    const result = await openEditModal(
        "Actualizar foto de perfil",
        content,
        async () => {
            const file = input.files[0];
            if (!file) {
                Swal.showValidationMessage("Selecciona una imagen para continuar.");
                return false;
            }
            if (!file.type.startsWith("image/")) {
                Swal.showValidationMessage("El archivo debe ser una imagen.");
                return false;
            }

            try {
                const fotoPerfil = await prepareProfileImage(file);
                await saveUserChanges({ fotoPerfil });
                return true;
            } catch (error) {
                console.error("No se pudo guardar la foto del perfil.", error);
                Swal.showValidationMessage(
                    "No se pudo guardar la imagen. Prueba con otra de menor tamaño.",
                );
                return false;
            }
        },
        () => input.focus(),
    );

    if (result.isConfirmed) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "success",
            title: "Foto actualizada",
            text: "Tu foto de perfil se guardó correctamente.",
            confirmButtonText: "Listo",
        });
    }
}

async function openAccountEditModal(account) {
    const { wrapper: nameWrapper, input: nameInput } = createModalField(
        "Nombre de la cuenta",
        "text",
        account.nombreCuenta ?? accountTypes.get(account.tipo) ?? "",
        { maxLength: 80 },
    );
    const { wrapper: numberWrapper, input: numberInput } = createModalField(
        "Número de cuenta",
        "text",
        String(account.numeroCuenta ?? ""),
        { inputMode: "numeric", maxLength: 20 },
    );
    const content = createModalContent();
    content.append(nameWrapper, numberWrapper);
    appendModalText(
        content,
        "El saldo no se edita aquí; se actualiza mediante las operaciones de cuenta.",
    );

    const result = await openEditModal(
        "Actualizar datos de la cuenta",
        content,
        async () => {
            const nombreCuenta = nameInput.value.trim();
            const rawNumber = numberInput.value.trim();
            if (!nombreCuenta) {
                Swal.showValidationMessage("Ingresa el nombre de la cuenta.");
                return false;
            }
            if (!/^\d{1,20}$/.test(rawNumber)) {
                Swal.showValidationMessage(
                    "El número de cuenta debe contener solo dígitos.",
                );
                return false;
            }

            const numeroCuenta = Number(rawNumber);
            if (!Number.isSafeInteger(numeroCuenta)) {
                Swal.showValidationMessage("El número de cuenta no es válido.");
                return false;
            }
            const duplicateNumber = currentAccounts.some(
                (otherAccount) =>
                    String(otherAccount.id) !== String(account.id) &&
                    otherAccount.tipo === account.tipo &&
                    Number(otherAccount.numeroCuenta) === numeroCuenta,
            );
            if (duplicateNumber) {
                Swal.showValidationMessage(
                    "Ya existe una cuenta de este tipo con ese número.",
                );
                return false;
            }

            const changes = { nombreCuenta, numeroCuenta };
            try {
                const savedAccount = await actualizarCuenta(
                    account.id,
                    changes,
                );
                currentAccounts = currentAccounts.map((currentAccount) =>
                    String(currentAccount.id) === String(account.id)
                        ? {
                            ...currentAccount,
                            ...changes,
                            ...(savedAccount ?? {}),
                        }
                        : currentAccount,
                );
                renderAccounts(currentAccounts);
                return true;
            } catch (error) {
                console.error("No se pudo guardar la cuenta.", error);
                Swal.showValidationMessage(
                    "No se pudieron guardar los cambios. Inténtalo nuevamente.",
                );
                return false;
            }
        },
        () => nameInput.focus(),
    );

    if (result.isConfirmed) {
        await Swal.fire({
            ...estiloPaypal,
            icon: "success",
            title: "Cuenta actualizada",
            text: "Los cambios se guardaron correctamente.",
            confirmButtonText: "Listo",
        });
    }
}

document.querySelectorAll("[data-edit-field]").forEach((button) => {
    button.addEventListener("click", () => {
        openUserEditModal(button.dataset.editField);
    });
});

accountList.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-account]");
    if (!editButton) return;

    const account = currentAccounts.find(
        (currentAccount) =>
            String(currentAccount.id) === editButton.dataset.accountId,
    );
    if (account) openAccountEditModal(account);
});

async function loadProfile(session) {
    activeSession = session;
    const [users, accountResponse] = await Promise.all([
        indexUsuarios("id", session.id),
        indexCuentas("usuarioId", session.id),
    ]);
    const user = Array.isArray(users)
        ? users.find(
            (candidate) =>
                candidate &&
                String(candidate.id) === String(session.id),
        )
        : null;
    currentUser = user;
    const accounts = Array.isArray(accountResponse)
        ? accountResponse.filter(
            (account) =>
                account &&
                String(account.usuarioId) === String(session.id),
        )
        : null;
    currentAccounts = accounts ?? [];
    renderNavCuentas(accounts ?? []);

    if (user) {
        renderUser(user, session);
    } else {
        setValue(profileName, session.name, "Nombre no disponible");
        profileStatus.textContent =
            "No se pudieron cargar los datos del usuario. Intenta de nuevo más tarde.";
        setValue(profileEmail, null);
        setValue(profilePhone, null);
        setValue(profileDocument, null);
        setValue(profileBirthDate, null);
        setValue(profileNationality, null, "No registrada");
        setValue(profileUserId, String(session.id));
        renderAddresses(null);
    }

    if (accounts === null) {
        accountStatus.textContent = "No se pudieron cargar las cuentas.";
        accountStatus.hidden = false;
        profileJoinedYear.textContent = getJoinedYear(user ?? {}, []);
        return;
    }

    profileJoinedYear.textContent = getJoinedYear(user ?? {}, accounts);
    renderAccounts(accounts);
}

const session = readSession();
if (session) loadProfile(session);
