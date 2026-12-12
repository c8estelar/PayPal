# PayPal

Se construye una página web tipo réplica de PayPal, el cual comprende: `Landing Page`, `Inicio de sesión`, `Registro`, con el objetivo de aplicar los conceptos aprendidos de desarrollo web de `Front-End` y `Back-End` particularmente, `HTML`, `Tailwind`, `CSS`, `JavaScript`, `JSON Server`. 

## Alcance del proyecto.
Ofrecer una réplica de PayPal que demuestre los conceptos aprendidos durante los trayectos 1 y 2 del entrenamiento RIWI 2026.

### Funciones principales (In-Scope)
- Creación de usuario
- Creación de cuenta débito / crédito
- Movimientos entre cuentas (propias y externas)
- Modificación de datos de cuenta y contraseña
- Historial de movimientos

## Tecnologías 
### version de JSON-SERVER:
    v1.0.0-beta-15
### Colecciones creadas en DB
    Usuarios , Cuentas, Transacciones
### organizacion de carpetas
    Se  crea carpeta assets que contendra subcarpetas (js, css, img) donde iran los componentes y scripts correspondientes
### endpoints
    /usuarios , /cuentas , /transacciones
Desarrollo de tecnologías usadas en el archivo `documentación técnica`.

## Acceso al proyecto
El acceso al proyecto se realiza mediante el link generado mediante su despliegue, al abrir el link (____) se encontrará el landing page interactivo, el cual contiene enlaces a las diferentes secciones dentro del banco simulado.

## Estructura del proyecto
PayPal
│   
│   dashboard.html
│   db.json
│   index.html
│   login.html
│   package-lock.json
│   package.json
│   README.md
│   register.html
│   registroValidacion.js
├───.github
│       -
├───assets
│   ├───css
│   │       base.css
│   │       dashboard.css
│   ├───img
│   │       logoTab.svg
│   │       paypal-svgrepo-com.svg
│   │       PayPal.svg  
│   └───js
│           Alerts.js
│           api.js
│           auth.js
│           config.js
│           dashboard.js
│           register.js
│           steps.js
│           tailwind.config.js
└───doc
        DOCUMENTACION_TECNICA.md
        REGISTRO_DECISIONES.md

## Dcoumentación relacionada
- [Documentación técnica](docs/DOCUMENTACION_TECNICA.md)
- [Registro de decisiones](docs/REGISTRO_DECISIONES.md)

### Limitaciones y uso responsable
Réplica no afiliada a PayPal

## Créditos y contacto 
Desarrollado por integrantes de célula estelar v.3.
- Alexander Ruiz
- Juan Osorio
- Miguel Montoya
- Nicolle Duran

Para RIWI 2026.