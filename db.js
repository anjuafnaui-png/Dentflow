/* DentFlow · Supabase data layer (window.DFDB).
   Auth + onboarding: profile, photo, patient import, practice booking.
   If config.js is empty or the Supabase library didn't load, DFDB.enabled is false
   and the app keeps working in demo mode. */
(function () {
  const cfg = window.DENTFLOW_CONFIG || {};
  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase && window.supabase.createClient);
  const sb = enabled ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

  const must = (r) => { if (r.error) throw r.error; return r.data; };
  const uid = async () => { const { data } = await sb.auth.getUser(); if (!data.user) throw new Error('You are signed out. Please sign in again.'); return data.user.id; };
  const digits = (x) => String(x || '').replace(/\D/g, '');
  const friendly = (e) => {
    const m = (e && (e.message || e.error_description)) || String(e);
    if (/Invalid login credentials/i.test(m)) return 'That email and password don’t match. Try again or reset your password.';
    if (/Email not confirmed/i.test(m)) return 'Please confirm your email first. We sent you a link.';
    if (/User already registered/i.test(m)) return 'This email already has an account. Sign in instead.';
    if (/Password should be/i.test(m)) return 'Use a password with at least 6 characters.';
    if (/rate limit/i.test(m)) return 'Too many attempts. Wait a minute and try again.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Can’t reach the server. Check your internet connection.';
    return m;
  };

  /* ---------- auth ---------- */
  const auth = {
    session: async () => (await sb.auth.getSession()).data.session,
    onChange: (cb) => sb.auth.onAuthStateChange((event, session) => cb(event, session)).data.subscription,
    signIn: async (email, password) => must(await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })),
    signUp: async (email, password) => must(await sb.auth.signUp({ email: email.trim().toLowerCase(), password, options: { emailRedirectTo: location.origin + location.pathname } })),
    google: async () => must(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } })),
    magicLink: async (email) => must(await sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } })),
    reset: async (email) => must(await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: location.origin + location.pathname + '#reset' })),
    newPassword: async (password) => must(await sb.auth.updateUser({ password })),
    signOut: async () => { await sb.auth.signOut(); },
  };

  /* ---------- profile ---------- */
  async function loadProfile() {
    const id = await uid();
    const p = must(await sb.from('profiles').select('*, clinic:clinics(id, name)').eq('id', id).maybeSingle());
    return p; // { id, email, role, full_name, phone, avatar_url, onboarding_step, onboarded_at, clinic: { id, name } }
  }

  async function uploadAvatar(dataUrl) {
    if (!dataUrl || !/^data:image\//.test(dataUrl)) return null;
    const id = await uid();
    const blob = await (await fetch(dataUrl)).blob();
    const ext = blob.type === 'image/png' ? 'png' : 'jpg';
    const path = `${id}/photo.${ext}`;
    must(await sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: blob.type }));
    return sb.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
  }

  async function saveProfile({ name, phone, photo, step }) {
    const id = await uid();
    const patch = {};
    if (name && name.trim()) patch.full_name = name.trim();
    if (phone && digits(phone)) patch.phone = digits(phone);
    if (step) patch.onboarding_step = step;
    if (photo && photo.startsWith('data:')) patch.avatar_url = await uploadAvatar(photo);
    else if (photo && /^https:\/\//.test(photo)) patch.avatar_url = photo;
    return must(await sb.from('profiles').update(patch).eq('id', id).select().single());
  }

  const setStep = async (step) => { const id = await uid(); must(await sb.from('profiles').update({ onboarding_step: step }).eq('id', id)); };
  const finishOnboarding = async () => { const id = await uid(); must(await sb.from('profiles').update({ onboarding_step: 4, onboarded_at: new Date().toISOString() }).eq('id', id)); };

  /* ---------- patient import (onboarding step 2) ---------- */
  // Simple CSV parser (handles quoted cells and commas inside quotes)
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  // Match the clinic's column names to ours
  const COLS = { name: /^(patient\s*)?(full\s*)?name$|^patient$/i, phone: /phone|mobile|contact|number/i, age: /^age$/i, gender: /gender|sex/i, last_visit: /last\s*visit|visit\s*date|last\s*seen/i };
  function toPatients(text) {
    const rows = parseCSV(text); if (rows.length < 2) return { rows: [], matched: [] };
    const head = rows[0].map((h) => h.trim()); const idx = {};
    Object.entries(COLS).forEach(([k, re]) => { const i = head.findIndex((h) => re.test(h)); if (i >= 0) idx[k] = i; });
    if (idx.name == null) throw new Error('Couldn’t find a “Name” column in this file.');
    const date = (v) => { if (!v) return null; const m = v.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; const d = new Date(v); return isNaN(d) ? null : d.toISOString().slice(0, 10); };
    const out = rows.slice(1).map((r) => ({ name: (r[idx.name] || '').trim(), phone: idx.phone != null ? digits(r[idx.phone]).slice(-10) : '', age: idx.age != null ? parseInt(r[idx.age], 10) || null : null, gender: idx.gender != null ? (r[idx.gender] || '').trim() : null, last_visit: idx.last_visit != null ? date((r[idx.last_visit] || '').trim()) : null })).filter((p) => p.name);
    const label = { name: 'Name', phone: 'Phone', age: 'Age', gender: 'Gender', last_visit: 'Last visit' };
    return { rows: out, matched: Object.keys(idx).map((k) => label[k]) };
  }

  async function createImport({ method, source, file }) {
    const p = await loadProfile(); if (!p || !p.clinic) throw new Error('Your account isn’t linked to a clinic yet. Ask your clinic admin to invite your email.');
    let file_path = null;
    if (file) {
      file_path = `${p.clinic.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
      must(await sb.storage.from('imports').upload(file_path, file, { contentType: file.type || 'application/octet-stream' }));
    }
    return must(await sb.from('patient_imports').insert({ clinic_id: p.clinic.id, method, source, file_path, status: method === 'app' && file && /\.csv$/i.test(file.name) ? 'processing' : 'queued' }).select().single());
  }
  // CSV files are imported right away; Excel/scans/links are queued for the DentFlow team.
  async function importFile(method, file) {
    const imp = await createImport({ method, source: file.name, file });
    if (method === 'app' && /\.csv$/i.test(file.name)) {
      const { rows, matched } = toPatients(await file.text());
      if (!rows.length) throw new Error('No patients found in this file.');
      const r = must(await sb.rpc('import_patients', { p_import_id: imp.id, p_rows: rows }));
      return { ...r, matched, queued: false };
    }
    return { n: 0, dup: 0, check: 0, queued: true };
  }
  const importLink = (url) => createImport({ method: 'link', source: url }).then(() => ({ n: 0, dup: 0, check: 0, queued: true }));
  const requestTeam = () => createImport({ method: 'team', source: 'Migration team request' });

  /* ---------- patient files (X-rays, photos, reports): private bucket, one folder per clinic ---------- */
  const uploadPatientFile = async (patientId, file) => { const p = await loadProfile(); if (!p || !p.clinic) throw new Error('Your account isn’t linked to a clinic yet.');
    const path = `${p.clinic.id}/${patientId}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
    must(await sb.storage.from('patient-files').upload(path, file, { contentType: file.type || 'application/octet-stream' })); return path; };
  const patientFileUrl = async (path) => must(await sb.storage.from('patient-files').createSignedUrl(path, 600)).signedUrl;

  /* ---------- practice booking (onboarding step 3) ---------- */
  const saveDemo = async ({ patient, doctor, minutes }) => { const id = await uid(); must(await sb.from('demo_bookings').insert({ user_id: id, patient_name: patient, doctor_name: doctor, slot_minutes: minutes })); };

  /* ---------- delete account: photo files first, then the server removes the profile, sign-in, practice booking and import records ---------- */
  const deleteAccount = async () => {
    const id = await uid();
    try { const files = must(await sb.storage.from('avatars').list(id)) || []; if (files.length) await sb.storage.from('avatars').remove(files.map((f) => `${id}/${f.name}`)); } catch (e) {}
    must(await sb.rpc('delete_my_account'));
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  };

  /* ---------- shared clinic data: every group in its own table, one row per item ----------
     clinic_state keeps settings and counters; the lists below each live in their own table. */
  const TABLES = { doctors: ['clinic_doctors', 'id'], treatments: ['clinic_treatments', 'id'], patients: ['clinic_patients', 'id'], appts: ['clinic_appointments', 'id'], queue: ['clinic_queue', 'token'], payments: ['clinic_payments', 'id'], followups: ['clinic_followups', 'id'], enquiries: ['clinic_enquiries', 'id'], threads: ['clinic_messages', 'id'], waitlist: ['clinic_waitlist', 'id'] };
  const clinicData = {
    TABLES,
    // { meta: {...} | null, cols: { patients: [...], ... } }
    load: async (clinicId) => {
      const meta = must(await sb.from('clinic_state').select('state').eq('clinic_id', clinicId).maybeSingle());
      const cols = {};
      await Promise.all(Object.entries(TABLES).map(async ([k, [t]]) => {
        const rows = []; let from = 0;
        for (;;) { const page = must(await sb.from(t).select('data, pos').eq('clinic_id', clinicId).order('pos').range(from, from + 999)); rows.push(...page); if (page.length < 1000) break; from += 1000; }
        cols[k] = rows.map((r) => r.data);
      }));
      return { meta: meta ? meta.state : null, cols };
    },
    // writes only what changed: { meta?, put: { key: [{ id, pos, data }] }, del: { key: [id] } }
    save: async (clinicId, client, { meta, put, del }) => {
      const me = await uid(); const jobs = [];
      if (meta) jobs.push(sb.from('clinic_state').upsert({ clinic_id: clinicId, state: meta, updated_by: me }, { onConflict: 'clinic_id' }).then(must));
      for (const [k, rows] of Object.entries(put || {})) for (let i = 0; i < rows.length; i += 500)
        jobs.push(sb.from(TABLES[k][0]).upsert(rows.slice(i, i + 500).map((r) => ({ clinic_id: clinicId, id: String(r.id), pos: r.pos, data: r.data, client, updated_by: me })), { onConflict: 'clinic_id,id' }).then(must));
      for (const [k, ids] of Object.entries(del || {})) if (ids.length) jobs.push(sb.from(TABLES[k][0]).delete().eq('clinic_id', clinicId).in('id', ids.map(String)).then(must));
      await Promise.all(jobs);
    },
    // cb({ key, type, row, old }) for changes made on other devices; key 'meta' for settings
    watch: (clinicId, cb) => {
      const ch = sb.channel('clinic-data-' + clinicId);
      ch.on('postgres_changes', { event: '*', schema: 'public', table: 'clinic_state', filter: 'clinic_id=eq.' + clinicId }, (p) => p.new && cb({ key: 'meta', type: p.eventType, row: p.new }));
      Object.entries(TABLES).forEach(([k, [t]]) => {
        ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: t, filter: 'clinic_id=eq.' + clinicId }, (p) => cb({ key: k, type: 'INSERT', row: p.new }));
        ch.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: t, filter: 'clinic_id=eq.' + clinicId }, (p) => cb({ key: k, type: 'UPDATE', row: p.new }));
        ch.on('postgres_changes', { event: 'DELETE', schema: 'public', table: t }, (p) => p.old && p.old.clinic_id === clinicId && cb({ key: k, type: 'DELETE', old: p.old }));
      });
      ch.subscribe();
      return () => { try { sb.removeChannel(ch); } catch (e) {} };
    },
  };

  window.DFDB = { enabled, client: sb, friendly, auth, loadProfile, saveProfile, uploadAvatar, setStep, finishOnboarding, parseCSV, toPatients, importFile, importLink, requestTeam, saveDemo, uploadPatientFile, patientFileUrl, deleteAccount, clinicData };
})();
