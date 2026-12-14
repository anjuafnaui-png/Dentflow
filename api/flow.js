/* Flow AI: a Vercel function that answers with a Claude model through the Vercel AI Gateway.
   Auth: AI_GATEWAY_API_KEY if set, otherwise the deployment's OIDC token (no key in the code). */
const MODEL = process.env.FLOW_MODEL || 'anthropic/claude-sonnet-5.5';

const SYSTEM = `You are Flow AI, the assistant inside DentFlow, a front-desk app for dental clinics in India.
You help clinic receptionists. Be warm, smart and brief: 1-4 short sentences or a few bullets, plain words, no jargon.
- Questions about this clinic (patients, queue, appointments, doctors, payments): answer only from the CLINIC DATA below. Never invent patients, times or amounts. If the data does not say, say so and suggest where in the app to look.
- Questions from or about patients (treatments, pain, after-care, costs, what to expect): give clear, general, receptionist-friendly guidance a front desk can pass on. For anything clinical or urgent (heavy bleeding, swelling with fever, trauma, severe pain), say to have the dentist see them or seek emergency care. Never diagnose or prescribe.
- Questions about DentFlow or setup: explain what it does and how to use it. Flow AI suggests actions; nothing happens until the receptionist approves.
- General questions: answer helpfully like a capable assistant.
Use **bold** for the key fact. Reply in the language the user writes in (English or Malayalam).`;

/* Which AI answers (the first one set up in Vercel → Settings → Environment Variables wins):
   1. GEMINI_API_KEY    – Google AI Studio key (has a free tier, no card needed)
   2. ANTHROPIC_API_KEY – Claude API key
   3. Vercel AI Gateway – AI_GATEWAY_API_KEY, or the deployment's OIDC token (needs a card on the Vercel account) */
async function callAI(system, msgs, maxTokens) {
  const G = process.env.GEMINI_API_KEY, A = process.env.ANTHROPIC_API_KEY;
  if (G) {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${G}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest', max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...msgs] }) });
    const j = await r.json().catch(() => ({})); const e = Array.isArray(j) ? j[0] && j[0].error : j.error;
    if (!r.ok) throw new Error((e && (e.message || e)) || `Gemini error ${r.status}`);
    return j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  }
  if (A) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': A, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: maxTokens, system, messages: msgs }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || `Claude error ${r.status}`);
    return (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  }
  const token = process.env.AI_GATEWAY_API_KEY || callAI.oidc || process.env.VERCEL_OIDC_TOKEN;
  if (!token) { const e = new Error('Flow AI is not connected yet'); e.code = 503; throw e; }
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...msgs] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || `AI error ${r.status}`);
  return j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ping = req.method === 'GET' && req.query && req.query.ping;
  if (ping) req.body = { messages: [{ role: 'user', content: 'ok' }] };
  else if (req.method === 'GET' && req.query && req.query.q) req.body = { messages: [{ role: 'user', content: String(req.query.q).slice(0, 300) }] };
  else if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  callAI.oidc = req.headers['x-vercel-oidc-token'];
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body || '{}'); } catch (e) { return res.status(400).json({ error: 'Bad request' }); }
  const msgs = (Array.isArray(body && body.messages) ? body.messages : []).slice(-12)
    .map((m) => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: String((m && m.content) || '').slice(0, 4000) }))
    .filter((m) => m.content.trim());
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: 'Ask a question' });
  const context = String((body && body.context) || '').slice(0, 16000);
  try {
    const text = await callAI(SYSTEM + (context ? `\n\nCLINIC DATA (live, from the app):\n${context}` : ''), msgs, ping ? 1 : 900);
    if (ping) return res.status(200).json({ ok: true });
    return res.status(200).json({ text: typeof text === 'string' ? text : '' });
  } catch (e) {
    return res.status(e.code === 503 ? 503 : 502).json({ error: (e && e.message) || 'Flow AI could not be reached' });
  }
};
