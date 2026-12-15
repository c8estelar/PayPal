const audienceButtons = document.querySelectorAll("[data-audience]");
const heroTitle = document.querySelector("#hero-title");
const heroSubtitle = document.querySelector("#hero-subtitle");
const heroDescription = document.querySelector("#hero-description");
const secondaryAction = document.querySelector("#hero-secondary-action");

const audienceContent = {
    business: {
        title: "PayPal Open",
        subtitle: "Una plataforma para las necesidades de tu negocio",
        description: "PayPal Open unifica tus soluciones empresariales de PayPal para ayudarte a recibir pagos, crecer y avanzar.",
        action: "Contactar con Ventas",
        href: "https://www.paypal.com/co/business/contact-sales",
    },
    personal: {
        title: "PayPal",
        subtitle: "Una forma más simple de pagar y enviar dinero",
        description: "Compra en línea, envía dinero y administra tus pagos desde un solo lugar.",
        action: "Iniciar sesión",
        href: "./pages/login.html",
    },
};

audienceButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const audience = button.dataset.audience;
        const content = audienceContent[audience];

        audienceButtons.forEach((item) => {
            item.setAttribute("aria-pressed", String(item === button));
        });

        heroTitle.textContent = content.title;
        heroSubtitle.textContent = content.subtitle;
        heroDescription.textContent = content.description;
        secondaryAction.textContent = content.action;
        secondaryAction.href = content.href;
    });
});


const menuToggle = document.querySelector("#menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");

menuToggle.addEventListener("click", () => {
    mobileMenu.classList.toggle("hidden");
});