# PayPal

PayPal es réplica de una plataforma bancaria. Permite:
- Registrar usuarios
- Iniciar sesión
- Administrar cuentas
- Realizar depósitos, retiros y transferencias
- Consultar movimientos
- Crear bolsillos y metas de ahorro
- Editar perfil
- Simular créditos

En sintesis, es una web estática creada con el objetivo de aplicar los conceptos aprendidos de desarrollo web de `Front-End` y `Back-End` particularmente, `HTML`, `Tailwind`, `CSS`, `JavaScript`, `JSON Server`. 

### Funciones principales
- Landing page responsive 
- Registro de usuarios con validación y selección de cuenta
- Inicio de sesión mediante correo electrónico o teléfono
- Acceso administrativo
- Cuenta de ahorros y cuenta corriente
- Depósitos, retiros, transferencias internas y envíos externos
- Consulta de saldo y movimientos
- Historial con filtros y paginación
- Comprobantes descargables en PDF, CSV y Excel
- Bolsillos y metas de ahorro vinculados a una cuenta
- Administración de datos personales, foto y contraseña
- Bloqueo y desbloqueo de cuentas
- Simulador de créditos
- Tema claro y oscuro
- Diseño responsive

## Tecnologías 
|---|---|
| HTML5 | Estructura semántica |
| CSS3 | Diseño, componentes y responsive design |
| Tailwind CSS CDN | Utilidades visuales |
| JavaScript ES Modules | Lógica de interfaz y servicios |
| JSON Server | API REST simulada |
| SweetAlert2 | Diálogos y confirmaciones |
| Chart.js | Gráficas del dashboard |
| jsPDF | Exportación de comprobantes a PDF |
| SheetJS/XLSX | Exportación a CSV y Excel |
| Node.js | Pruebas y servidor local |
| Railway | API publicada utilizada por la aplicación |
| GitHub Pages | Alternativa de despliegue del frontend |

## Acceso al proyecto
El acceso al proyecto se realiza mediante el link generado mediante su despliegue, al abrir el link (https://c8estelar.github.io/PayPal/) se encontrará el landing page interactivo, el cual contiene enlaces a las diferentes secciones dentro del banco simulado.
Para inicio rápido:
Se ejecuta `index.html`, se inicia sesión  o crear una cuenta, completar el registro y elige ahorros o corriente, accede al dashboard, consulta el saldo, abre otra cuenta o realiza operaciones, revisa movimientos y comprobantes, usa la cartera para crear bolsillos y metas de ahorro, usa el simulador para estimar cuotas.

### Usuario de demostración
Mediante el usuario demostrativo reservado:
Correo: administrador@correo.com
Contraseña: el amigos

El flujo principal del proyecto es: 
Landing
   ↓
Registro o inicio de sesión
   ↓
Sesión guardada en sessionStorage
   ↓
Dashboard
   ├── Cuenta de ahorros
   ├── Cuenta corriente
   ├── Depósitos
   ├── Retiros
   ├── Transferencias internas
   ├── Envios externos
   ├── Historial
   ├── Comprobantes
   ├── Cartera
   ├── Perfil
   └── Simulador

### Api utilizada
Se configura la base en `assets/js/config.js`

|Recurso |Método | Uso|
|---|---|---|
|`/usuarios`|GET, POST, PATCH, DELETE|Usuarios|
|`/cuentas`|GET, POST, PATCH, DELETE|Cuentas|
|`/transacciones`|GET, POST|Movimientos|
|`/bolsillos`|GET, POST, PATCH, DELETE|Bolsillos y metas| 

## Estructura del proyecto
PayPal
│   
│   db.json
│   index.html
│   login.html
│   package-lock.json
│   package.json
│   README.md
│   register.html
│   registroValidacion.js
├───.github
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

### Documentación por archivo
*Raíz*
- `index.html`: landing page pública.
- `db.json`: datos locales de usuarios, cuentas, transacciones y bolsillos.
- `package.json`: scripts y dependencia principal de JSON Server.
- `package-lock.json`: bloqueo reproducible de dependencias npm.
- `README.md`: documentación general del proyecto.
- `.gitignore`: excluye `node_modules` y configuración local de VS COde.

*Páginas*
- `pages/login.html`: inicio de sesión y selector de país.
- `pages/register.html`: registro por pasos y selección de cuentas.
- `pages/dashboard.html`: resumen de saldo, cuentas, movimientos y gráfica.
- `pages/cuenta.html`: operaciones sobre una cuenta específica.
- `pages/historial.html`: búsqueda, filtros, paginación y comprobantes.
- `pages/cartera.html`: bolsillos, metas, abonos, retiros y eliminación.
- `pages/perfil.html`: datos personales, cuentas, foto y contraseña.
- `pages/simulador.html`: simulador de créditos.
- `pages/administración.html`: CRUD administrativo de usuarios.

*Javascript*
- `assets/js/config.js`: URL de API, endpoints y clave de sesión.
- `assets/js/api.js`: cara REST.
- `assets/js/auth.js`: autenticación.
- `assets/js/register.js`: flujo de registro.
- `assets/js/userRegister.js`:validación y construcción del usuario.
- `assets/js/accountRegister.js`: selección y creación de cuenta.
- `assets/js/steps.js`: navegación entre pasos.
- `assets/js/dashboard.js`: coordinación del dashboard.
- `assets/js/dashboard-accounts.js`: cuentas, formatos y menú.
- `assets/js/dashboard-balance.js`: actualización periódica del saldo.
- `assets/js/dashboard-grafica.js`: gráfica de ingresos y gastos.
- `assets/js/dashboard-navbar.js`: menú alternativo de navegación.
- `assets/js/cuenta.js`:vista y operaciones de cuenta.
- `assets/js/operaciones.js`: depósito y retiros.
- `assets/js/transferencias.js`: lógica de transferencias y compensación.
- `assets/js/transferencia-form.js`: formularios y confirmación de transferencia.
- `assets/js/movimientos.js`:clasificación

### Limitaciones y uso responsable
Réplica no afiliada a PayPal

## Créditos y contacto 
Desarrollado por integrantes de célula estelar v.3.
- Alexander Ruiz
- Juan Osorio
- Miguel Montoya
- Nicolle Duran

Para RIWI 2026.