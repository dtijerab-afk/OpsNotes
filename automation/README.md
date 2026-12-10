# Arquitectura de Automatizaciones — Presupuesto Cero ($0 COP)

OpsNotes opera 100% dentro de capas gratuitas (**$0 COP/mes**). No utiliza Firebase Blaze, Google Cloud Billing, Cloud Run ni Cloud Scheduler.

## Cómo funcionan los cortes diarios (7:00 a. m., 12:00 m. y 4:00 p. m. — `America/Bogota`)

1. **Con la PWA abierta**:
   - El programador local evalúa cada 30 segundos la hora exacta en zona horaria `America/Bogota`.
   - Dispara automáticamente los cortes de **7:00 a. m.**, **12:00 m.** y **4:00 p. m.** y los recordatorios personalizados habilitados.
   - Evita duplicados por fecha (`opsnotes_auto_fired_YYYY-MM-DD`) y guarda un historial persistente (`opsnotes_auto_history_v1`, últimos 30 eventos) visible en **Mi Agenda → Recordatorios**.

2. **Al volver a abrir la aplicación (Catch-up automático)**:
   - Al abrir la PWA o regresar a la pestaña (`visibilitychange` / `focus`), si ya pasó la hora del corte vigente (7:00–11:59, 12:00–15:59 o 16:00–23:59) y aún no se ha ejecutado ese día, el sistema lo dispara de inmediato y lo registra en el historial como **al reabrir app**.

3. **Alertas con el navegador completamente cerrado ($0 COP)**:
   - Un sitio estático (GitHub Pages / Vercel Hobby) no puede ejecutar push en segundo plano con el navegador cerrado sin un servidor de pago.
   - **Alternativa gratuita incluida**: usa **Enviar a Google Tasks** o **Agendar en Google Calendar** desde OpsNotes. Las aplicaciones nativas de Google Tasks y Google Calendar en tu teléfono entregan notificaciones push reales incluso con el navegador cerrado, con costo **$0 COP**.
