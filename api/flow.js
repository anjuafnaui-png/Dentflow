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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ping = req.method === 'GET' && req.query && req.query.ping;
  if (ping) req.body = { messages: [{ role: 'user', content: 'ok' }] };
  else if (req.method === 'GET' && req.query && req.query.q) req.body = { messages: [{ role: 'user', content: String(req.query.q).slice(0, 300) }] };
  else if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const token = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return res.status(503).json({ error: 'Flow AI is not connected yet' });
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body || '{}'); } catch (e) { return res.status(400).json({ error: 'Bad request' }); }
  const msgs = (Array.isArray(body && body.messages) ? body.messages : []).slice(-12)
    .map((m) => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: String((m && m.content) || '').slice(0, 4000) }))
    .filter((m) => m.content.trim());
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: 'Ask a question' });
  const context = String((body && body.context) || '').slice(0, 16000);
  try {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: ping ? 1 : 600, messages: [{ role: 'system', content: SYSTEM + (context ? `\n\nCLINIC DATA (live, from the app):\n${context}` : '') }, ...msgs] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: (j.error && (j.error.message || j.error)) || `AI error ${r.status}` });
    const text = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (ping) return res.status(200).json({ ok: true });
    return res.status(200).json({ text: typeof text === 'string' ? text : '' });
  } catch (e) {
    return res.status(502).json({ error: 'Flow AI could not be reached' });
  }
};
