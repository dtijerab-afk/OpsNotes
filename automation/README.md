# Automatizaciones Diarias de OpsNotes (7:00 a. m., 12:00 m. y 4:00 p. m. — America/Bogota)

## 1. Ejecución activa en la app (PWA + Notificaciones del navegador)
Incluida y activa en `src/dailyAutomation.ts` y `index.html`:
- Evalúa la hora real de Colombia (`America/Bogota`) cada 30 segundos mientras la PWA está abierta.
- Dispara notificaciones del navegador (con deduplicación diaria por horario) a las **7:00 a. m.**, **12:00 m.** y **4:00 p. m.**, además de recordatorios personalizados creados en el módulo **Recordatorios**.

## 2. Ejecución 100 % desatendida desde servidor (cuando el teléfono/navegador está cerrado)
GitHub Pages aloja archivos estáticos y no ejecuta tareas programadas en segundo plano. Para entrega automática en segundo plano sin tener la app abierta, despliega `automation/daily-summary-worker.mjs` en **Google Cloud Run Jobs / Cloud Functions** dentro del proyecto `smart-momentum-389616` y programa 3 triggers en **Cloud Scheduler** (zona horaria `America/Bogota`):

- **7:00 a. m.**: cron `0 7 * * *` -> argumento `7`
- **12:00 m.**: cron `0 12 * * *` -> argumento `12`
- **4:00 p. m.**: cron `0 16 * * *` -> argumento `16`
