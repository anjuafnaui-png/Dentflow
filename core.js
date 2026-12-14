/* DentFlow core: helpers, store, icons and shared UI. */
(function () {
  const { useState, useEffect, useMemo, useRef, useContext, createContext, useCallback } = React;
  const html = htm.bind(React.createElement);

  /* ---------- helpers ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (min) => { if (min == null) return '—'; let h = Math.floor(min / 60), m = Math.round(min % 60); if (m === 60) { h++; m = 0; } const ap = h >= 12 ? 'PM' : 'AM'; const hh = h % 12 || 12; return `${hh}:${pad(m)} ${ap}`; };
  const fmtShort = (min) => fmt(min).replace(':00 ', ' ');
  /* "45 min", "1 h 20 min" */
  const fmtDur = (m) => { m = Math.max(0, Math.round(m)); if (m < 60) return `${m} min`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h} h ${r} min` : `${h} h`; };
  const money = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const initials = (name) => name.replace(/^Dr\s+/, '').replace('@', '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const TONES = ['blue', 'lime', 'warm', 'green', 'grey'];
  const toneOf = (s) => TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayDate = (s, i) => { const t = s.clinic.today; return new Date(t.y, t.m, t.d + i); };
  const dayLabel = (s, i, long) => { if (i === 0 && !long) return 'Today'; if (i === 1 && !long) return 'Tomorrow'; const d = dayDate(s, i); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const relDay = (s, i) => { const d = dayDate(s, i); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const uid = () => Math.random().toString(36).slice(2, 9);

  const pat = (s, id) => s.patients.find((p) => p.id === id) || { id, name: 'Unknown', phone: '', timeline: [], clinical: [], tags: [] };
  const doc = (s, id) => s.doctors.find((d) => d.id === id) || { id, name: 'Any doctor', short: 'Any doctor', role: '' };
  const avgFor = (s, name) => (s.treatments.find((t) => t.name === name) || { avg: 30 }).avg;
  const hoursFor = (s, docId, day) => { if (s.unavailable.some((u) => u.doctorId === docId && u.day === day)) return null; const d = doc(s, docId); const wd = dayDate(s, day).getDay(); return (d.days || {})[wd] || null; };
  const apptsOn = (s, day, docId) => s.appts.filter((a) => a.day === day && (!docId || a.doctorId === docId));
  const liveAppts = (s, day, docId) => apptsOn(s, day, docId).filter((a) => a.status !== 'cancelled' && a.status !== 'moved');
  const freeSlots = (s, docId, day, dur = 30) => {
    const h = hoursFor(s, docId, day); if (!h) return [];
    const taken = liveAppts(s, day, docId); const out = [];
    for (let t = h[0]; t + dur <= h[1]; t += 30) {
      if (day === 0 && t < s.now + 5) continue;
      if (taken.some((a) => t < a.time + a.duration && a.time < t + dur)) continue;
      out.push(t);
    }
    return out;
  };
  const URG = { emergency: 0, pain: 1, routine: 2 };
  const waitingFor = (s, docId) => s.queue.filter((q) => q.status === 'waiting' && (!docId || q.doctorId === docId))
    .sort((a, b) => (a.priority ? -1 : 0) - (b.priority ? -1 : 0) || URG[a.urgency] - URG[b.urgency] || a.arrivedAt - b.arrivedAt);
  const inChair = (s, docId) => s.queue.find((q) => q.status === 'in' && q.doctorId === docId);
  const overBy = (s, q) => q && q.status === 'in' ? s.now - q.startedAt - avgFor(s, q.treatment) : 0;
  const estimates = (s) => {
    const est = {};
    for (const d of s.doctors) {
      const cur = inChair(s, d.id);
      let cursor = cur ? Math.max(s.now, cur.startedAt + avgFor(s, cur.treatment)) : s.now;
      const bz = (s.busy || {})[d.id]; if (bz && bz.until > cursor) cursor = bz.until;
      for (const q of waitingFor(s, d.id)) { est[q.token] = cursor; cursor += avgFor(s, q.treatment); }
    }
    return est;
  };
  const delays = (s) => s.doctors.map((d) => { const q = inChair(s, d.id); const o = overBy(s, q); return { doctor: d, item: q, over: o, affected: waitingFor(s, d.id) }; })
    .filter((x) => x.item && x.over >= s.settings.softDelay);
  /* doctors whose shift has started but who haven't arrived yet */
  const lateDocs = (s) => s.doctors.map((d) => { const h = hoursFor(s, d.id, 0); return h && s.now >= h[0] && s.now < h[1] && !(s.arrived || []).includes(d.id) ? { doctor: d, late: s.now - h[0], from: h[0] } : null; }).filter(Boolean);
  const busyWith = (s, id) => { const b = (s.busy || {})[id]; return b && b.until > s.now ? b : null; };
  const doctorStatus = (s, d) => {
    const h = hoursFor(s, d.id, 0);
    if (!h) return { label: s.unavailable.some((u) => u.doctorId === d.id && u.day === 0) ? 'Unavailable' : 'Not in today', tone: 'neutral', note: 'Not scheduled today' };
    if (s.now < h[0]) return { label: 'Joins soon', tone: 'neutral', note: `From ${fmt(h[0]).toLowerCase()}` };
    if (s.now >= h[1]) return { label: 'Left', tone: 'neutral', note: `Back next working day` };
    const q = inChair(s, d.id);
    if (q) { const o = overBy(s, q); const free = Math.max(s.now, q.startedAt + avgFor(s, q.treatment)); return o >= s.settings.softDelay ? { label: `${o} min late`, tone: 'err', note: `With ${pat(s, q.patientId).name.split(' ')[0]}` } : { label: 'With patient', tone: 'info', note: `Free ${fmt(free).toLowerCase()}` }; }
    return { label: 'Available', tone: 'ok', note: 'Free now' };
  };
  const receiptsToday = (s) => s.payments;
  const collected = (s) => s.payments.reduce((a, p) => a + p.amount, 0);
  const balanceOf = (q) => (q.charges || []).reduce((a, c) => a + c.amount, 0) - (q.discount || 0);
  const pendingBills = (s) => s.queue.filter((q) => q.status === 'billing');

  /* ---------- store ---------- */
  const KEY = 'dentflow-demo-v2';
  /* the whole clinic day is kept on this device, so a reload never loses bookings, check-ins or bills.
     A new calendar day starts a fresh demo day; who you are is always kept. */
  const dayKey = () => new Date().toDateString();
  const load = () => { try { const raw = localStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); if (v && v.state) { const f = fresh(); if (v.version === 2 && v.day === dayKey() && v.state.queue) return { ...f, ...v.state, now: f.now, settings: { ...f.settings, ...v.state.settings, clockRunning: false }, user: { ...f.user, ...v.state.user }, clinic: { ...f.clinic, ...v.state.clinic } }; return { ...f, user: { ...f.user, ...v.state.user }, clinic: { ...f.clinic, name: v.state.clinic.name, id: v.state.clinic.id } }; } } } catch (e) {} return null; };
  const save = (st) => { try { localStorage.setItem(KEY, JSON.stringify({ version: 2, day: dayKey(), state: st })); } catch (e) {} };
  /* what is shared with the rest of the clinic: everything except who is signed in on this device */
  const CLIENT = Math.random().toString(36).slice(2);
  const sharedPart = (st) => { const { user, now, ...rest } = st; return { ...rest, _client: CLIENT }; }; // the demo clock stays per device
  const isUuid = (x) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(x || ''));
  const fresh = () => JSON.parse(JSON.stringify(window.DF_SEED));

  const Store = createContext(null);
  function StoreProvider({ children }) {
    const [state, setState] = useState(() => load() || fresh());
    const rev = useRef(0); const snapshots = useRef({}); const past = useRef([]); const future = useRef([]); const [, bump] = useState(0);
    const [toasts, setToasts] = useState([]);
    useEffect(() => { save(state); }, [state]);
    /* live sync with the clinic's data in Supabase (only when signed in to a real clinic).
       Each list (patients, appointments, queue, bills…) is its own table; only changed items are written. */
    const [sync, setSync] = useState('local'); // local | loading | saving | saved | offline
    const sy = useRef({ ready: false, meta: '', cols: {}, timer: 0 }); const [kick, setKick] = useState(0);
    const clinicId = state.clinic && state.clinic.id;
    const stRef = useRef(state); stRef.current = state;
    useEffect(() => {
      const DB = window.DFDB; if (!DB || !DB.enabled || !DB.clinicData || !isUuid(clinicId)) { setSync('local'); return; }
      const T = DB.clinicData.TABLES; let alive = true, stop = null; sy.current.ready = false; setSync('loading');
      const keyOf = (k, item) => String(item[T[k][1]]);
      const mergeMeta = (meta) => { const { _client, ...m } = meta; Object.keys(T).forEach((k) => delete m[k]); return m; };
      DB.clinicData.load(clinicId).then(({ meta, cols }) => {
        if (!alive) return;
        const has = meta || Object.values(cols).some((c) => c.length);
        if (has) {
          const m = meta ? mergeMeta(meta) : {}; if (m.settings) m.settings = { ...m.settings, clockRunning: false }; // the demo clock never starts on its own
          setState((cur) => { const next = { ...cur, ...m, user: cur.user, now: cur.now, clinic: { ...cur.clinic, ...(m.clinic || {}), id: cur.clinic.id, name: cur.clinic.name } };
            Object.keys(T).forEach((k) => { if (cols[k].length) next[k] = cols[k]; else if (meta && Array.isArray(meta[k])) next[k] = meta[k]; }); return next; });
          sy.current.meta = meta && !Object.keys(T).some((k) => Array.isArray(meta[k])) ? JSON.stringify(m) : ''; // old single-copy format: rewrite once
        } else sy.current.meta = '';
        sy.current.cols = {}; Object.keys(T).forEach((k) => { const mp = new Map(); cols[k].forEach((it, i) => mp.set(keyOf(k, it), { pos: i, json: JSON.stringify(it) })); sy.current.cols[k] = mp; });
        sy.current.ready = true; setSync('saved'); setKick((x) => x + 1); // upload anything the database doesn't have yet
        stop = DB.clinicData.watch(clinicId, ({ key, type, row, old }) => {
          if (!alive) return;
          if (key === 'meta') { if (row.state && row.state._client === CLIENT) return; const m = mergeMeta(row.state || {}); sy.current.meta = JSON.stringify(m); setState((cur) => ({ ...cur, ...m, user: cur.user, now: cur.now, clinic: { ...cur.clinic, ...(m.clinic || {}), id: cur.clinic.id, name: cur.clinic.name } })); return; }
          if (row && row.client === CLIENT) return;
          const mp = sy.current.cols[key] || (sy.current.cols[key] = new Map());
          if (type === 'DELETE') { const id = String(old.id); mp.delete(id); setState((cur) => ({ ...cur, [key]: cur[key].filter((it) => keyOf(key, it) !== id) })); return; }
          const id = String(row.id); mp.set(id, { pos: row.pos, json: JSON.stringify(row.data) });
          setState((cur) => { const arr = cur[key].filter((it) => keyOf(key, it) !== id); arr.splice(Math.min(row.pos, arr.length), 0, row.data); return { ...cur, [key]: arr }; });
        });
      }).catch(() => { if (alive) { sy.current.ready = true; setSync('offline'); } });
      return () => { alive = false; if (stop) stop(); };
    }, [clinicId]);
    useEffect(() => {
      const DB = window.DFDB; if (!sy.current.ready || !DB || !DB.enabled || !DB.clinicData || !isUuid(clinicId)) return;
      clearTimeout(sy.current.timer);
      sy.current.timer = setTimeout(() => {
        const T = DB.clinicData.TABLES; const st = stRef.current; const { _client, ...shared } = sharedPart(st);
        const meta = { ...shared }; Object.keys(T).forEach((k) => delete meta[k]); const mj = JSON.stringify(meta);
        const put = {}, del = {}, nextCols = {}; let n = 0;
        Object.keys(T).forEach((k) => {
          const old = sy.current.cols[k] || new Map(); const mp = new Map();
          (st[k] || []).forEach((it, i) => { const id = String(it[T[k][1]]); const json = JSON.stringify(it); mp.set(id, { pos: i, json }); const o = old.get(id); if (!o || o.json !== json || o.pos !== i) { (put[k] = put[k] || []).push({ id, pos: i, data: it }); n++; } });
          old.forEach((_, id) => { if (!mp.has(id)) { (del[k] = del[k] || []).push(id); n++; } });
          nextCols[k] = mp;
        });
        const metaChanged = mj !== sy.current.meta;
        if (!n && !metaChanged) return;
        setSync('saving');
        DB.clinicData.save(clinicId, CLIENT, { meta: metaChanged ? { ...meta, _client: CLIENT } : null, put, del })
          .then(() => { sy.current.cols = nextCols; sy.current.meta = mj; setSync('saved'); }, () => setSync('offline'));
      }, 800);
    }, [state, clinicId, kick]);
    useEffect(() => {
      if (!state.settings.clockRunning) return;
      const t = setInterval(() => setState((s) => (s.now >= 19 * 60 ? s : { ...s, now: s.now + 1 })), state.settings.speed * 1000);
      return () => clearInterval(t);
    }, [state.settings.clockRunning, state.settings.speed]);
    const toast = useCallback((text, opts = {}) => { const id = uid(); setToasts((t) => [...t, { id, text, ...opts }]); setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), opts.ms || 4200); }, []);
    const commit = useCallback((fn, logText, opts = {}) => {
      rev.current++;
      setState((prev) => {
        const next = JSON.parse(JSON.stringify(prev)); fn(next);
        if (logText) { const id = uid(); next.log = [{ id, text: logText, time: next.now, ai: !!opts.ai }, ...next.log].slice(0, 40); snapshots.current[id] = prev; past.current = [...past.current, { st: prev, label: logText }].slice(-30); future.current = []; }
        return next;
      });
      if (logText) bump((x) => x + 1);
      if (logText && !opts.silent) toast(logText, { undo: true, ms: opts.ms || 5000 });
    }, [toast]);
    /* undo / redo of the last receptionist actions (calls in, bookings, messages) */
    const undo = useCallback(() => {
      const h = past.current.pop(); if (!h) return;
      setState((cur) => { future.current = [...future.current, { st: cur, label: h.label }]; return { ...h.st, now: cur.now }; });
      bump((x) => x + 1); toast(`Undone: ${h.label.split(' · ')[0]}`);
    }, [toast]);
    const redo = useCallback(() => {
      const h = future.current.pop(); if (!h) return;
      setState((cur) => { past.current = [...past.current, { st: cur, label: h.label }]; return { ...h.st, now: cur.now }; });
      bump((x) => x + 1); toast(`Redone: ${h.label.split(' · ')[0]}`);
    }, [toast]);
    const canUndo = past.current.length > 0, canRedo = future.current.length > 0;
    const reset = useCallback(() => { snapshots.current = {}; past.current = []; future.current = []; setState((cur) => ({ ...fresh(), user: cur.user })); toast('Demo data reset'); }, [toast]);
    const value = useMemo(() => ({ s: state, rev, set: setState, commit, undo, redo, canUndo, canRedo, toast, toasts, reset, sync }), [state, commit, undo, redo, canUndo, canRedo, toast, toasts, reset, sync]);
    return html`<${Store.Provider} value=${value}>${children}<//>`;
  }
  const useStore = () => useContext(Store);

  /* ---------- UI shell state (routes, overlays) ---------- */
  const Shell = createContext(null);
  const useShell = () => useContext(Shell);

  /* ---------- icons (rounded line, 1.5 stroke) ---------- */
  const I = {
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    chevrondown: '<path d="m6 9 6 6 6-6"/>', shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>', clip: '<path d="m21 11-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/>',
    search: '<circle cx="11.5" cy="11.5" r="8"/><path d="m17.5 17.5 3.5 3.5"/>',
    users: '<circle cx="9" cy="7.5" r="3.5"/><path d="M15 11a3 3 0 1 0 0-6"/><path d="M3 19.5c0-2.8 2.7-5 6-5s6 2.2 6 5"/><path d="M17 14.6c2.3.4 4 2.2 4 4.4"/>',
    home: '<path d="M3.5 10.5 12 4l8.5 6.5V19a2 2 0 0 1-2 2h-3.5v-5.5h-6V21H5.5a2 2 0 0 1-2-2v-8.5Z"/>',
    pulse: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M6.5 12.5h2.2l1.8-3.5 3 6 1.8-3h2.2"/>',
    widget: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01"/>',
    userid: '<rect x="2.5" y="4.5" width="19" height="15" rx="4"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.6-1.5 1.8-2.2 3.2-2.2s2.6.7 3.2 2.2M15 10h4M15 13.5h3"/>',
    checklist: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 9 1.5 1.5L11 8M7 15l1.5 1.5L11 14M14 9.5h3.5M14 15.5h3.5"/>',
    chat: '<path d="M12 21a9 9 0 1 0-8-4.9L3 21l4.9-1A9 9 0 0 0 12 21Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    chatmoney: '<path d="M12 21a9 9 0 1 0-8-4.9L3 21l4.9-1A9 9 0 0 0 12 21Z"/><path d="M12 7.5v9M14.2 9.3h-3a1.5 1.5 0 0 0 0 3h1.6a1.5 1.5 0 0 1 0 3H9.8"/>',
    transfer: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7 9.5h10l-2.5-2.5M17 14.5H7l2.5 2.5"/>',
    bell: '<path d="M6 10a6 6 0 1 1 12 0v3.5l1.5 3h-15l1.5-3V10Z"/><path d="M9.8 19.5a2.3 2.3 0 0 0 4.4 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    chair: '<path d="M7.5 4.5A1.5 1.5 0 0 1 9 3h6a1.5 1.5 0 0 1 1.5 1.5V11h-9V4.5Z"/><rect x="5" y="11" width="14" height="4" rx="2"/><path d="M7.5 15v6M16.5 15v6"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 4v4.5H8M12 7.5V12l3 2"/>',
    danger: '<path d="M10.3 4.2 2.7 17.4a2 2 0 0 0 1.7 3.1h15.2a2 2 0 0 0 1.7-3.1L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5V14M12 17.2v.1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    stethoscope: '<path d="M6 3H5a2 2 0 0 0-2 2v4a5 5 0 0 0 10 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 14v1.5a5.5 5.5 0 0 0 11 0V13"/><circle cx="19" cy="11" r="2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    addcircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    userplus: '<circle cx="10" cy="7.5" r="3.5"/><path d="M3.5 20c0-3 2.9-5.5 6.5-5.5 1.3 0 2.5.3 3.5.9M18 14v6M15 17h6"/>',
    walk: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="M8 21l2.5-5 2.5 2v3M10.5 16l1-5.5 3 2.5h3M11.5 10.5 8.5 11.5 7 14"/>',
    arrowright: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowup: '<path d="M7 17 17 7M9 7h8v8"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    phone: '<path d="M16.1 13.4c-.5-.4-1.2-.4-1.7 0l-1 .8c-1.6-.8-2.8-2-3.6-3.6l.8-1c.4-.5.4-1.2 0-1.7L9 6.1c-.5-.6-1.4-.6-2 0l-1 1c-.8.8-1 2-.5 3a14 14 0 0 0 8.4 8.4c1 .5 2.2.3 3-.5l1-1c.6-.6.6-1.5 0-2Z" transform="translate(-0.5 -0.5) scale(1.04)"/>',
    whatsapp: '<path d="M12 21a9 9 0 1 0-7.8-4.5L3 21l4.5-1.2A9 9 0 0 0 12 21Z"/><path d="M9.2 8.6c.3-.3.8-.3 1 .1l.6 1.2c.1.3 0 .6-.2.8l-.4.4c.4.9 1.2 1.7 2.1 2.1l.4-.4c.2-.2.5-.3.8-.2l1.2.6c.4.2.4.7.1 1l-.5.5c-.5.5-1.2.6-1.8.3a7 7 0 0 1-3.6-3.6c-.3-.6-.2-1.3.3-1.8Z"/>',
    rupee: '<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 10.8h6M9.6 8c3 0 3 5.3 0 5.3H9l4.6 3.2"/>',
    sparkles: '<path d="M10 4.5c.4 2.9 1.6 4.1 4.5 4.5-2.9.4-4.1 1.6-4.5 4.5-.4-2.9-1.6-4.1-4.5-4.5 2.9-.4 4.1-1.6 4.5-4.5Z"/><path d="M17 13c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z"/>',
    checkcircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.2 2.2 4.8-5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chevronright: '<path d="m9 5 7 7-7 7"/>',
    chevronleft: '<path d="m15 5-7 7 7 7"/>', chevronright: '<path d="m9 5 7 7-7 7"/>', chevrondown: '<path d="m19 9-7 7-7-7"/>',
    x: '<path d="M17 7 7 17M7 7l10 10"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3v.1"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="3.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2"/>',
    send: '<path d="m10 14 4-4M20.5 3.5 3.8 9.6c-.8.3-.8 1.4 0 1.7l6.2 2.7 2.7 6.2c.3.8 1.4.8 1.7 0l6.1-16.7Z"/>',
    mic: '<rect x="8.5" y="3" width="7" height="11" rx="3.5"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    edit: '<path d="m14.4 5.6 4 4M4 20l1-4.6L15.6 4.8a1.9 1.9 0 0 1 2.8 0l.8.8a1.9 1.9 0 0 1 0 2.8L8.6 19 4 20Z"/>',
    flag: '<path d="M5 21V4.5M5 4.5h11.3c.9 0 1.4 1 .9 1.7L15.5 9l1.7 2.8c.5.7 0 1.7-.9 1.7H5"/>',
    inbox: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 13h4.5l1.5 2.5h6l1.5-2.5H21"/>',
    bolt: '<path d="M13 3 5.5 13.2c-.3.4 0 1 .5 1H11l-1 6.8 7.5-10.2c.3-.4 0-1-.5-1H13V3Z"/>',
    cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    pill: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="m9.7 8.7 4.6 6.6"/>',
    trash: '<path d="M4 7h16"/><path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2"/><path d="M6 7l.9 12a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 7"/><path d="M10 11v6M14 11v6"/>',
    undo: '<path d="M4 8h10.5a5.5 5.5 0 0 1 0 11H8"/><path d="M7.5 4.5 4 8l3.5 3.5"/>',
    receipt: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21V4.5Z"/><path d="M9 8h6M9 12h6"/>',
    more: '<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    tooth: '<path d="M12 6c-1.8-2.2-7-2.4-7 2.5 0 2.6 1.4 4 1.8 6.2.5 2.8.9 5.8 2.2 5.8s1.4-3.8 3-3.8 1.7 3.8 3 3.8 1.7-3 2.2-5.8c.4-2.2 1.8-3.6 1.8-6.2 0-4.9-5.2-4.7-7-2.5Z"/>',
    filter: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v1.3c0 .4-.2.8-.4 1.1L14 13.5V19l-4 2v-7.5L4.4 7.9c-.3-.3-.4-.7-.4-1.1V5.5Z"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h2"/>',
    monitor: '<rect x="2.5" y="4" width="19" height="13" rx="3"/><path d="M8 21h8M12 17v4"/>',
    smartphone: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M11 18.5h2"/>',
    pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 5.5v13l10-6.5-10-6.5Z"/>',
    logout: '<path d="M9 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h3M16 17l5-5-5-5M21 12H9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z"/>',
    camera: '<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7h.01"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.8"/><path d="m3.5 17 4.2-4.2a1.5 1.5 0 0 1 2.1 0L15 18M13 16l2.2-2.2a1.5 1.5 0 0 1 2.1 0L20.5 17"/>',
    upload: '<path d="M4 15v2a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-2M12 15V3.5M8 7.5l4-4 4 4"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2.5"/>', grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>', redo: '<path d="M20 8H9.5a5.5 5.5 0 0 0 0 11H16"/><path d="M16.5 4.5 20 8l-3.5 3.5"/>', hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V12m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4.3 16a1.6 1.6 0 0 1 2.3-2.2L8 15"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
    refresh: '<path d="M20 11A8 8 0 0 0 5.6 6.5L4 8M4 3.5V8h4.5M4 13a8 8 0 0 0 14.4 4.5L20 16M20 20.5V16h-4.5"/>',
  };
  function Icon({ name, size = 20, className = '', style }) {
    return html`<svg className=${'ic ' + className} style=${style} width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: I[name] || I.alert }}></svg>`;
  }

  /* ---------- UI primitives ---------- */
  const cx = (...a) => a.filter(Boolean).join(' ');
  function Btn({ v = 'secondary', size = 'md', icon, iconRight, children, onClick, full, className, disabled, title, type = 'button', id }) {
    return html`<button id=${id} type=${type} title=${title} disabled=${disabled} className=${cx('btn', 'btn-' + v, 'btn-' + size, full && 'btn-full', className)} onClick=${onClick}>
      ${icon && html`<${Icon} name=${icon} size=${size === 'sm' ? 16 : 18} />`}${children && html`<span>${children}</span>`}${iconRight && html`<${Icon} name=${iconRight} size=${size === 'sm' ? 16 : 18} />`}</button>`;
  }
  function IconBtn({ icon, onClick, title, v = 'plain', badge, className }) {
    return html`<button type="button" className=${cx('iconbtn', 'iconbtn-' + v, className)} onClick=${onClick} title=${title} aria-label=${title}><${Icon} name=${icon} size=${20} />${badge ? html`<span className="dot-badge">${badge}</span>` : null}</button>`;
  }
  function Chip({ tone = 'neutral', dot, children, className, onClick }) {
    return html`<span className=${cx('chip', 'chip-' + tone, onClick && 'chip-click', className)} onClick=${onClick}>${dot && html`<i className="chip-dot"></i>`}${children}</span>`;
  }
  const PHOTOS = {"Dr Amritha KV": "dr-amritha", "Dr Arun Dev": "dr-arun", "Dr Rahul John": "dr-rahul", "Dr Priya Mohan": "dr-priya", "Dr Meera Nair": "dr-meera", "Dr Sanjay Kumar": "dr-sanjay", "Rajesh Kumar": "pt-rajesh", "Surya Reka": "pt-surya", "Anjali Menon": "pt-anjali", "Anil Kumar": "pt-anil", "Dev Raj K": "pt-devraj", "Arun V": "pt-arunv", "Aravind Krish": "pt-aravind", "Kalyan Kumar": "pt-kalyan", "Ann Joseph": "pt-ann", "Joseph Mathew": "pt-joseph", "Meera Nair": "pt-meera", "Faizal Rahman": "pt-faizal", "Karthika Suresh": "pt-karthika", "Soya Manas": "pt-soya", "Lakshmi Menon": "pt-lakshmi", "Nikhil Das": "pt-nikhil", "Riya Sam": "pt-riya", "Aparna Dhas": "pt-aparna", "Arjun Krishna": "pt-arjun", "Vinod Kumar": "pt-vinod", "Fathima Rasheed": "pt-fathima", "Nisha Varghese": "st-nisha", "Priya Thomas": "pt-priyat", "Rohan George": "pt-rohan", "Dr Amritha": "dr-amritha", "Dr Arun": "dr-arun", "Dr Rahul": "dr-rahul", "Dr Priya": "dr-priya", "Nisha · Clinic manager": "st-nisha", "Neha Pillai": "p2-01", "Rahul Varma": "p2-02", "Deepa Nair": "p2-03", "Sreejith Menon": "p2-04", "Anitha George": "p2-05", "Abdul Salam": "p2-06", "Gopika Das": "p2-07", "Thomas Kurian": "p2-08", "Shalini Raj": "p2-09", "Vishnu Prasad": "p2-10", "Mariam Basheer": "p2-11", "Hari Shankar": "p2-12", "Revathi Iyer": "p2-13", "Jithin Paul": "p2-14", "Asha Kumari": "p2-15", "Suresh Babu": "p2-16", "Nandana S": "p2-17", "Ajay Mohan": "p2-18", "Bindu Joseph": "p2-19", "Kiran Thomas": "p2-20", "Swathi Menon": "p2-21", "Manoj Pillai": "p2-22", "Divya Krishnan": "p2-23", "Adarsh R": "p2-24", "Sneha Varghese": "p2-25", "Rajan Nair": "p2-26", "Lekha Suresh": "p2-27", "Akhil Dev": "p2-28", "Shabna Ali": "p2-29", "Pradeep Kumar": "p2-30"};
  function Avatar({ name, size = 40, tone, photo }) {
    const ph = photo || (PHOTOS[name] && 'img/' + PHOTOS[name] + '.jpg');
    if (ph) return html`<img className="avatar avatar-img" src=${ph} alt="" style=${{ width: size, height: size }} />`;
    const t = tone || toneOf(name || '?');
    return html`<span className=${'avatar av-' + t} style=${{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>${initials(name || '?')}</span>`;
  }
  /* Flow AI: asks the server function (/api/flow). Throws if it can't be reached, so callers can fall back. */
  async function askFlow(messages, context) {
    if (location.protocol === 'file:') throw new Error('offline');
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
    try {
      const r = await fetch('/api/flow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages, context }), signal: ctl.signal });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.text) throw new Error(j.error || 'Flow AI is unavailable');
      setFlowLive(true); return j.text;
    } catch (e) { setFlowLive(false); throw e; } finally { clearTimeout(t); }
  }
  /* is Flow AI answering with the real AI? One tiny check per visit, then every answer keeps it up to date. */
  let flowLive = null; const flowSubs = new Set();
  function setFlowLive(v) { if (flowLive === v) return; flowLive = v; try { sessionStorage.setItem('dentflow-ai-live', v ? '1' : '0'); } catch (e) {} flowSubs.forEach((f) => f(v)); }
  function checkFlow() {
    if (flowLive !== null) return; let c = null; try { c = sessionStorage.getItem('dentflow-ai-live'); } catch (e) {}
    if (c !== null) { flowLive = c === '1'; return; }
    flowLive = false; if (location.protocol === 'file:') return;
    fetch('/api/flow?ping=1').then((r) => setFlowLive(r.ok), () => {});
  }
  function useFlowLive() {
    checkFlow(); const [live, setLive] = useState(flowLive);
    useEffect(() => { flowSubs.add(setLive); return () => flowSubs.delete(setLive); }, []);
    return live;
  }
  function AiTag() {
    const live = useFlowLive();
    return live ? html`<span className="tag-sample tag-live" title="Answers come from a live AI. Always check before acting.">Live AI</span>`
      : html`<span className="tag-sample" title="Flow AI is not connected to a live AI yet. Its answers are examples.">Sample answers</span>`;
  }
  function Logo({ size = 28 }) {
    return html`<span className="df-logo" style=${{ fontSize: size }}>dentflo<svg width=${size * 0.98} height=${size * 0.72} viewBox="0 0 26 19" aria-hidden="true"><defs><linearGradient id="dflw" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stopColor="#D6F56A" /><stop offset=".45" stopColor="#9BDB4A" /><stop offset="1" stopColor="#25A045" /></linearGradient></defs><path d="M3.2 3v7.6c0 3.4 2.2 5.4 5 5.4s4.8-2 4.8-5.4V8.2M13 10.6c0 3.4 2 5.4 4.8 5.4s5-2 5-5.4V3" fill="none" stroke="url(#dflw)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" /></svg></span>`;
  }
  function Token({ children, tone }) { return html`<span className=${cx('token', tone && 'token-' + tone)}>${children}</span>`; }
  function Seg({ items, value, onChange, className, size }) {
    return html`<div className=${cx('seg', size === 'sm' && 'seg-sm', className)} role="tablist">${items.map((it) => {
      const v = typeof it === 'string' ? it : it.value; const l = typeof it === 'string' ? it : it.label;
      return html`<button type="button" role="tab" aria-selected=${v === value} key=${v} className=${cx('seg-item', v === value && 'on')} onClick=${() => onChange(v)}>${l}</button>`;
    })}</div>`;
  }
  function Field({ label, children, hint, error, id }) {
    return html`<label className=${cx('field', error && 'field-err')} htmlFor=${id}><span className="field-label">${label}</span>${children}${(error || hint) && html`<span className="field-hint">${error || hint}</span>`}</label>`;
  }
  function Toggle({ on, onChange, label, id }) {
    return html`<button type="button" id=${id} role="switch" aria-checked=${on} aria-label=${label} className=${cx('toggle', on && 'on')} onClick=${() => onChange(!on)}><i></i></button>`;
  }
  function Card({ children, className, title, action, icon, pad = true }) {
    return html`<section className=${cx('card', !pad && 'card-flush', className)}>
      ${title && html`<header className="card-head">${icon && html`<span className="tile"><${Icon} name=${icon} size=${18} /></span>`}<h3>${title}</h3><div className="grow"></div>${action}</header>`}
      ${children}</section>`;
  }
  function Empty({ icon = 'checkcircle', title, children }) {
    return html`<div className="empty"><span className="tile tile-lg"><${Icon} name=${icon} size=${22} /></span><b>${title}</b>${children && html`<p>${children}</p>`}</div>`;
  }
  function AIBadge({ label = 'Flow AI' }) { return html`<span className="ai-badge"><${Icon} name="sparkles" size=${14} />${label}</span>`; }
  function Progress({ value, tone }) { return html`<div className=${cx('progress', tone && 'progress-' + tone)}><i style=${{ width: Math.max(4, Math.min(100, value * 100)) + '%' }}></i></div>`; }


  /* ---------- chat tools: talk (voice) and attach (image / PDF) ---------- */
  function useChatTools(setQ, onError) {
    const [files, setFiles] = useState([]); const [rec, setRec] = useState(null);
    const fileRef = useRef(); const recog = useRef(); const mr = useRef();
    const err = (t) => onError && onError(t);
    const stop = () => { try { recog.current && recog.current.stop(); } catch (e) {} recog.current = null; if (mr.current && mr.current.state !== 'inactive') mr.current.stop(); setRec(null); };
    const startMic = () => {
      if (rec) return stop();
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const r = new SR(); r.lang = 'en-IN'; r.interimResults = true; r.continuous = true;
        r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; setQ(t); };
        r.onerror = (e) => { setRec(null); if (e.error === 'not-allowed' || e.error === 'service-not-allowed') err('Microphone access is blocked. Allow the microphone for this site to talk to Flow.'); };
        r.onend = () => setRec(null); recog.current = r;
        try { r.start(); setRec('speech'); } catch (e) { setRec(null); }
        return;
      }
      const md = navigator.mediaDevices;
      if (!md || !md.getUserMedia || !window.MediaRecorder) return err('Voice isn’t supported in this browser. Try Chrome or Edge.');
      md.getUserMedia({ audio: true }).then((st) => {
        const m = new MediaRecorder(st); const chunks = []; const t0 = Date.now();
        m.ondataavailable = (e) => chunks.push(e.data);
        m.onstop = () => { st.getTracks().forEach((t) => t.stop()); const b = new Blob(chunks, { type: m.mimeType || 'audio/webm' }); const sec = Math.max(1, Math.round((Date.now() - t0) / 1000));
          setFiles((f) => [...f, { id: uid(), name: `Voice note · ${Math.floor(sec / 60)}:${pad(sec % 60)}`, type: 'audio', url: URL.createObjectURL(b), size: b.size }]); setRec(null); };
        m.start(); mr.current = m; setRec('audio');
      }).catch(() => err('No microphone found, or access was blocked.'));
    };
    const onPick = (e) => {
      const list = [...(e.target.files || [])]; e.target.value = '';
      for (const f of list) {
        if (f.size > 10e6) { err(`${f.name} is over 10 MB. Pick a smaller file.`); continue; }
        const img = /^image\//.test(f.type); const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (!img && !pdf) { err('Attach a photo (JPG, PNG) or a PDF.'); continue; }
        setFiles((x) => [...x, { id: uid(), name: f.name, type: img ? 'image' : 'pdf', url: img ? URL.createObjectURL(f) : null, size: f.size }]);
      }
    };
    useEffect(() => () => stop(), []);
    const clip = html`<button type="button" className="ct-btn" title="Attach a photo or PDF" aria-label="Attach a photo or PDF" onClick=${() => fileRef.current && fileRef.current.click()}><${Icon} name="clip" size=${18} /><input ref=${fileRef} type="file" hidden multiple accept="image/*,.pdf,application/pdf" onChange=${onPick} /></button>`;
    const mic = html`<button type="button" className=${cx('ct-btn', rec && 'ct-rec')} title=${rec ? 'Stop' : 'Talk to Flow'} aria-label=${rec ? 'Stop recording' : 'Talk to Flow'} aria-pressed=${!!rec} onClick=${startMic}><${Icon} name=${rec ? 'stop' : 'mic'} size=${18} /></button>`;
    const tray = (files.length > 0 || rec) && html`<div className="ct-tray">${rec && html`<span className="ct-live"><i></i>${rec === 'speech' ? 'Listening… speak now' : 'Recording a voice note…'}</span>`}
      ${files.map((f) => html`<span key=${f.id} className="ct-file">${f.type === 'image' ? html`<img src=${f.url} alt="" />` : html`<${Icon} name=${f.type === 'audio' ? 'mic' : 'file'} size=${15} />`}<em>${f.name}</em><button type="button" aria-label=${'Remove ' + f.name} onClick=${() => setFiles((x) => x.filter((y) => y.id !== f.id))}><${Icon} name="x" size=${13} /></button></span>`)}</div>`;
    return { files, clear: () => setFiles([]), rec, stop, clip, mic, tray };
  }
  /* attachments inside a chat bubble */
  function Attachments({ files }) {
    if (!files || !files.length) return null;
    return html`<div className="ct-att">${files.map((f) => f.type === 'image' ? html`<img key=${f.id} src=${f.url} alt=${f.name} />` : f.type === 'audio' ? html`<span key=${f.id} className="ct-aud"><${Icon} name="mic" size=${15} /><audio controls src=${f.url}></audio></span>` : html`<span key=${f.id} className="ct-pdf"><${Icon} name="file" size=${16} />${f.name}</span>`)}</div>`;
  }
  const filesNote = (files) => (files && files.length ? '\n[Attached: ' + files.map((f) => `${f.name} (${f.type === 'audio' ? 'voice note' : f.type})`).join(', ') + ']' : '');

  /* status chip from queue/appt state */
  const STATUS = {
    waiting: ['warn', 'Waiting'], in: ['ok', 'In treatment'], billing: ['lime', 'Billing'], done: ['neutral', 'Completed'],
    unconfirmed: ['neutral', 'Unconfirmed'], confirmed: ['info', 'Confirmed'], checked: ['ok', 'Checked in'], cancelled: ['err', 'Cancelled'], noshow: ['err', 'No-show'], moved: ['neutral', 'Rescheduled'],
  };
  function StatusChip({ status, label }) { const [t, l] = STATUS[status] || ['neutral', status]; return html`<${Chip} tone=${t} dot>${label || l}<//>`; }

  window.DF = { html, React, useState, useEffect, useMemo, useRef, useContext, createContext, useCallback,
    fmt, fmtShort, fmtDur, money, initials, toneOf, dayDate, dayLabel, relDay, uid, pat, doc, avgFor, hoursFor, apptsOn, liveAppts, freeSlots,
    waitingFor, inChair, overBy, estimates, delays, lateDocs, busyWith, doctorStatus, receiptsToday, collected, balanceOf, pendingBills, URG,
    StoreProvider, useStore, Shell, useShell, Icon, Logo, askFlow, AiTag, useFlowLive, Btn, IconBtn, Chip, Avatar, Token, Seg, Field, Toggle, Card, Empty, AIBadge, Progress, StatusChip, STATUS, cx, useChatTools, Attachments, filesNote };
})();
