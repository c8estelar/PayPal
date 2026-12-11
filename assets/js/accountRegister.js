const accountButtons = document.querySelectorAll("[data-account]");
const accountCards = document.querySelectorAll("[data-account-card]");
const accountInput = document.getElementById("accountType");
const accountNumberInput = document.getElementById("accountNumber");
import { createUserObject } from "./userRegister.js";

let selectedAccount = null;

function generateUniqueId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getNextAccountNumber(accountType) {
    const key = `accountNumber_${accountType}`;
    const lastNumber = Number(localStorage.getItem(key) || "0");
    const nextNumber = lastNumber + 1;

    localStorage.setItem(key, String(nextNumber));
    return nextNumber;
}

function updateAccountSelectionUI(account) {
    accountCards.forEach((card) => {
        const isSelected = card.dataset.accountCard === account;

        card.classList.toggle("border-blue-700", isSelected);
        card.classList.toggle("ring-2", isSelected);
        card.classList.toggle("ring-blue-100", isSelected);
        card.classList.toggle("border-gray-200", !isSelected);
    });

    accountButtons.forEach((button) => {
        const isSelected = button.dataset.account === account;

        button.setAttribute("aria-pressed", String(isSelected));
        button.textContent = isSelected
            ? "Cuenta seleccionada"
            : "Seleccionar";
    });
}

export function initAccountSelection() {
    accountButtons.forEach((button) => {
        button.addEventListener("click", async () => {
            const account = button.dataset.account;
            const accountName = account === "corriente"
                ? "Cuenta Corriente"
                : "Cuenta de Ahorros";

            const result = await Swal.fire({
                title: "¿Confirmas tu elección?",
                text: `Has seleccionado ${accountName}. ¿Deseas continuar?`,
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Sí, confirmar",
                cancelButtonText: "Cancelar",
                confirmButtonColor: "#1e40af",
                cancelButtonColor: "#6b7280",
                reverseButtons: true,
                focusCancel: true,
            });

            if (!result.isConfirmed) return;

            selectedAccount = account;
            accountInput.value = account;
            updateAccountSelectionUI(account);

            await Swal.fire({
                title: "¡Elección confirmada!",
                text: `Has seleccionado ${accountName}.`,
                icon: "success",
                confirmButtonText: "Continuar",
                confirmButtonColor: "#1e40af",
            });
        });
    });
}

export function hasSelectedAccount() {
    return Boolean(selectedAccount);
}

export function createAccountObject(userId) {
    if (!selectedAccount) {
        throw new Error("No se ha seleccionado un tipo de cuenta.");
    }

    const accountNumber = getNextAccountNumber(selectedAccount);
    const accountLabel = selectedAccount === "corriente"
        ? "Cuenta Corriente"
        : "Cuenta de Ahorros";

    accountNumberInput.value = String(accountNumber);
    const userIdAccount = createUserObject(id)
    console.log(userIdAccount)

    return {
        id: generateUniqueId(),
        userId: userIdAccount,
        type: selectedAccount,
        accountName: accountLabel,
        accountNumber,
        balance: 0,
        createdAt: new Date().toISOString(),
    };
}