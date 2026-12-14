# Registro de decisiones

Este archivo comprende la explicación de decisiones importantes, incluyendo el contexto, alternativas consideradas y motivo de su elección.

## PPL-34: transferencias entre cuentas (14 de diciembre de 2026)

- «Transferir a cuenta» mueve dinero entre cuentas propias; «Enviar» busca una cuenta de otro usuario por número y tipo. Si hay varias coincidencias, se rechaza el envío para evitar elegir un destino incorrecto.
- Se conserva `/transacciones`, la colección que ya consumen el historial, el dashboard y los comprobantes. Corresponde a `transactions` en la descripción de Jira.
- Se validan saldo, propiedad, estado activo y moneda antes de la confirmación y nuevamente antes de ejecutar. Los cálculos usan centavos y solo se permiten cuentas con la misma moneda.
- Una transferencia genera dos actualizaciones de saldo y un movimiento. Se guardan los números y tipos de ambas cuentas para reconstruir el comprobante sin consultar datos personales del destinatario.
- JSON Server beta.15 genera el `id` al crear el registro. Por eso se guarda una `referencia` independiente: si se pierde la respuesta del POST, se consulta esa referencia antes de revertir o mostrar éxito.
- Ante fallos se intenta compensar los saldos, siempre que todavía coincidan con los valores escritos por la operación. Si no puede verificarse el resultado, se muestra la referencia y se bloquean nuevas transferencias en esa pestaña hasta revisar el caso y recargar.
- JSON Server no ofrece una transacción atómica para las dos cuentas y el movimiento. La compensación y el bloqueo de botones cubren fallos recuperables y envíos duplicados en la misma pestaña; no garantizan consistencia ante caídas prolongadas ni operaciones concurrentes desde otras pestañas o usuarios. Esa garantía requiere un backend transaccional.

Pruebas y verificación manual: [PPL-34](PRUEBAS_PPL-34.md).
