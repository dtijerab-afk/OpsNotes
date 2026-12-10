/**
 * OpsNotes — Server-Side Daily Executive Summary Worker (7:00 AM, 12:00 PM, 4:00 PM America/Bogota)
 *
 * Designed for Google Cloud Run / Cloud Functions + Cloud Scheduler on project `smart-momentum-389616`.
 * Zero external runtime dependencies: uses Node 20+ native fetch + Google Cloud metadata/OAuth token.
 *
 * Environment variables required in deployment (NEVER hardcode secrets):
 *   FIREBASE_PROJECT_ID=smart-momentum-389616
 *   FIRESTORE_DATABASE_ID=ai-studio-opsnotesnotasdeo-029f9990-58fb-4e55-8ce7-c83aa0ea459d
 *   TARGET_USER_UID=<authenticated firebase uid>
 *   GOOGLE_ACCESS_TOKEN=<service account access token or ADC metadata token>
 *   WEBHOOK_URL=<optional WhatsApp/Telegram/Email webhook endpoint>
 */

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'smart-momentum-389616';
const DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  'ai-studio-opsnotesnotasdeo-029f9990-58fb-4e55-8ce7-c83aa0ea459d';

function getBogotaDateIso() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function parseFsValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('arrayValue' in val) return (val.arrayValue?.values || []).map(parseFsValue);
  return null;
}

export async function runDailySummaryJob(slot = '7', uid = process.env.TARGET_USER_UID) {
  if (!uid) throw new Error('TARGET_USER_UID is required');
  const accessToken = process.env.GOOGLE_ACCESS_TOKEN;
  if (!accessToken) throw new Error('GOOGLE_ACCESS_TOKEN (Service Account token) is required');

  const todayIso = getBogotaDateIso();
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents/users/${uid}/tasks`;
  const res = await fetch(baseUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Firestore read failed: ${res.status}`);
  const data = await res.json();
  const docs = Array.isArray(data.documents) ? data.documents : [];

  const tasks = docs.map((d) => {
    const f = d.fields || {};
    return {
      text: parseFsValue(f.text) || '',
      tema: parseFsValue(f.tema) || 'General',
      dueDate: parseFsValue(f.dueDate) || '',
      priority: parseFsValue(f.priority) || 'normal',
      status: parseFsValue(f.status) || 'pending',
      completed: !!parseFsValue(f.completed),
    };
  });

  const todayOpen = tasks.filter((t) => !t.completed && (!t.dueDate || t.dueDate === todayIso));
  const todayDone = tasks.filter((t) => t.completed && (!t.dueDate || t.dueDate === todayIso));
  const overdue = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < todayIso);

  const slotLabel = slot === '7' ? '7:00 a. m.' : slot === '12' ? '12:00 m.' : '4:00 p. m.';
  const summary = {
    slot,
    slotLabel,
    date: todayIso,
    timezone: 'America/Bogota',
    counts: {
      openToday: todayOpen.length,
      doneToday: todayDone.length,
      overdue: overdue.length,
    },
    topPriorities: todayOpen.slice(0, 5).map((t) => `[${t.tema}] ${t.text}`),
  };

  if (process.env.WEBHOOK_URL) {
    await fetch(process.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summary),
    });
  }

  return summary;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const slotArg = process.argv[2] || '7';
  runDailySummaryJob(slotArg)
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
