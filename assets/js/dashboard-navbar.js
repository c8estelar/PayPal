const menuToggle = document.querySelector(".dashboard-navbar-toggle");
const navigation = document.getElementById("dashboard-navigation");

function setMenuOpen(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    navigation.classList.toggle("is-collapsed", !isOpen);
}

menuToggle.hidden = false;
setMenuOpen(false);

menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
    if (event.target.closest("a") && window.matchMedia("(max-width: 767px)").matches) {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
