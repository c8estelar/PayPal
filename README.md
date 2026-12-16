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
PayPal/
├── .github/
│   └── CODEOWNERS                     # Define propietarios del repositorio
├── .vscode/
│   └── settings.json                  # Configuración de Live Server para el workspace
├── assets/
│   ├── css/
│   │   ├── administracion.css         # Estilos del panel administrativo
│   │   ├── base.css                   # Estilos globales, variables y temas
│   │   ├── cartera.css                # Estilos de bolsillos y metas
│   │   ├── comprobante.css            # Estilos del comprobante de operación
│   │   ├── cuenta.css                 # Estilos de la página de cuenta
│   │   ├── dashboard.css              # Estilos compartidos del dashboard y navegación
│   │   ├── deposito.css               # Estilos de formularios de depósito
│   │   └── simulador.css              # Estilos del simulador de crédito
│   ├── fonts/
│   │   └── InterVariable.woff2        # Fuente Inter local
│   ├── img/
│   │   ├── banderas/
│   │   │   ├── co.svg                 # Bandera de Colombia
│   │   │   ├── fr.svg                 # Bandera de Francia
│   │   │   └── us.svg                 # Bandera de Estados Unidos
│   │   ├── iconos-Operaciones/
│   │   │   ├── EnviarBilletes.svg
│   │   │   ├── EnviarBilletesAnimated.svg
│   │   │   ├── RetirarManito.svg
│   │   │   ├── TransferirTarjeta.svg
│   │   │   ├── candado-bloquear.svg
│   │   │   ├── candado-desbloquear.svg
│   │   │   ├── cerditoAhorro.svg
│   │   │   ├── cerditoAhorroAnimated.svg
│   │   │   ├── depositarDinerito.svg
│   │   │   ├── depositarDineritoAnimated.svg
│   │   │   ├── enviarSobrecito.svg
│   │   │   ├── enviarSobrecitoAnimated.svg
│   │   │   ├── retirarManota.svg
│   │   │   ├── retirarManotaAnimated.svg
│   │   │   ├── transferirTarjetitas.svg
│   │   │   └── transferirTarjetitasAnimated.svg
│   │   ├── BOOTSTRAP-ICONS.md         # Atribución y licencia del icono de historial
│   │   ├── Panel.svg                  # Marca usada en la navegación
│   │   ├── PayPal.svg                 # Logotipo
│   │   ├── admin-svgrepo-com.svg      # Icono administrativo
│   │   ├── arrowDown.svg              # Icono de flecha hacia abajo
│   │   ├── arrowRight.svg             # Icono de flecha hacia la derecha
│   │   ├── ayuda.svg                  # Icono de ayuda
│   │   ├── banco.svg                  # Icono de banco
│   │   ├── bankPerfil.svg             # Icono bancario del perfil
│   │   ├── billetera.svg              # Icono de cuenta corriente
│   │   ├── buscar.svg                 # Icono de búsqueda
│   │   ├── campana.svg                # Icono de notificaciones
│   │   ├── casa.svg                  # Icono de inicio/hogar
│   │   ├── cerdito.svg                # Icono de cuenta de ahorros
│   │   ├── cerrar.svg                 # Icono para cerrar
│   │   ├── configuracion.svg          # Icono de configuración
│   │   ├── cuenta ahorros imagen.jpg  # Imagen de cuenta de ahorros
│   │   ├── cuenta corriente imagen.jpg# Imagen de cuenta corriente
│   │   ├── depositar.svg              # Icono de depósito
│   │   ├── envioPaypal.svg            # Icono de envío de dinero
│   │   ├── eye.svg                    # Icono para mostrar contraseña oculta
│   │   ├── eye_show.svg               # Icono para ocultar contraseña visible
│   │   ├── filtros.svg                # Icono de filtros
│   │   ├── flecha-abajo-blanca.svg    # Flecha clara para fondos oscuros
│   │   ├── flecha-abajo.svg           # Flecha de navegación
│   │   ├── historial.svg              # Icono de historial
│   │   ├── loginLogo.svg              # Logotipo de acceso y pie de página
│   │   ├── logoTab.svg                # Icono de pestaña del navegador
│   │   ├── mailPerfil.svg             # Icono de correo en el perfil
│   │   ├── menu.svg                   # Icono de menú
│   │   ├── menuHamburguesa.svg        # Icono de menú móvil
│   │   ├── paypal-svgrepo-com.svg     # Favicon y logotipo auxiliar
│   │   ├── pencilPerfil.svg           # Icono para editar datos del perfil
│   │   ├── retirar.svg                # Icono de retiro
│   │   ├── s2landing1.jpg             # Imagen del landing page
│   │   ├── servicios.svg              # Icono de servicios
│   │   ├── simulador.svg              # Icono del simulador
│   │   ├── telephonePerfil.svg        # Icono de teléfono en el perfil
│   │   ├── transferir.svg             # Icono de transferencia
│   │   └── userPerfil.svg             # Imagen de perfil predeterminada
│   └── js/
│       ├── Alerts.js                  # Alertas, confirmaciones y mensajes SweetAlert2
│       ├── abrirCuenta.js             # Apertura de una cuenta adicional
│       ├── accountRegister.js         # Selección y creación de cuenta durante el registro
│       ├── api.js                     # Funciones de acceso a la API REST
│       ├── auth.js                    # Inicio de sesión
│       ├── cartera.js                 # Lógica de bolsillos y metas de ahorro
│       ├── comprobante.js              # Presentación y exportación de comprobantes
│       ├── config.js                  # URL de API, endpoints y clave de sesión
│       ├── cuenta.js                  # Lógica de la vista de cuenta y sus operaciones
│       ├── dashboard-accounts.js      # Renderizado, formato y navegación de cuentas
│       ├── dashboard-balance.js       # Consulta y actualización periódica de saldos
│       ├── dashboard-grafica.js       # Gráficas de ingresos y gastos
│       ├── dashboard-navbar.js        # Lógica de navegación móvil alternativa
│       ├── dashboard.js               # Coordinación del dashboard
│       ├── historial.js               # Búsqueda, filtros y paginación de movimientos
│       ├── index.js                   # Interacciones de la página de inicio
│       ├── movimientos.js             # Clasificación y dirección de movimientos
│       ├── operaciones.js             # Depósitos y retiros
│       ├── perfil.js                  # Consulta y edición de perfil y cuentas
│       ├── register.js                # Flujo de registro
│       ├── simulador.js               # Cálculos del simulador de crédito
│       ├── steps.js                   # Navegación entre pasos de formularios
│       ├── tailwind.config.js         # Configuración de colores y tipografías Tailwind
│       ├── tema.js                    # Preferencia de tema claro u oscuro
│       ├── transferencia-form.js      # Formulario y confirmación de transferencias
│       ├── transferencias.js          # Validación, ejecución y compensación de transferencias
│       └── userRegister.js            # Validaciones y datos del usuario de registro
├── doc/
│   ├── DOCUMENTACION_TECNICA.md      # Arquitectura, módulos y funcionamiento técnico
│   ├── PRUEBAS_PPL-34.md             # Instrucciones de pruebas de transferencias
│   └── REGISTRO_DECISIONES.md        # Decisiones técnicas y funcionales del proyecto
├── pages/
│   ├── administracion.html           # Gestión administrativa de usuarios
│   ├── cartera.html                  # Interfaz de bolsillos y metas
│   ├── cuenta.html                   # Saldo y operaciones de una cuenta
│   ├── dashboard.html                # Resumen de cuentas, movimientos y gráfica
│   ├── historial.html                # Historial y comprobantes
│   ├── login.html                    # Inicio de sesión
│   ├── perfil.html                   # Perfil, datos personales y configuración
│   ├── register.html                 # Registro de usuario y selección de cuenta
│   └── simulador.html                # Simulador de crédito
├── tests/
│   ├── flujo-transferencias.test.mjs # Pruebas de integración del flujo de transferencia
│   ├── servidor-local.mjs             # Servidores de frontend y API para pruebas locales
│   └── transferencias.test.mjs       # Pruebas unitarias de transferencias
├── .gitignore                        # Archivos excluidos del control de versiones
├── db.json                           # Datos locales para JSON Server
├── desktop.ini                       # Configuración auxiliar de Windows
├── index.html                        # Landing page
├── package-lock.json                 # Versiones bloqueadas de dependencias npm
├── package.json                      # Dependencias y comandos npm
└── README.md                         # Descripción y guía general del proyecto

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