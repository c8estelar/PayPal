# Verificación de transferencias

Requiere Node.js 22 o superior y las dependencias instaladas con `npm install`. En PowerShell, usa `npm.cmd` si la política de scripts impide ejecutar `npm`.

## Pruebas automáticas

Ejecutar `npm test`.

Los 28 casos verifican montos y centavos, propiedad de las cuentas, bloqueo, moneda, saldo insuficiente, transferencias propias y externas, cancelaciones, revalidación después de confirmar, registro único, respuestas perdidas, compensación de saldos, bloqueo de reenvíos y datos del comprobante e historial. El flujo de formulario y confirmación se prueba con diálogos simulados y la API real de JSON Server en memoria.

## Verificación visual

Ejecutar `npm run test:ui` y abrir <http://127.0.0.1:4310/__iniciar>.

Este servidor sustituye la URL de la API solo en la respuesta local de `config.js`. Usa datos ficticios en memoria y no modifica Railway, el archivo `config.js` ni `db.json`.

1. El usuario de prueba empieza con COP 100.000 en ahorros (1001) y COP 20.000 en corriente (1002).
2. Pulsar «Transferir a cuenta», escribir `25.000` y continuar. Revisar origen, destino y monto; cancelar debe conservar los saldos y no crear movimientos.
3. Repetir y confirmar: los saldos deben quedar en COP 75.000 y COP 45.000. El comprobante debe mostrar ambas cuentas y una referencia.
4. En el historial debe aparecer una transferencia. Sin filtro se muestra como movimiento entre cuentas; al filtrar por ahorros aparece como salida y por corriente como entrada. El dashboard debe mantener el total en COP 120.000 y no contar esa transferencia como un ingreso nuevo.
5. Desde ahorros, pulsar «Enviar», escoger ahorros y la cuenta `2001`, escribir `10.000` y confirmar. El origen debe quedar en COP 65.000 y el destino en COP 15.000. El comprobante debe identificar ambas cuentas.
6. Abrir <http://127.0.0.1:4310/__iniciar?usuario=u2> para verificar el saldo recibido y su movimiento de entrada. El comprobante del receptor debe conservar el número de origen.
7. Comprobar rechazo de `-100`, `0`, texto, saldo insuficiente, cuenta inexistente y corriente `2002` (bloqueada). Cancelar no debe generar movimientos.
8. Comprobar teclado, pantalla estrecha y exportación del comprobante a PDF, CSV y Excel.

Detener con Ctrl+C y volver a ejecutar restaura los datos iniciales.

La revisión visual no se pudo ejecutar en la sesión del agente porque el control del navegador no estuvo disponible. Las pruebas automáticas no sustituyen esa comprobación visual.
