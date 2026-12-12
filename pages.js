/* DentFlow pages. Desktop uses them in the sidebar shell; mobile reuses the secondary ones. */
(function () {
  const D = window.DF, L = window.DFL, F = window.DFF;
  const { html, useState, useMemo, useEffect, useRef, fmt, money, pat, doc, dayLabel, relDay, freeSlots, hoursFor, Icon, Btn, IconBtn, Chip, Avatar, Token, Seg, Field, Toggle, Card, Empty, AIBadge, Progress, StatusChip, useStore, useShell, cx } = D;
  const { ops } = L;

  /* measures a box so content can be sized to the window instead of scrolling */
  function useBoxHeight() {
    const ref = useRef(); const [h, setH] = useState(0);
    useEffect(() => { const el = ref.current; if (!el || !window.ResizeObserver) return; const ro = new ResizeObserver((es) => setH(Math.floor(es[0].contentRect.height))); ro.observe(el); return () => ro.disconnect(); }, []);
    return [ref, h];
  }
  function PageHead({ title, sub, children }) {
    return html`<div className="page-head"><div className="grow"><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div>${children}</div>`;
  }
  function ClockChip() {
    const { s, set } = useStore();
    return html`<div className="clock-chip"><${Icon} name="calendar" size=${18} /><span>${dayLabel(s, 0, true)} · <b>${fmt(s.now)}</b></span></div>`;
  }
  function AISummary() {
    const { s } = useStore(); const sh = useShell(); const n = L.suggestions(s).length;
    return html`<button type="button" className="ai-pill" onClick=${() => sh.open('ai')}><${AIBadge} /><span>${n ? `${n} suggestion${n > 1 ? 's' : ''} need your OK` : 'All caught up'}</span><b>Review</b><${Icon} name="chevronright" size=${16} /></button>`;
  }
  function DelayBanner({ compact }) {
    const { s } = useStore(); const sh = useShell(); const dl = D.delays(s)[0]; if (!dl) return null;
    const hard = dl.over >= s.settings.hardDelay;
    return html`<div className=${cx('delay', hard ? 'delay-hard' : 'delay-soft')}><span className="tile tile-err"><${Icon} name="danger" size=${18} /></span>
      <div className="grow left"><b>${dl.doctor.short} is running ${dl.over} min late</b>${!compact && html`<small>AI re-estimated ${dl.affected.length} wait${dl.affected.length === 1 ? '' : 's'} · ${pat(s, dl.item.patientId).name}, ${dl.item.treatment.toLowerCase()}</small>`}</div>
      <${Btn} size="sm" v=${hard ? 'danger-line' : 'secondary'} onClick=${() => sh.open('manage', { doctorId: dl.doctor.id })}>${dl.affected.length ? 'Notify patients' : 'View'}</${Btn}></div>`;
  }

  /* rows for today's schedule: queue tokens + appointments not yet arrived */
  function scheduleRows(s) {
    const rows = s.queue.map((q) => { const a = q.apptId && s.appts.find((x) => x.id === q.apptId); return { key: q.token, time: a ? a.time : q.arrivedAt, token: q.token, patientId: q.patientId, doctorId: q.doctorId, treatment: q.treatment, status: q.status, q, walkin: q.kind === 'walkin' }; });
    const arrived = new Set(s.queue.map((q) => q.apptId).filter(Boolean));
    for (const a of s.appts.filter((x) => x.day === 0 && !arrived.has(x.id) && x.status !== 'moved' && x.status !== 'checked')) rows.push({ key: a.id, time: a.time, token: null, patientId: a.patientId, doctorId: a.doctorId, treatment: a.treatment, status: a.status, a });
    return rows.sort((x, y) => x.time - y.time);
  }
  function RowAction({ r }) {
    const { s, commit } = useStore(); const sh = useShell();
    if (r.q) {
      const q = r.q; const busy = D.inChair(s, q.doctorId);
      if (q.status === 'waiting') return html`<${Btn} size="sm" v=${busy ? 'line' : 'soft'} disabled=${!!busy} title=${busy ? doc(s, q.doctorId).short + ' is with a patient' : ''} onClick=${() => commit((n) => ops.callIn(n, q.token), `${q.token} ${pat(s, q.patientId).name} called in to ${doc(s, q.doctorId).short}`)}>Call in</${Btn}>`;
      if (q.status === 'in') return html`<${Btn} size="sm" v="primary" onClick=${() => commit((n) => ops.markDone(n, q.token), `${pat(s, q.patientId).name}'s treatment done · moved to billing`)}>Mark done</${Btn}>`;
      if (q.status === 'billing') return html`<${Btn} size="sm" v="primary" onClick=${() => sh.open('collect', { token: q.token })}>Collect</${Btn}>`;
      return html`<${Btn} size="sm" v="line" onClick=${() => sh.open('book', { patientId: q.patientId, doctorId: q.doctorId, source: 'Next visit' })}>Book next</${Btn}>`;
    }
    const a = r.a;
    if (a.status === 'cancelled') return html`<span className="muted small">${a.refilled ? 'Refilled' : 'Slot free'}</span>`;
    if (a.status === 'unconfirmed') return html`<${Btn} size="sm" v="line" onClick=${() => sh.open('call', { patientId: a.patientId, context: `Confirm ${fmt(a.time)} with ${doc(s, a.doctorId).short}` })}>Phone call</${Btn}>`;
    return html`<${Btn} size="sm" v="line" onClick=${() => sh.open('checkin', { apptId: a.id })}>Check in</${Btn}>`;
  }
  function statusFor(r, s) {
    if (r.q) { const q = r.q; if (q.status === 'waiting') { const first = D.waitingFor(s, q.doctorId)[0]; return first && first.token === q.token ? html`<${Chip} tone="info">Next patient<//>` : html`<${Chip} tone="warn">Waiting<//>`; } if (q.status === 'in') { const o = D.overBy(s, q); return o >= s.settings.softDelay ? html`<${Chip} tone="err">+${o} min<//>` : html`<${Chip} tone="ok">In treatment<//>`; } return html`<${StatusChip} status=${q.status} />`; }
    return html`<${StatusChip} status=${r.a.status} />`;
  }

  function ScheduleTable({ rows, compact }) {
    const { s } = useStore(); const sh = useShell();
    return html`<div className="table-wrap"><table className="table">
      <thead><tr><th>Time</th><th>Token</th><th>Patient</th>${!compact && html`<th>Doctor</th>`}<th>Status</th><th className="right">Action</th></tr></thead>
      <tbody>${rows.map((r) => { const p = pat(s, r.patientId); return html`<tr key=${r.key} className=${cx(r.status === 'in' && 'row-cur')}>
        <td className="num">${fmt(r.time)}</td>
        <td>${r.token ? html`<${Token}>${r.token.replace('T-', '')}<//>` : html`<span className="muted">—</span>`}</td>
        <td><button type="button" className="cell-btn" onClick=${() => r.a ? sh.open('appt', { apptId: r.a.id }) : sh.go('patients', p.id)}><b>${p.name}</b><small>${r.treatment}${r.walkin ? ' · walk-in' : ''}${r.q && r.q.urgency !== 'routine' ? ' · ' + r.q.urgency : ''}</small></button></td>
        ${!compact && html`<td><span className="row gap-sm nowrap"><${Avatar} name=${doc(s, r.doctorId).name} size=${28} tone=${doc(s, r.doctorId).tone} />${doc(s, r.doctorId).short}</span></td>`}
        <td>${statusFor(r, s)}</td><td className="right"><${RowAction} r=${r} /></td></tr>`; })}</tbody></table></div>`;
  }

  /* ================= Overview (green final design) ================= */
  const runSug = (x, commit, sh) => { if (x.run) x.run(commit); else if (x.go) sh.go(x.go, x.goId); else if (x.open) sh.open(x.open.flow, x.open); };
  const pad2 = (n) => String(n).padStart(2, '0');
  /* small stable pseudo-random numbers for past periods (demo history) */
  const seeded = (k) => { let h = 2166136261; for (const c of k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
  const hr12 = (h) => `${h > 12 ? h - 12 : h} ${h >= 12 ? 'PM' : 'AM'}`;
  /* KPI chart data for Day / Week / Month and the picked period (0 = current, 1 = previous …) */
  /* visits on any day: real bookings for today and later, a stable made-up history for past days (demo) */
  function dayList(s, off) {
    if (off >= 0) return s.appts.filter((a) => a.day === off && a.status !== 'moved').map((a) => ({ ...a, st: a.status })).sort((x, y) => x.time - y.time);
    const out = []; const d = D.dayDate(s, off); const wd = d.getDay();
    for (const dc of s.doctors) { const h = (dc.days || {})[wd]; if (!h) continue;
      for (let t = h[0]; t + 30 <= h[1]; t += 30) { const r = seeded(`${off}${dc.id}${t}`); if (r < 0.32) continue;
        const p = s.patients[Math.floor(seeded(`p${off}${dc.id}${t}`) * s.patients.length)]; const tr = s.treatments[Math.floor(seeded(`t${off}${t}${dc.id}`) * 13)];
        out.push({ id: `h${off}${dc.id}${t}`, patientId: p.id, doctorId: dc.id, time: t, treatment: tr.name, st: r > 0.95 ? 'noshow' : r > 0.9 ? 'cancelled' : 'done', amount: 300 + Math.round(seeded('a' + off + t + dc.id) * 8) * 200 }); } }
    return out.sort((x, y) => x.time - y.time);
  }
  /* KPI chart data for Day / Week / Month. off = the day being viewed (0 today, -1 yesterday, 2 day after tomorrow …) */
  function chartData(s, range, back, off = 0) {
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const t0 = D.dayDate(s, 0);
    if (range === 'Day') {
      const hrs = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18]; const day = off - back; const d = D.dayDate(s, day);
      const list = dayList(s, day).filter((a) => a.st !== 'cancelled');
      const walk = day === 0 ? s.queue.filter((q) => q.kind === 'walkin') : [];
      const per = hrs.map((h) => list.filter((a) => Math.floor(a.time / 60) === h).length + walk.filter((q) => Math.floor(q.arrivedAt / 60) === h).length);
      const total = list.length + walk.length; const conf = total - list.filter((a) => a.st === 'unconfirmed').length;
      return { bars: per.map((v, i) => ({ v, label: hr12(hrs[i]) })), total, conf, title: 'Appointments per hour', unit: 'hr', peakWord: 'Busiest hour', label: day === 0 ? `Today · ${MON[d.getMonth()]} ${d.getDate()}` : `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} · ${MON[d.getMonth()]} ${d.getDate()}`,
        opts: [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = D.dayDate(s, off - i); return [i, off - i === 0 ? `Today · ${MON[x.getMonth()]} ${x.getDate()}` : `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getDay()]} · ${MON[x.getMonth()]} ${x.getDate()}`]; }) };
    }
    if (range === 'Week') {
      const dow = (t0.getDay() + 6) % 7; const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const bars = names.map((n, i) => { const o = i - dow - back * 7; const l = dayList(s, o).filter((a) => a.st !== 'cancelled').length + (o === 0 ? s.queue.filter((q) => q.kind === 'walkin').length : 0); return { v: l, label: n }; });
      const total = bars.reduce((x, b) => x + b.v, 0); const mon = D.dayDate(s, -dow - back * 7);
      return { bars, total, conf: Math.round(total * 0.86), title: 'Appointments per day', unit: 'day', peakWord: 'Busiest day', label: back ? `Week of ${MON[mon.getMonth()]} ${mon.getDate()}` : 'This week',
        opts: [0, 1, 2, 3].map((i) => { const m = D.dayDate(s, -dow - i * 7); return [i, i === 0 ? 'This week' : i === 1 ? 'Last week' : `Week of ${MON[m.getMonth()]} ${m.getDate()}`]; }) };
    }
    const mDate = new Date(t0.getFullYear(), t0.getMonth() - back, 1); const days = new Date(mDate.getFullYear(), mDate.getMonth() + 1, 0).getDate();
    const bars = Array.from({ length: Math.ceil(days / 7) }, (_, i) => { const startDay = i * 7 + 1; const isNow = !back && t0.getDate() >= startDay && t0.getDate() < startDay + 7; const future = !back && startDay > t0.getDate();
      return { v: future ? Math.round(30 + seeded(`mf${i}`) * 20) : isNow ? Math.round(60 + seeded('mn') * 30) : Math.round(120 + seeded(`m${back}${i}`) * 50), label: `${MON[mDate.getMonth()]} ${startDay}–${Math.min(days, startDay + 6)}` }; });
    const total = bars.reduce((x, b) => x + b.v, 0);
    return { bars, total, conf: Math.round(total * 0.86), title: 'Appointments per week', unit: 'wk', peakWord: 'Busiest week', label: `${MON[mDate.getMonth()]} ${mDate.getFullYear()}`,
      opts: [0, 1, 2, 3, 4, 5].map((i) => { const m = new Date(t0.getFullYear(), t0.getMonth() - i, 1); return [i, `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m.getMonth()]} ${m.getFullYear()}`]; }) };
  }
  function KpiChart({ off = 0 }) {
    const { s } = useStore(); const [range, setRange] = useState('Day'); const [back, setBack] = useState(0); const [info, setInfo] = useState(false);
    useEffect(() => setBack(0), [off]);
    const c = chartData(s, range, back, off); const mx = Math.max(1, ...c.bars.map((b) => b.v)); const avg = c.bars.reduce((x, b) => x + b.v, 0) / Math.max(1, c.bars.filter((b) => b.v).length);
    const peak = c.bars.findIndex((b) => b.v === mx && b.v > 0);
    const hgt = (v) => (v ? 14 + (v / mx) * 86 : 6);
    const pick = (r) => { setRange(r); setBack(0); };
    return html`<section className="k2 k2-chart" data-tour="kpis">
      <div className="row k2c-top"><div className="k2-seg" role="tablist" aria-label="Period">${['Day', 'Week', 'Month'].map((r) => html`<button type="button" role="tab" key=${r} aria-selected=${range === r} className=${cx(range === r && 'on')} onClick=${() => pick(r)}>${r}</button>`)}</div><span className="k2c-cap"><button type="button" className="k2-info" aria-label="What this chart shows" onMouseEnter=${() => setInfo(true)} onMouseLeave=${() => setInfo(false)} onFocus=${() => setInfo(true)} onBlur=${() => setInfo(false)}><${Icon} name="info" size=${14} /></button>
          ${info && html`<span className="k2-infobox"><b>${c.title}.</b> Each bar is the number of appointments ${range === 'Day' ? 'in that hour' : range === 'Week' ? 'on that day' : 'in that week'}, walk-ins included. <b>Green</b> is the ${c.peakWord.toLowerCase()}. The dashed line is the average. Hover a bar for its number.</span>`}</span><span className="grow"></span>
        <label className="k2-date"><span>${c.label}</span><${Icon} name="chevrondown" size=${15} /><select value=${back} onChange=${(e) => setBack(+e.target.value)} aria-label="Pick a period">${c.opts.map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</select></label></div>
      <div className="k2c-plot"><div className="k2-bars" key=${range + back + off}>
        <span className="k2-avg" style=${{ bottom: hgt(avg) + '%' }}><em>Avg ${Math.round(avg)} appts / ${c.unit}</em></span>
        ${c.bars.map((b, i) => html`<i key=${i} className=${cx(i === peak && 'on', i < 2 && 'pk-l', i > c.bars.length - 3 && 'pk-r')} style=${{ height: hgt(b.v) + '%', animationDelay: i * 30 + 'ms' }}>${i === peak ? html`<span className="k2-peak">${c.peakWord} · ${b.label} · ${b.v}</span>` : html`<span className="k2-tip">${b.label} · ${b.v} appt${b.v === 1 ? '' : 's'}</span>`}</i>`)}</div></div>
      <div className="k2-stats"><div><b>${c.total}</b><small>Appointments</small></div><div><b>${c.conf}</b><small>Confirmed</small></div><div><b>${Math.max(0, c.total - c.conf)}</b><small>Unconfirmed</small></div></div></section>`;
  }
  function FlowAsk() {
    const sh = useShell(); const { toast } = useStore(); const [q, setQ] = useState(''); const tools = D.useChatTools(setQ, (t) => toast(t));
    const go = (e) => { e.preventDefault(); if (!q.trim() && !tools.files.length) return sh.open('ai'); tools.stop(); sh.open('ai', { q: q.trim(), files: tools.files }); setQ(''); tools.clear(); };
    return html`<div className="fa-askw">${tools.tray}<form className="fa-ask" onSubmit=${go}><span className="fa-orb sm"></span><input value=${q} onInput=${(e) => setQ(e.target.value)} placeholder=${tools.rec ? 'Listening…' : 'Ask Flow anything…'} aria-label="Ask Flow AI" />${tools.clip}${tools.mic}<button type="submit" className="fa-send" aria-label="Send"><${Icon} name="send" size=${17} /></button></form></div>`;
  }
  /* small month calendar for the dashboard date */
  function MiniCal({ s, off, onPick, onClose }) {
    const t0 = D.dayDate(s, 0); const cur = D.dayDate(s, off); const [m, setM] = useState(new Date(cur.getFullYear(), cur.getMonth(), 1));
    const ref = useRef(); useEffect(() => { const f = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.ov2-date')) onClose(); }; const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('mousedown', f); document.addEventListener('keydown', k); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k); }; }, []);
    const lead = (m.getDay() + 6) % 7; const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const diff = (d) => Math.round((new Date(m.getFullYear(), m.getMonth(), d) - t0) / 864e5);
    return html`<div className="mcal" ref=${ref} role="dialog" aria-label="Pick a date"><div className="row mcal-h"><button type="button" aria-label="Previous month" onClick=${() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))}><${Icon} name="chevronleft" size=${16} /></button><b className="grow">${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m.getMonth()]} ${m.getFullYear()}</b><button type="button" aria-label="Next month" onClick=${() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))}><${Icon} name="chevronright" size=${16} /></button></div>
      <div className="mcal-g">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x, i) => html`<small key=${'w' + i}>${x}</small>`)}${Array.from({ length: lead }, (_, i) => html`<span key=${'e' + i}></span>`)}
        ${Array.from({ length: days }, (_, i) => { const o = diff(i + 1); const ok = o >= -90 && o <= 60; return html`<button type="button" key=${i} disabled=${!ok} className=${cx(o === off && 'on', o === 0 && 'today', o < 0 && 'past')} onClick=${() => { onPick(o); onClose(); }}>${i + 1}</button>`; })}</div>
      <div className="row mcal-f"><button type="button" onClick=${() => { onPick(0); onClose(); }}>Today</button><button type="button" onClick=${() => { onPick(-1); onClose(); }}>Yesterday</button><button type="button" onClick=${() => { onPick(1); onClose(); }}>Tomorrow</button></div></div>`;
  }
  /* one-time tip: drag a patient into the chair, then undo. A tiny practice board you can really drag. */
  function DragTip({ onClose }) {
    const [state, setState] = useState('idle'); const [left, setLeft] = useState(5); const [over, setOver] = useState(false);
    useEffect(() => { if (state !== 'in') return; setLeft(5); const t = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(t); setState('kept'); return 0; } return x - 1; }), 1000); return () => clearInterval(t); }, [state]);
    const drop = (e) => { e.preventDefault(); setOver(false); setState('in'); };
    const chip = html`<div className="dtp-chip" draggable="true" onDragStart=${(e) => { e.dataTransfer.setData('text/plain', 'demo'); e.dataTransfer.effectAllowed = 'move'; }} onClick=${() => setState('in')}><${Icon} name="grip" size=${14} /><span className="dtp-tok">99</span><b>Anu Thomas</b></div>`;
    return html`<aside className="dtip" role="dialog" aria-label="Tip: drag to call in"><button type="button" className="dtip-x" aria-label="Close tip" onClick=${onClose}><${Icon} name="x" size=${16} /></button>
      <div className="row gap-sm"><span className="dtip-ic"><${Icon} name="hand" size=${18} /></span><b>Tip: drag to call in</b></div>
      <p>Drag a patient from <b>Up next</b> into <b>Now in treatment</b>. Changed your mind? Press <b>Undo</b> within 5 seconds.</p>
      <div className="dtp"><div className=${cx('dtp-col dtp-now', over && 'over', state !== 'idle' && 'filled')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${drop}><small>Now in treatment</small>${state !== 'idle' ? chip : html`<em>Drop here</em>`}</div>
        <div className="dtp-col"><small>Up next</small>${state === 'idle' ? html`${chip}<span className="dtp-hand"><${Icon} name="hand" size=${20} /></span>` : html`<em>Empty</em>`}</div></div>
      <div className="row gap-sm dtip-f">${state === 'in' ? html`<span className="grow dtip-ok"><${Icon} name="checkcircle" size=${15} />Called in</span><button type="button" className="dtip-undo" onClick=${() => setState('idle')}><${Icon} name="undo" size=${14} />Undo · ${left}s</button>`
        : state === 'kept' ? html`<span className="grow dtip-ok"><${Icon} name="checkcircle" size=${15} />That’s it. Try it on a real row.</span><button type="button" className="dtip-got" onClick=${onClose}>Got it</button>`
        : html`<span className="grow muted small">Try it: drag Anu across</span><button type="button" className="dtip-got" onClick=${onClose}>Got it</button>`}</div></aside>`;
  }
  const TIPKEY = 'dentflow-dragtip-v1';
  function Overview() {
    const { s, commit, toast, undo, redo, canUndo, canRedo } = useStore(); const sh = useShell(); const run = F.useRunAction();
    const [off, setOff] = useState(0); const [cal, setCal] = useState(false); const [hideDelay, setHideDelay] = useState([]); const [drag, setDrag] = useState(null); const [over, setOver] = useState(null);
    const [tip, setTip] = useState(false);
    useEffect(() => { let seen = false; try { seen = localStorage.getItem(TIPKEY) === '1'; } catch (e) {} if (seen || sh.mobile) return; const t = setTimeout(() => setTip(true), 9000); return () => clearTimeout(t); }, []);
    const closeTip = () => { setTip(false); try { localStorage.setItem(TIPKEY, '1'); } catch (e) {} };
    const [faRef, faH] = useBoxHeight(); const faN = faH ? Math.max(1, Math.min(4, Math.floor((faH + 7) / 57))) : 3;
    const waiting = s.queue.filter((q) => q.status === 'waiting'); const inChair = s.queue.filter((q) => q.status === 'in');
    /* average time patients waiting now have waited so far */
    const avgWait = waiting.length ? Math.round(waiting.reduce((a, q) => a + Math.max(0, s.now - q.arrivedAt), 0) / waiting.length) : 0;
    const busyN = s.doctors.filter((d) => D.busyWith(s, d.id) && !D.inChair(s, d.id)).length;
    const chairs = s.settings.chairs || 6; const used = Math.min(chairs, inChair.length + busyN);
    const unconf = s.appts.filter((a) => a.day <= 1 && a.day >= 0 && a.status === 'unconfirmed' && !s.sentReminders.includes(a.id));
    const sug = L.suggestions(s);
    const late = D.lateDocs(s); const lateOf = (id) => late.find((x) => x.doctor.id === id);
    const big = L.bigDelays(s).filter((x) => !hideDelay.includes(x.doctor.id) && !s.notified.some((n) => n.doctorId === x.doctor.id && s.now - n.time < 30));
    const onDuty = s.doctors.filter((d) => { const h = hoursFor(s, d.id, 0); return h && s.now >= h[0] && s.now < h[1]; });
    const later = s.doctors.filter((d) => { const h = hoursFor(s, d.id, 0); return h && s.now < h[0]; });
    const anyLate = L.bigDelays(s)[0]; const soft = D.delays(s)[0];
    const lateNote = anyLate ? `${anyLate.doctor.short} running ${D.fmtDur(anyLate.mins)} late` : soft ? `${soft.doctor.short} running ${soft.over} min over` : '';
    const apptTime = (q) => { const a = q.apptId ? s.appts.find((x) => x.id === q.apptId) : s.appts.find((x) => x.day === 0 && x.patientId === q.patientId && x.doctorId === q.doctorId); return a ? a.time : q.arrivedAt; };
    const tok = (t) => (t || '').replace('T-', '');
    const est = D.estimates(s);
    const callIn = (d, q) => {
      const c = D.inChair(s, d.id); const moved = q.doctorId !== d.id; const nm = pat(s, q.patientId).name;
      commit((n) => { if (moved) ops.moveTo(n, q.token, d.id); ops.callIn(n, q.token); }, `${nm} is now with ${d.short}${c ? ` · ${pat(s, c.patientId).name.split(' ')[0]} moved to billing` : ''}${moved ? ' (moved from ' + doc(s, q.doctorId).short + ')' : ''}`, { ms: 5000 });
    };
    const dragProps = (q) => ({ draggable: true, onDragStart: (e) => { e.dataTransfer.setData('text/plain', q.token); e.dataTransfer.effectAllowed = 'move'; setDrag(q.token); }, onDragEnd: () => { setDrag(null); setOver(null); } });
    const dropProps = (d) => ({ onDragOver: (e) => { if (!drag) return; e.preventDefault(); setOver(d.id); }, onDragLeave: () => setOver((x) => (x === d.id ? null : x)),
      onDrop: (e) => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain') || drag; setOver(null); setDrag(null); const q = s.queue.find((x) => x.token === t && x.status === 'waiting'); if (q) callIn(d, q); } });
    const wa = (pid, msg, log) => sh.confirm({ kind: 'whatsapp', to: [{ patientId: pid }], msg, onDone: () => commit(() => {}, log) });
    const nowCell = (d) => {
      const lt = lateOf(d.id); const q = D.inChair(s, d.id); const b = D.busyWith(s, d.id); const dp = dropProps(d); const hot = over === d.id;
      const wrap = (cls, inner) => html`<div className=${cx('lv-now', cls, hot && 'lv-drop', drag && 'lv-can')} ...${dp}>${inner}${drag && html`<span className="lv-droptag"><${Icon} name="walk" size=${14} />Drop to call in</span>`}</div>`;
      if (lt) return wrap('lv-late', html`<div className="row"><span className="lv-st grow"><i></i>Not in yet</span><button type="button" className="lv-mini" onClick=${() => commit((n) => ops.arrived(n, d.id), `${d.short} has arrived`)}><${Icon} name="check" size=${13} />Mark arrived</button></div><div className="row gap-sm"><span className="lv-ico"><${Icon} name="clock" size=${19} /></span><div className="left"><b>Late ${D.fmtDur(lt.late)}</b><small>Shift started ${fmt(lt.from)}</small></div></div>`);
      if (q) { const o = D.overBy(s, q); const ov = o >= s.settings.softDelay;
        return wrap(ov && 'lv-late', html`<span className="lv-st"><i></i>${ov ? `Running ${D.fmtDur(o)} over` : 'In treatment'}<em>· since ${fmt(q.startedAt)}</em></span>
        <div className="row gap-sm"><${Avatar} name=${pat(s, q.patientId).name} size=${36} /><div className="grow left"><b>${pat(s, q.patientId).name}</b><small>Token ${tok(q.token)} · ${q.treatment}</small></div><button type="button" className="lv-btn lv-btn-g" onClick=${() => commit((n) => ops.markDone(n, q.token), `${pat(s, q.patientId).name}'s treatment done · moved to billing`)}><${Icon} name="check" size=${15} />Done</button></div>`); }
      if (b) return wrap('', html`<span className="lv-st"><i></i>Busy</span><div className="row gap-sm"><span className="lv-ico"><${Icon} name="stethoscope" size=${19} /></span><div className="left"><b>${b.what}</b><small>Free at ${fmt(b.until)}</small></div></div>`);
      return wrap('lv-free', html`<span className="lv-st"><i></i>Free now</span><div className="row gap-sm"><span className="lv-ico"><${Icon} name="stethoscope" size=${19} /></span><div className="left"><b>Ready for next</b><small>${D.waitingFor(s, d.id).length ? 'Call in or drag a patient here' : 'Nobody waiting'}</small></div></div>`);
    };
    /* new time for the i-th waiting patient of a late doctor: never earlier than the doctor can start, one treatment apart */
    const newT = (d, i, lateM) => { const w = D.waitingFor(s, d.id); const start = s.now + Math.max(5, Math.round(lateM / 3)); let t = Math.max(est[w[0] && w[0].token] || start, start); for (let k = 1; k <= i; k++) t = Math.max(est[w[k] && w[k].token] || 0, t + D.avgFor(s, w[k - 1].treatment)); return Math.ceil(t / 5) * 5; };
    const patCell = (d, q, i) => {
      const lt = lateOf(d.id) || (L.bigDelays(s).find((x) => x.doctor.id === d.id)); const lateM = lt ? (lt.late || lt.mins) : 0;
      if (!q) { const ap = s.appts.filter((a) => a.day === 0 && a.doctorId === d.id && a.time >= s.now && ['unconfirmed', 'confirmed'].includes(a.status) && !s.queue.some((x) => x.patientId === a.patientId && x.status !== 'done')).sort((x, y) => x.time - y.time)[i - D.waitingFor(s, d.id).length];
        if (!ap) return html`<div className="lv-next lv-empty"><small>${i === 0 ? 'No one waiting' : 'Nothing booked'}</small></div>`;
        return html`<div className="lv-next lv-appt"><div className="row"><span className="lv-h">Booked <em>· ${fmt(ap.time)}</em></span><span className="grow"></span><span className=${cx('lv-chip', ap.status === 'unconfirmed' ? 'c-n' : 'c-g')}>${ap.status === 'unconfirmed' ? 'Unconfirmed' : 'Confirmed'}</span></div>
          <div className="row gap-sm"><${Avatar} name=${pat(s, ap.patientId).name} size=${34} /><div className="grow left"><b>${pat(s, ap.patientId).name}</b><small>${ap.treatment}</small></div>${ap.status === 'unconfirmed' ? html`<button type="button" className="lv-btn lv-wa" onClick=${() => wa(ap.patientId, `Hi {name}, can you confirm your visit today at ${fmt(ap.time)} with ${d.short}? Reply YES.`, `Confirmation request sent to ${pat(s, ap.patientId).name}`)}><${Icon} name="whatsapp" size=${16} />WhatsApp</button>` : html`<button type="button" className="lv-btn" onClick=${() => sh.open('checkin', { apptId: ap.id })}><${Icon} name="check" size=${15} />Check in</button>`}</div></div>`; }
      const first = i === 0;
      return html`<div className=${cx('lv-next', first && 'lv-first', lt && 'lv-delay', drag === q.token && 'lv-dragging')} ...${dragProps(q)} title="Drag into Now in treatment to call in">
        <div className="row"><span className="lv-h"><${Icon} name="grip" size=${13} />Token ${tok(q.token)} <em>· ${fmt(apptTime(q))}</em></span><span className="grow"></span>${lt ? html`<span className="lv-chip c-a" title="New estimated time">New ~${fmt(newT(d, i, lateM))}</span>` : !first && est[q.token] ? html`<span className="lv-chip c-w" title="Estimated time">~${fmt(est[q.token])}</span>` : null}</div>
        <div className="row gap-sm"><${Avatar} name=${pat(s, q.patientId).name} size=${34} /><div className="grow left"><b>${pat(s, q.patientId).name}</b><small>${q.treatment}${q.urgency === 'pain' ? ' · in pain' : ''}</small></div>
          ${lt && first ? html`<button type="button" className="lv-btn lv-wa" onClick=${() => wa(q.patientId, `Hi {name}, ${d.short} is running about ${D.fmtDur(lateM)} late. Your new time is about ${fmt(newT(d, i, lateM))}. Sorry for the wait.`, `Delay message sent to ${pat(s, q.patientId).name} on WhatsApp`)}><${Icon} name="whatsapp" size=${16} />WhatsApp</button>`
            : lt ? null : first ? html`<button type="button" className="lv-btn lv-btn-g" onClick=${() => callIn(d, q)}><${Icon} name="walk" size=${15} />Call in</button>` : null}</div></div>`;
    };
    const rowsDocs = onDuty;
    /* ---------- another day: what happened, or what's booked ---------- */
    if (off !== 0) {
      const list = dayList(s, off); const past = off < 0; const dd = D.dayDate(s, off);
      const seen = list.filter((a) => a.st === 'done').length; const noshow = list.filter((a) => a.st === 'noshow' || a.st === 'cancelled').length; const coll = list.filter((a) => a.st === 'done').reduce((x, a) => x + (a.amount || 0), 0);
      const docsOn = s.doctors.filter((d) => list.some((a) => a.doctorId === d.id));
      const ST = { done: ['c-g', 'Seen'], noshow: ['c-r', 'No-show'], cancelled: ['c-n', 'Cancelled'], confirmed: ['c-g', 'Confirmed'], unconfirmed: ['c-n', 'Unconfirmed'], checked: ['c-g', 'Checked in'] };
      return html`<div className="page ov2">
        ${head(dd)}
        <div className="ov2-kpis"><${KpiChart} off=${off} />
          <section className="k2"><div className="row gap-sm"><span className="k2-ico"><${Icon} name=${past ? 'checkcircle' : 'calendar'} size=${20} /></span><h3>${past ? 'Patients seen' : 'Booked'}</h3></div><div className="k2-n"><b>${pad2(past ? seen : list.filter((a) => a.st !== 'cancelled').length)}</b><span>${past ? 'visits' : 'appointments'}</span></div><small className="muted">${docsOn.length} doctor${docsOn.length === 1 ? '' : 's'} working</small></section>
          <section className="k2"><div className="row gap-sm"><span className="k2-ico"><${Icon} name=${past ? 'rupee' : 'checklist'} size=${20} /></span><h3>${past ? 'Collected' : 'Confirmed'}</h3></div><div className="k2-n"><b>${past ? money(coll) : pad2(list.filter((a) => a.st === 'confirmed').length)}</b></div><small className="muted">${past ? 'Consultations and treatments' : 'Replied YES on WhatsApp'}</small></section>
          <section className="k2"><div className="row gap-sm"><span className="k2-ico"><${Icon} name=${past ? 'alert' : 'whatsapp'} size=${20} /></span><h3>${past ? 'No-shows & cancelled' : 'Unconfirmed'}</h3></div><div className="k2-n"><b>${pad2(past ? noshow : list.filter((a) => a.st === 'unconfirmed').length)}</b></div>
            ${!past && list.some((a) => a.st === 'unconfirmed') ? html`<button type="button" className="k2-btn" onClick=${() => sh.confirm({ kind: 'send', what: 'A WhatsApp reminder asking them to reply YES', to: list.filter((a) => a.st === 'unconfirmed').map((a) => ({ patientId: a.patientId, sub: `${fmt(a.time)} · ${doc(s, a.doctorId).short}` })), msg: 'Hi {name}, please reply YES to confirm your visit on ' + dayLabel(s, off, true) + ' with {doctor}.', onDone: (sel) => commit((n) => ops.remind(n, list.filter((a) => a.st === 'unconfirmed' && sel.some((x) => x.patientId === a.patientId)).map((a) => a.id)), `Reminders sent to ${sel.length} patients`) })}><${Icon} name="whatsapp" size=${15} />Send reminders</button>` : html`<small className="muted">${past ? 'Flow AI offers these slots to the waiting list' : 'Everyone has confirmed'}</small>`}</section></div>
        <div className="ov2-main"><section className="card lv"><header className="row lv-head"><h3>${past ? 'Visits' : 'Appointments'} · ${dayLabel(s, off, true)}</h3><span className="grow"></span><button type="button" className="lv-all" onClick=${() => sh.go('appointments')}>Open calendar<span><${Icon} name="arrowright" size=${16} /></span></button></header>
          <div className="lv-grid lv-cols lv-day"><span>Doctor</span><span>Morning</span><span>Afternoon</span><span>Evening</span></div>
          <div className="lv-body">${docsOn.map((d) => { const mine = list.filter((a) => a.doctorId === d.id); const part = (a0, a1) => mine.filter((a) => a.time >= a0 && a.time < a1);
            const cell = (arr) => html`<div className="lv-next dv-cell">${arr.slice(0, 3).map((a) => html`<div key=${a.id} className="row gap-sm dv-r"><span className="dv-t">${fmt(a.time)}</span><b className="grow">${pat(s, a.patientId).name}</b><span className=${cx('lv-chip', (ST[a.st] || [])[0])}>${(ST[a.st] || [, a.st])[1]}</span></div>`)}${arr.length > 3 && html`<small className="muted">+${arr.length - 3} more</small>`}${!arr.length && html`<small className="muted">—</small>`}</div>`;
            return html`<div key=${d.id} className="lv-grid lv-row lv-day"><div className="lv-doc"><${Avatar} name=${d.name} size=${46} /><span className="left"><b>${d.short}</b><small>${mine.length} visit${mine.length === 1 ? '' : 's'}</small></span></div>${cell(part(0, 780))}${cell(part(780, 1020))}${cell(part(1020, 1440))}</div>`; })}
            ${!docsOn.length && html`<div className="lv-empty-all">The clinic is closed on this day.</div>`}</div></section>
          <div className="ov2-side">${flowCard()}</div></div></div>`;
    }
    function head(dd) {
      return html`<div className="ov2-head"><div className="grow"><h1>Overview</h1><p>${off === 0 ? 'A snapshot of what’s happening at the front desk today.' : off < 0 ? 'Looking back at a past day. Live tools are on Today.' : 'What’s booked for this day.'}</p></div>
        <div className="ov2-hist"><button type="button" className="ov2-ur" disabled=${!canUndo} onClick=${undo} title="Undo last action" aria-label="Undo"><${Icon} name="undo" size=${18} /></button><button type="button" className="ov2-ur" disabled=${!canRedo} onClick=${redo} title="Redo" aria-label="Redo"><${Icon} name="redo" size=${18} /></button></div>
        ${off !== 0 && html`<button type="button" className="ov2-today" onClick=${() => setOff(0)}><${Icon} name="chevronleft" size=${16} />Back to today</button>`}
        <div className="ov2-datew"><button type="button" className=${cx('ov2-date', cal && 'on')} onClick=${() => setCal(!cal)} aria-haspopup="dialog" aria-expanded=${cal}><${Icon} name="calendar" size=${19} />${off === 0 ? 'Today' : off === -1 ? 'Yesterday' : off === 1 ? 'Tomorrow' : ''}${Math.abs(off) <= 1 ? ' · ' : ''}${dayLabel(s, off, true)}<${Icon} name="chevrondown" size=${17} /></button>
          ${cal && html`<${MiniCal} s=${s} off=${off} onPick=${setOff} onClose=${() => setCal(false)} />`}</div></div>`;
    }
    function flowCard() {
      return html`<section className="fa" data-tour="flow"><header className="row gap-sm"><span className="fa-orb"></span><div className="grow left"><b>Flow AI</b><small>${sug.length ? `${sug.length} suggestion${sug.length > 1 ? 's' : ''} need your OK` : 'All caught up'}</small></div><button type="button" className="fa-exp" aria-label="Expand Flow AI" title="Expand" onClick=${() => sh.open('ai')}><${Icon} name="expand" size=${17} /></button></header>
        <div className="fa-list" ref=${faRef}>${sug.slice(0, faN).map((x) => html`<div key=${x.id} className="fa-row"><span className="fa-ic"><${Icon} name=${x.icon || 'sparkles'} size=${19} /></span><div className="grow left"><b>${x.title}</b><small>${x.sub || x.body.replace(/<[^>]+>/g, '')}</small></div><button type="button" className="fa-act" onClick=${() => run(x.delay ? { delay: x.delay } : x)}>${(x.action || 'Open').split(' ')[0]}</button></div>`)}${!sug.length && html`<div className="fa-row"><small>Nothing needs you right now.</small></div>`}</div>
        <${FlowAsk} /></section>`;
    }
    const dl0 = big[0];
    return html`<div className="page ov2">
      ${head()}
      <div className="ov2-kpis">
        <${KpiChart} />
        <section className="k2 k2-wait"><div className="row"><h3 className="grow">Waiting patients</h3><span className="k2-pill k2-pill-w" title="Average time the patients in the queue have waited so far"><${Icon} name="clock" size=${14} />Avg wait ${D.fmtDur(avgWait)}</span></div>
          <div className="k2-n"><b>${pad2(waiting.length)}</b><span>in queue now</span></div>
          <div className="row"><span className="k2-avs">${waiting.slice(0, 3).map((q) => html`<${Avatar} key=${q.token} name=${pat(s, q.patientId).name} size=${32} />`)}${waiting.length > 3 ? html`<i>+${waiting.length - 3}</i>` : null}</span><span className="grow"></span><button type="button" className="k2-btn k2-btn-w" onClick=${() => sh.go('queue')}>Manage queue<${Icon} name="arrowright" size=${15} /></button></div></section>
        <section className="k2"><div className="row gap-sm"><span className="k2-ico"><${Icon} name="chair" size=${20} /></span><h3>Patients in chair</h3></div>
          <div className="k2-n"><b>${pad2(used)}</b><span>/ ${chairs} chairs</span></div>
          <div className="row"><span className="k2-dots">${Array.from({ length: chairs }, (_, i) => html`<i key=${i} className=${cx(i < used && 'on')}></i>`)}</span><span className="grow"></span><button type="button" className="k2-btn" onClick=${() => sh.go('queue')}>View all<${Icon} name="arrowright" size=${15} /></button></div></section>
        <section className="k2"><div className="row"><h3 className="grow">Unconfirmed visits</h3><span className="k2-pill k2-up"><i></i>Up 2%</span></div>
          <div className="k2-n"><b>${pad2(unconf.length)}</b><span>today & tomorrow</span></div>
          <div className="row"><span className="k2-spark">${[40, 55, 45, 70, 50, 100, 60, 42, 58].map((h, i) => html`<i key=${i} className=${cx(i === 5 && 'on')} style=${{ height: h + '%' }}></i>`)}</span><span className="grow"></span><button type="button" className="k2-btn" disabled=${!unconf.length} onClick=${() => sh.confirm({ kind: 'send', what: 'A WhatsApp reminder asking them to reply YES', to: unconf.map((a) => ({ patientId: a.patientId, sub: `${dayLabel(s, a.day)} ${fmt(a.time)} · ${doc(s, a.doctorId).short}` })), msg: 'Hi {name}, please reply YES to confirm your visit at {time} with {doctor}. – ' + s.clinic.name, onDone: (sel) => commit((n) => ops.remind(n, unconf.filter((a) => sel.some((x) => x.patientId === a.patientId)).map((a) => a.id)), `Reminders sent to ${sel.length} patients`) })}><${Icon} name="whatsapp" size=${15} />Send reminders</button></div></section>
      </div>
      <div className="ov2-main">
        <section className="card lv" data-tour="live"><header className="row lv-head"><h3>Live appointments</h3><span className="lv-live"><i></i>Live</span><span className="grow"></span><button type="button" className="lv-all" onClick=${() => sh.go('appointments')}>View all<span><${Icon} name="arrowright" size=${16} /></span></button></header>
          ${dl0 && html`<div className="lv-alert" role="alert"><span className="lv-alert-ic"><${Icon} name="clock" size=${17} /></span><div className="grow left"><b>${dl0.doctor.short} is running ${D.fmtDur(dl0.mins)} late</b><small>${dl0.reason === 'not arrived' ? 'Not in yet' : 'Running over'} · ${dl0.people.length} patient${dl0.people.length === 1 ? '' : 's'} still to see ${dl0.doctor.short.replace('Dr ', '')}. Let them know their new times?</small></div>
            <button type="button" className="lv-alert-btn" onClick=${() => sh.confirm({ kind: 'inform', doctorId: dl0.doctor.id })}><${Icon} name="whatsapp" size=${16} />Inform ${dl0.people.length} patient${dl0.people.length === 1 ? '' : 's'}</button><button type="button" className="lv-alert-x" aria-label="Dismiss" title="Dismiss" onClick=${() => setHideDelay([...hideDelay, dl0.doctor.id])}><${Icon} name="x" size=${16} /></button></div>`}
          <div className="lv-grid lv-cols"><span>Doctor</span><span>Now in treatment</span><span>Up next</span><span>After that</span></div>
          <div className="lv-body">
          ${rowsDocs.map((d) => { const w = D.waitingFor(s, d.id); return html`<div key=${d.id} className="lv-grid lv-row"><button type="button" className="lv-doc" onClick=${() => sh.go('doctors')}><${Avatar} name=${d.name} size=${44} /><span className="left"><b>${d.short}</b><small>${d.role.split(' · ')[0]}</small></span></button>${nowCell(d)}${patCell(d, w[0], 0)}${patCell(d, w[1], 1)}</div>`; })}
          ${!rowsDocs.length && html`<div className="lv-empty-all">No doctors on duty right now.</div>`}</div>
          ${tip && !sh.tourOn && html`<${DragTip} onClose=${closeTip} />`}
        </section>
        <div className="ov2-side">
          <section className="card dt" data-tour="doctors"><header className="row"><h3 className="grow">Doctors today</h3><button type="button" className="lv-all lv-all-sm" onClick=${() => sh.go('doctors')}>Schedule<span><${Icon} name="arrowright" size=${15} /></span></button></header>
            <div className="row gap-sm dt-now"><span className="k2-avs">${onDuty.slice(0, 4).map((d) => html`<${Avatar} key=${d.id} name=${d.name} size=${32} />`)}</span><div className="left"><b>${onDuty.length} on duty now</b>${lateNote ? html`<small className="err">${lateNote}</small>` : html`<small>All on time</small>`}</div></div>
            ${later.length > 0 && html`<p className="dt-sec">Later today</p>${later.map((d) => html`<div key=${d.id} className="row gap-sm dt-row"><${Avatar} name=${d.name} size=${28} /><span className="grow">${d.name}</span><span className="dt-from">from ${fmt(hoursFor(s, d.id, 0)[0])}</span></div>`)}`}</section>
          ${flowCard()}
        </div>
      </div></div>`;
  }
  const URGW = { pain: 3, urgent: 3, priority: 2, routine: 0 };

  /* ================= Live queue ================= */
  function QueueCard({ q }) {
    const { s, commit } = useStore(); const sh = useShell(); const p = pat(s, q.patientId); const est = D.estimates(s)[q.token]; const [menu, setMenu] = useState(false);
    const busy = D.inChair(s, q.doctorId); const over = D.overBy(s, q); const avg = D.avgFor(s, q.treatment);
    return html`<article className=${cx('qcard', q.urgency !== 'routine' && q.status === 'waiting' && 'qcard-urgent', q.status === 'in' && over >= s.settings.softDelay && 'qcard-late')}>
      <div className="row gap-sm"><${Token}>${q.token}<//><div className="grow left"><b>${p.name}</b><small>${q.treatment}</small></div><${IconBtn} icon="more" title="More actions" onClick=${() => setMenu(!menu)} /></div>
      ${menu && html`<div className="menu">${q.status === 'waiting' && s.doctors.filter((d) => d.id !== q.doctorId && hoursFor(s, d.id, 0)).map((d) => html`<button type="button" key=${d.id} onClick=${() => { setMenu(false); commit((n) => ops.moveTo(n, q.token, d.id), `${q.token} moved to ${d.short}`); }}>Move to ${d.short}</button>`)}
        ${q.status === 'waiting' && html`<button type="button" onClick=${() => { setMenu(false); commit((n) => ops.undoCheckIn(n, q.token), `Check-in undone for ${p.name} · fee refunded`); }}>Undo check-in (wrong patient)</button>`}
        <button type="button" onClick=${() => { setMenu(false); sh.go('patients', p.id); }}>Open profile</button></div>`}
      <div className="row gap-sm wrap"><span className="row gap-xs muted small"><${Icon} name="stethoscope" size=${14} />${doc(s, q.doctorId).short}</span>
        ${q.urgency !== 'routine' && html`<${Chip} tone="err">${q.urgency === 'emergency' ? 'Emergency' : 'Pain'}<//>`}<${Chip} tone=${q.kind === 'walkin' ? 'neutral' : 'info'}>${q.kind === 'walkin' ? 'Walk-in' : 'Appointment'}<//></div>
      ${q.status === 'in' && html`<${Progress} value=${(s.now - q.startedAt) / avg} tone=${over >= s.settings.softDelay ? 'err' : ''} />`}
      <div className="row gap-sm"><small className=${cx('grow', q.status === 'in' && over >= s.settings.softDelay ? 'err' : 'muted')}>
        ${q.status === 'waiting' ? `Waiting ${s.now - q.arrivedAt} min · in ~${fmt(est)}` : q.status === 'in' ? `${s.now - q.startedAt} of ${avg} min${over > 0 ? ` · +${over}` : ''}` : q.status === 'billing' ? `${money(D.balanceOf(q))} due · fee paid` : `Done ${fmt(q.doneAt)}`}</small>
        ${q.status === 'waiting' && html`<${Btn} size="sm" v="primary" disabled=${!!busy} title=${busy ? doc(s, q.doctorId).short + ' is with ' + pat(s, busy.patientId).name : ''} onClick=${() => commit((n) => ops.callIn(n, q.token), `${q.token} called in to ${doc(s, q.doctorId).short}`)}>Call in</${Btn}>`}
        ${q.status === 'in' && html`<${Btn} size="sm" onClick=${() => commit((n) => ops.markDone(n, q.token), `${p.name}'s treatment done · moved to billing`)}>Mark done</${Btn}>`}
        ${q.status === 'billing' && html`<${Btn} size="sm" v="primary" icon="rupee" onClick=${() => sh.open('collect', { token: q.token })}>Collect</${Btn}>`}
        ${q.status === 'done' && html`<${Btn} size="sm" v="soft" onClick=${() => sh.open('book', { patientId: q.patientId, doctorId: q.doctorId, source: 'Next visit' })}>Book next</${Btn}>`}</div></article>`;
  }
  function LiveQueue({ mobile }) {
    const { s } = useStore(); const sh = useShell(); const [docF, setDocF] = useState('all'); const [col, setCol] = useState('waiting');
    const f = (st) => { const list = st === 'waiting' ? D.waitingFor(s) : s.queue.filter((q) => q.status === st); return list.filter((q) => docF === 'all' || q.doctorId === docF).sort((a, b) => st === 'done' ? b.doneAt - a.doneAt : 0); };
    const cols = [['waiting', 'Waiting', 'warn'], ['in', 'In treatment', 'ok'], ['billing', 'Treatment done · billing', 'lime'], ['done', 'Completed', 'neutral']];
    return html`<div className="page">
      ${!mobile && html`<${PageHead} title="Live queue" sub="One clinic token for all doctors. Updates live on every device."><${Btn} icon="users" onClick=${() => { const d = D.delays(s)[0]; sh.open('manage', { doctorId: d ? d.doctor.id : 'amritha' }); }}>Manage queue</${Btn}><${Btn} v="primary" icon="walk" onClick=${() => sh.open('walkin')}>Add walk-in</${Btn}><//>`}
      <div className="row wrap gap-sm"><${Seg} items=${[{ value: 'all', label: 'All doctors' }, ...s.doctors.filter((d) => hoursFor(s, d.id, 0)).map((d) => ({ value: d.id, label: d.short }))]} value=${docF} onChange=${setDocF} size="sm" /><div className="grow"></div>${!mobile && html`<${Chip} tone="lime" dot>AI wait estimates on<//>`}</div>
      <${DelayBanner} />
      ${mobile ? html`<${Seg} items=${cols.map(([k, l]) => ({ value: k, label: `${l.split(' ·')[0].replace('Treatment done', 'Billing')} ${f(k).length}` }))} value=${col} onChange=${setCol} size="sm" className="seg-fill" />
        <div className="stack">${f(col).length ? f(col).map((q) => html`<${QueueCard} key=${q.token} q=${q} />`) : html`<${Empty} title="Nobody here" />`}</div>`
      : html`<div className="board">${cols.map(([k, l, t]) => html`<section key=${k} className="col"><header className="row gap-sm"><${Chip} tone=${t} dot>${l}<//><div className="grow"></div><b className="muted">${f(k).length}</b></header>
          ${f(k).length ? f(k).map((q) => html`<${QueueCard} key=${q.token} q=${q} />`) : html`<p className="muted small pad-sm">Nobody here</p>`}</section>`)}</div>`}</div>`;
  }

  /* ================= Appointments ================= */
  function Appointments({ mobile }) {
    const { s } = useStore(); const sh = useShell(); const [day, setDay] = useState(0); const [docF, setDocF] = useState('all'); const [view, setView] = useState('list'); const [q, setQ] = useState(''); const [stF, setStF] = useState('all');
    const START = 9 * 60, END = 20 * 60, PX = 1.5;
    const ai = L.suggestions(s).filter((x) => x.kind === 'fill');
    const days = Array.from({ length: 14 }, (_, i) => i);
    const strip = html`<div className="daystrip ds-sm">${days.map((i) => { const d = D.dayDate(s, i); const n = D.liveAppts(s, i).length; return html`<button type="button" key=${i} className=${cx('daychip', i === day && 'on', 'avail')} onClick=${() => setDay(i)}><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</small><b>${d.getDate()}</b><i>${n}</i></button>`; })}</div>`;
    if (mobile) {
      const list = s.appts.filter((a) => a.day === day && a.status !== 'moved' && (docF === 'all' || a.doctorId === docF)).sort((a, b) => a.time - b.time);
      const gaps = s.doctors.filter((d) => docF === 'all' || d.id === docF).map((d) => ({ d, t: freeSlots(s, d.id, day)[0] })).filter((x) => x.t != null).sort((a, b) => a.t - b.t).slice(0, 2);
      return html`<div className="page">${strip}<${Seg} size="sm" items=${[{ value: 'all', label: 'All' }, ...s.doctors.map((d) => ({ value: d.id, label: d.short.replace('Dr ', '') }))]} value=${docF} onChange=${setDocF} />
        ${gaps.map((g) => html`<button type="button" key=${g.d.id} className="gap-card" onClick=${() => sh.open('book', { doctorId: g.d.id, day, time: g.t })}><${Icon} name="sparkles" size=${18} /><div className="grow left"><b>Free at ${fmt(g.t)} · ${g.d.short}</b><small>Flow AI: fits a walk-in or a waiting-list patient</small></div><span className="pill-white">Fill</span></button>`)}
        ${list.length ? list.map((a) => html`<button type="button" key=${a.id} className="tl-row" onClick=${() => sh.open('appt', { apptId: a.id })}><span className="tl-time">${fmt(a.time)}</span><span className="tl-card"><span className="row gap-sm"><b className="grow left">${pat(s, a.patientId).name}</b><${StatusChip} status=${a.status} /></span><small>${a.treatment} · ${doc(s, a.doctorId).short}</small></span></button>`) : html`<${Empty} title="No appointments" icon="calendar" />`}</div>`;
    }
    const docs = s.doctors.filter((d) => docF === 'all' || d.id === docF);
    const all = s.appts.filter((a) => a.day === day && a.status !== 'moved' && (docF === 'all' || a.doctorId === docF)).sort((x, y) => x.time - y.time);
    const qq = q.trim().toLowerCase();
    const rows = all.filter((a) => (stF === 'all' || a.status === stF) && (!qq || [pat(s, a.patientId).name, pat(s, a.patientId).phone, a.treatment, doc(s, a.doctorId).short].join(' ').toLowerCase().includes(qq)));
    const cnt = (k) => all.filter((a) => a.status === k).length;
    return html`<div className="page page-scroll">
      <${PageHead} title="Appointments" sub=${`${D.liveAppts(s, day).length} booked · ${s.appts.filter((a) => a.day === day && a.status === 'unconfirmed').length} unconfirmed · ${dayLabel(s, day, true)}`}><${Btn} v="primary" icon="plus" onClick=${() => sh.open('book', { day })}>Book appointment</${Btn}><//>
      ${strip}
      ${day === 0 && ai.map((x) => html`<${F.Suggestion} key=${x.id} x=${x} />`)}
      <section className="card ap-card"><div className="row wrap gap-sm ap-tools">
          <label className="ap-search"><${Icon} name="search" size=${17} /><input value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Search patient, phone, treatment…" aria-label="Search appointments" />${q && html`<button type="button" aria-label="Clear search" onClick=${() => setQ('')}><${Icon} name="x" size=${15} /></button>`}</label>
          <select className="ap-sel" value=${docF} onChange=${(e) => setDocF(e.target.value)} aria-label="Doctor"><option value="all">All doctors</option>${s.doctors.map((d) => html`<option key=${d.id} value=${d.id}>${d.short}</option>`)}</select>
          <div className="grow"></div>
          <div className="k2-seg" role="tablist" aria-label="View">${[['list', 'List'], ['cal', 'Calendar']].map(([v, l]) => html`<button type="button" role="tab" key=${v} aria-selected=${view === v} className=${cx(view === v && 'on')} onClick=${() => setView(v)}>${l}</button>`)}</div></div>
        ${view === 'list' ? html`
        <div className="ap-chips">${[['all', 'All', all.length], ['confirmed', 'Confirmed', cnt('confirmed')], ['unconfirmed', 'Unconfirmed', cnt('unconfirmed')], ['checked', 'Checked in', cnt('checked')], ['done', 'Done', cnt('done')], ['cancelled', 'Cancelled', cnt('cancelled')]].filter(([k, , n]) => k === 'all' || n).map(([k, l, n]) => html`<button type="button" key=${k} className=${cx('ap-chip', stF === k && 'on')} onClick=${() => setStF(k)}>${l}<i>${n}</i></button>`)}</div>
        <div className="ap-table" role="table"><div className="ap-tr ap-th" role="row"><span>Time</span><span>Patient</span><span>Treatment</span><span>Doctor</span><span>Status</span><span></span></div>
          ${rows.map((a) => { const p = pat(s, a.patientId); return html`<button type="button" key=${a.id} className=${cx('ap-tr', day === 0 && a.time + a.duration < s.now && 'past')} role="row" onClick=${() => sh.open('appt', { apptId: a.id })}><span className="ap-time"><b>${fmt(a.time)}</b><small>${a.duration} min</small></span><span className="row gap-sm"><${Avatar} name=${p.name} size=${34} /><span className="left"><b>${p.name}</b><small>${p.phone || p.id}</small></span></span><span>${a.treatment}</span><span className="row gap-sm"><${Avatar} name=${doc(s, a.doctorId).name} size=${26} /><span>${doc(s, a.doctorId).short}</span></span><span><${StatusChip} status=${a.status} /></span><span className="ap-go"><${Icon} name="chevronright" size=${17} /></span></button>`; })}
          ${!rows.length && html`<${Empty} title=${qq ? 'No one matches that search' : 'No appointments on this day'} icon="calendar" />`}</div>`
        : html`<div className="row wrap gap-sm ap-legend">${[['Confirmed', 'info'], ['Unconfirmed', 'neutral'], ['Checked in', 'ok'], ['Cancelled', 'err'], ['Free · click to book', 'lime']].map(([l, t]) => html`<${Chip} key=${l} tone=${t} dot>${l}<//>`)}</div>
      <div className="cal card card-flush"><div className="cal-times"><div className="cal-head"></div>${Array.from({ length: (END - START) / 30 }, (_, i) => html`<div key=${i} className="cal-tick" style=${{ height: 30 * PX }}>${i % 2 === 0 ? fmt(START + i * 30).replace(':00', '') : ''}</div>`)}</div>
        ${docs.map((d) => { const h = hoursFor(s, d.id, day); const ap = s.appts.filter((a) => a.day === day && a.doctorId === d.id && a.status !== 'moved'); const free = h ? freeSlots(s, d.id, day) : [];
          return html`<div key=${d.id} className="cal-col"><div className="cal-head"><${Avatar} name=${d.name} size=${32} tone=${d.tone} /><div className="left"><b>${d.short}</b><small>${h ? `${fmt(h[0])}–${fmt(h[1])}` : 'Not in clinic'}</small></div></div>
            <div className="cal-body" style=${{ height: (END - START) * PX, '--slot': 30 * PX + 'px' }}>
              ${!h && html`<div className="cal-off"><${Icon} name="calendar" size=${20} /><b>${s.unavailable.some((u) => u.doctorId === d.id && u.day === day) ? 'Unavailable' : 'Off'}</b></div>`}
              ${h && html`<div className="cal-hours" style=${{ top: (h[0] - START) * PX, height: (h[1] - h[0]) * PX }}></div>`}
              ${free.map((t) => html`<button type="button" key=${'f' + t} className="cal-free" style=${{ top: (t - START) * PX + 2, height: 30 * PX - 4 }} onClick=${() => sh.open('book', { doctorId: d.id, day, time: t })}><${Icon} name="plus" size=${14} />Free ${fmt(t)}</button>`)}
              ${ap.map((a) => html`<button type="button" key=${a.id} className=${'cal-ev ev-' + a.status} style=${{ top: (a.time - START) * PX + 2, height: a.duration * PX - 4 }} onClick=${() => sh.open('appt', { apptId: a.id })}><b>${pat(s, a.patientId).name}</b><small>${fmt(a.time)} · ${a.treatment}</small></button>`)}
              ${day === 0 && s.now >= START && s.now <= END && html`<div className="cal-now" style=${{ top: (s.now - START) * PX }}></div>`}
            </div></div>`; })}</div>`}
      </section></div>`;
  }

  /* ================= Patients ================= */
  function Patients({ id, mobile }) {
    const { s } = useStore(); const sh = useShell(); const [q, setQ] = useState(''); const [f, setF] = useState('All');
    if (id) return html`<${Profile} id=${id} mobile=${mobile} />`;
    let list = q ? F.searchPatients(s, q) : s.patients;
    if (f === 'Ongoing treatment') list = list.filter((p) => p.plan); if (f === 'Balance due') list = list.filter((p) => p.balance > 0); if (f === 'New') list = list.filter((p) => p.isNew || !p.timeline.length);
    const next = (p) => s.appts.filter((a) => a.patientId === p.id && ['confirmed', 'unconfirmed'].includes(a.status) && (a.day > 0 || a.time >= s.now)).sort((a, b) => a.day - b.day || a.time - b.time)[0];
    return html`<div className="page">
      ${!mobile && html`<${PageHead} title="Patients" sub=${`${s.patients.length} patients · search by name, phone or ID`}><${Btn} icon="upload" onClick=${() => sh.toast('Import works from CSV, Excel or scanned paper registers in the full product')}>Import records</${Btn}><${Btn} v="primary" icon="userplus" onClick=${() => sh.open('register')}>New registration</${Btn}><//>`}
      <div className="row wrap gap-sm"><div className="search-big grow"><${Icon} name="search" size=${18} /><input id="pt-q" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Search name, phone or patient ID" /></div><${Seg} size="sm" items=${['All', 'Ongoing treatment', 'Balance due', 'New']} value=${f} onChange=${setF} /></div>
      ${mobile ? html`<div className="card card-flush list">${list.map((p) => { const n = next(p); return html`<button type="button" key=${p.id} className="list-row" onClick=${() => sh.go('patients', p.id)}><${Avatar} name=${p.name} size=${40} /><div className="grow left"><b>${p.name}</b><small>${p.id} · ${p.phone}</small></div>${p.plan ? html`<${Chip} tone="info">${p.plan.name}<//>` : n ? html`<small className="muted">${relDay(s, n.day)}</small>` : null}<${Icon} name="chevronright" size=${18} className="muted" /></button>`; })}</div>`
      : html`<section className="card card-flush"><div className="table-wrap"><table className="table"><thead><tr><th>Patient</th><th>Phone</th><th>Last visit</th><th>Treatment</th><th>Next visit</th><th>Balance</th><th className="right">Contact</th></tr></thead><tbody>
        ${list.map((p) => { const n = next(p); const last = p.timeline[0]; return html`<tr key=${p.id}><td><button type="button" className="cell-btn row gap-sm" onClick=${() => sh.go('patients', p.id)}><${Avatar} name=${p.name} size=${34} /><span className="left"><b>${p.name}</b><small>${p.id}${p.age ? ' · ' + p.age : ''}${p.gender ? ' · ' + p.gender[0] : ''}</small></span></button></td>
          <td className="num">${p.phone}</td><td>${last ? html`<span className="left"><span>${last.day === 0 ? 'Today' : relDay(s, last.day)}</span><small className="muted block">${doc(s, last.doc).short}</small></span>` : html`<span className="muted">First visit</span>`}</td>
          <td>${p.plan ? html`<${Chip} tone="info">${p.plan.name} · ${p.plan.step}/${p.plan.of}<//>` : last ? html`<${Chip} tone="neutral">${last.t.split(' ·')[0]}<//>` : '—'}</td>
          <td>${n ? `${relDay(s, n.day)}, ${fmt(n.time)}` : html`<span className="muted">Not booked</span>`}</td><td>${p.balance ? html`<b className="err">${money(p.balance)}</b>` : html`<span className="muted">₹0</span>`}</td>
          <td className="right"><span className="row gap-xs end"><${IconBtn} icon="phone" title=${'Call ' + p.name} v="line" onClick=${() => sh.open('call', { patientId: p.id })} /><${IconBtn} icon="calendar" title=${'Book ' + p.name} v="line" onClick=${() => sh.open('book', { patientId: p.id })} /></span></td></tr>`; })}
        </tbody></table></div></section>`}</div>`;
  }

  function Profile({ id, mobile }) {
    const { s, commit } = useStore(); const sh = useShell(); const p = pat(s, id); const [tab, setTab] = useState('Overview'); const [note, setNote] = useState('');
    const up = s.appts.filter((a) => a.patientId === id && ['confirmed', 'unconfirmed'].includes(a.status) && (a.day > 0 || a.time >= s.now)).sort((a, b) => a.day - b.day || a.time - b.time)[0];
    const req = s.editRequests.find((r) => r.patientId === id); const reqStatus = req && L.requestStatus(s, req);
    const pays = s.payments.filter((x) => x.patientId === id);
    return html`<div className="page">
      <button type="button" className="back" onClick=${() => sh.go('patients')}><${Icon} name="chevronleft" size=${18} />All patients</button>
      <section className="card profile-head"><${Avatar} name=${p.name} size=${64} tone="lime" />
        <div className="grow left"><div className="row wrap gap-sm"><h2>${p.name}</h2><${Chip} tone="neutral">${p.id}<//>${(p.tags || []).map((t) => html`<${Chip} key=${t} tone="info">${t}<//>`)}</div>
          <p className="muted">${[p.gender, p.age && p.age + ' yrs', '+91 ' + p.phone, p.address].filter(Boolean).join(' · ')}</p>${p.family && html`<p className="muted small row gap-xs"><${Icon} name="users" size=${14} />Family: ${p.family}</p>`}</div>
        <div className="row wrap gap-sm"><${Btn} icon="phone" onClick=${() => sh.open('call', { patientId: id })}>Call</${Btn}>${p.balance > 0 && html`<${Btn} icon="rupee" onClick=${() => commit((n) => { const x = n.patients.find((y) => y.id === id); n.payments.unshift({ id: 'R-' + (n.nextReceipt++), patientId: id, type: 'Treatment', method: 'UPI', amount: x.balance, time: n.now }); x.balance = 0; }, `${money(p.balance)} collected from ${p.name}`)}>Collect ${money(p.balance)}</${Btn}>`}<${Btn} v="primary" icon="calendar" onClick=${() => sh.open('book', { patientId: id })}>Book appointment</${Btn}></div></section>
      <${Seg} items=${['Overview', 'Visit timeline', 'Billing', 'Clinical notes']} value=${tab} onChange=${setTab} size="sm" className="seg-inline" />
      ${tab === 'Overview' && html`<div className="split">
        <div className="stack">
          <section className="card card-blue"><header className="row gap-sm"><span className="tile tile-lime"><${Icon} name="checklist" size=${18} /></span><h3>Follow-up overview</h3></header>
            <div className="fo-grid"><div><small>Last visit</small><b>${p.timeline[0] ? (p.timeline[0].day === 0 ? 'Today' : relDay(s, p.timeline[0].day)) + ' · ' + p.timeline[0].t : 'First visit'}</b></div>
              <div><small>Next visit</small><b>${up ? `${dayLabel(s, up.day, true)} · ${fmt(up.time)}` : 'Not booked'}</b>${up && html`<small>${up.treatment} · ${doc(s, up.doctorId).short}</small>`}</div>
              <div><small>Pending</small><b>${[p.consentPending && 'Consent form unsigned', p.balance > 0 && money(p.balance) + ' balance'].filter(Boolean).join(' · ') || 'Nothing pending'}</b></div></div>
            ${p.plan && html`<div className="stack-sm"><div className="row"><small className="grow">${p.plan.name} plan · step ${p.plan.step} of ${p.plan.of}</small><small>${Math.round(p.plan.step / p.plan.of * 100)}%</small></div><${Progress} value=${p.plan.step / p.plan.of} tone="lime" /></div>`}</section>
          <${Timeline} p=${p} s=${s} /></div>
        <div className="stack"><${ClinicalCard} p=${p} s=${s} req=${req} reqStatus=${reqStatus} note=${note} setNote=${setNote} />
          <section className="card"><header className="card-head"><h3>X-rays & images</h3><div className="grow"></div><${Btn} size="sm" v="ghost" icon="upload" onClick=${() => sh.toast('Uploads are view-only for receptionists in this demo')}>Upload</${Btn}></header>
            <div className="thumbs">${['OPG', 'IOPA', 'Intra-oral'].map((t) => html`<div key=${t} className="thumb"><${Icon} name="image" size=${22} /><small>${t}</small></div>`)}</div></section>
          <section className="card"><header className="card-head"><h3>Basic details</h3><div className="grow"></div><${Btn} size="sm" v="ghost" icon="edit" onClick=${() => sh.open('editPatient', { patientId: id })}>Edit</${Btn}></header>
            <div className="kv"><span>Allergies</span><b>${p.allergies}</b></div><div className="kv"><span>Emergency contact</span><b>${p.family || '—'}</b></div><div className="kv"><span>Found us via</span><b>${p.source || 'Referral'}</b></div></section></div></div>`}
      ${tab === 'Visit timeline' && html`<${Timeline} p=${p} s=${s} />`}
      ${tab === 'Billing' && html`<section className="card card-flush"><div className="table-wrap"><table className="table"><thead><tr><th>Receipt</th><th>Type</th><th>Method</th><th>Time</th><th className="right">Amount</th></tr></thead><tbody>${pays.length ? pays.map((x) => html`<tr key=${x.id}><td>${x.id}</td><td>${x.type}</td><td>${x.method}</td><td>${fmt(x.time)}</td><td className="right num">${money(x.amount)}</td></tr>`) : html`<tr><td colSpan="5" className="muted">No payments today. Earlier payments are in the visit timeline.</td></tr>`}</tbody></table></div></section>`}
      ${tab === 'Clinical notes' && html`<${ClinicalCard} p=${p} s=${s} req=${req} reqStatus=${reqStatus} note=${note} setNote=${setNote} />`}
    </div>`;
  }
  function Timeline({ p, s }) {
    return html`<section className="card"><header className="card-head"><h3>Visit timeline</h3><div className="grow"></div><${Chip} tone="neutral">All doctors<//></header>
      ${p.timeline.length ? html`<ol className="timeline">${p.timeline.map((t, i) => html`<li key=${i}><i></i><div className="grow left"><small>${t.day === 0 ? 'Today' : relDay(s, t.day)}</small><b>${t.t}</b><small>${doc(s, t.doc).name}</small></div>${t.paid ? html`<${Chip} tone="ok">Paid ${money(t.paid)}<//>` : html`<${Chip} tone="err">Unpaid<//>`}</li>`)}</ol>` : html`<${Empty} title="First visit" icon="calendar">Visits appear here after each treatment.<//>`}</section>`;
  }
  function ClinicalCard({ p, s, req, reqStatus, note, setNote }) {
    const { commit } = useStore(); const sh = useShell();
    return html`<section className="card"><header className="card-head"><span className="tile"><${Icon} name="lock" size=${18} /></span><h3>Clinical notes</h3><div className="grow"></div><${Chip} tone=${reqStatus === 'approved' ? 'ok' : 'neutral'}>${reqStatus === 'approved' ? 'Edit approved' : 'View only'}<//></header>
      ${p.clinical.length ? p.clinical.map((c, i) => html`<div key=${i} className="box soft"><small className="muted">${c.day === 0 ? 'Today' : relDay(s, c.day)} · ${doc(s, c.doc).name}</small><p>${c.note}</p>${c.rx && html`<small><b>Prescription:</b> ${c.rx}</small>`}</div>`) : html`<p className="muted">No clinical notes yet. The doctor adds them after treatment.</p>`}
      ${!req && html`<div className="note note-warn"><${Icon} name="edit" size=${16} /><small className="grow">Need a change? The doctor approves edits.</small><${Btn} size="sm" onClick=${() => sh.open('requestEdit', { patientId: p.id })}>Request edit</${Btn}></div>`}
      ${req && reqStatus === 'pending' && html`<div className="note note-info"><${Icon} name="clock" size=${16} /><small className="grow">Waiting for ${doc(s, req.doctorId).short} to approve · sent ${fmt(req.time)}</small></div>`}
      ${req && reqStatus === 'approved' && html`<div className="stack-sm"><div className="note note-ok"><${Icon} name="checkcircle" size=${16} /><small className="grow">${doc(s, req.doctorId).short} approved a one-time edit</small></div>
        <textarea id="cl-note" rows="3" value=${note} onInput=${(e) => setNote(e.target.value)} placeholder="Add the correction, e.g. Allergic to penicillin (told by patient)"></textarea>
        <${Btn} v="primary" size="sm" disabled=${note.trim().length < 4} onClick=${() => { commit((n) => { const x = n.patients.find((y) => y.id === p.id); x.clinical.unshift({ day: 0, doc: req.doctorId, note: note.trim() + ' (added by reception, approved by ' + doc(n, req.doctorId).short + ')', rx: '' }); const r = n.editRequests.find((y) => y.id === req.id); r.status = 'used'; }, 'Clinical note updated · logged'); setNote(''); }}>Save note</${Btn}></div>`}
    </section>`;
  }

  /* ================= Doctors calendar ================= */
  function Doctors() {
    const { s, commit } = useStore(); const sh = useShell(); const [pick, setPick] = useState(null);
    const days = Array.from({ length: 7 }, (_, i) => i);
    return html`<div className="page">
      <${PageHead} title="Doctors calendar" sub="Doctors set their own available days. You book into these slots." />
      ${s.unavailable.filter((u) => s.appts.some((a) => a.doctorId === u.doctorId && a.day === u.day && ['confirmed', 'unconfirmed'].includes(a.status))).map((u) => { const n = s.appts.filter((a) => a.doctorId === u.doctorId && a.day === u.day && ['confirmed', 'unconfirmed'].includes(a.status)).length; return html`<div key=${u.doctorId + u.day} className="delay delay-hard"><span className="tile tile-err"><${Icon} name="danger" size=${18} /></span><div className="grow left"><b>${doc(s, u.doctorId).short} marked ${dayLabel(s, u.day, true)} unavailable</b><small>${n} booked appointment${n > 1 ? 's' : ''} need a new date</small></div><${Btn} size="sm" v="danger-line" icon="refresh" onClick=${() => sh.open('reschedule', { doctorId: u.doctorId, day: u.day })}>Reschedule ${n}</${Btn}></div>`; })}
      <section className="card card-flush"><div className="table-wrap"><table className="table week"><thead><tr><th>Doctor</th>${days.map((i) => html`<th key=${i}>${dayLabel(s, i, true).split(',')[0]} ${D.dayDate(s, i).getDate()}${i === 0 ? ' · Today' : ''}</th>`)}</tr></thead>
        <tbody>${s.doctors.map((d) => html`<tr key=${d.id}><td><span className="row gap-sm"><${Avatar} name=${d.name} size=${36} tone=${d.tone} /><span className="left"><b>${d.name}</b><small className="muted block">${d.role}</small></span></span></td>
          ${days.map((i) => { const h = hoursFor(s, d.id, i); const un = s.unavailable.some((u) => u.doctorId === d.id && u.day === i); const free = h ? freeSlots(s, d.id, i).length : 0; const booked = D.liveAppts(s, i, d.id).length;
            return html`<td key=${i}><button type="button" className=${cx('wk', un ? 'wk-un' : !h ? 'wk-off' : free === 0 ? 'wk-full' : 'wk-on')} onClick=${() => h && setPick({ d, i })} disabled=${!h}>
              <b>${un ? 'Unavailable' : !h ? 'Off' : `${fmtH(h[0])}–${fmtH(h[1])}`}</b><small>${un ? 'Patients to move' : !h ? '' : free ? `${free} free · ${booked} booked` : 'Full'}</small></button></td>`; })}</tr>`)}</tbody></table></div></section>
      <div className="row wrap gap-sm">${[['Available', 'ok'], ['Fully booked', 'warn'], ['Unavailable', 'err'], ['Off', 'neutral']].map(([l, t]) => html`<${Chip} key=${l} tone=${t} dot>${l}<//>`)}<div className="grow"></div><small className="muted">Click a working day to mark the doctor unavailable (as the doctor would from their profile).</small></div>
      ${pick && html`<div className="note note-warn"><${Icon} name="calendar" size=${18} /><div className="grow"><b>${pick.d.name} · ${dayLabel(s, pick.i, true)}</b><small>${D.liveAppts(s, pick.i, pick.d.id).length} booked. Marking the day unavailable asks you to reschedule them.</small></div><${Btn} size="sm" onClick=${() => setPick(null)}>Close</${Btn}><${Btn} size="sm" v="danger" onClick=${() => { const { d, i } = pick; commit((n) => ops.unavailable(n, d.id, i), `${d.short} marked unavailable on ${dayLabel(s, i, true)}`); setPick(null); setTimeout(() => sh.open('reschedule', { doctorId: d.id, day: i }), 50); }}>Mark unavailable</${Btn}></div>`}
      <section className="card"><header className="card-head"><h3>Average treatment time</h3><div className="grow"></div><small className="muted">Set during onboarding · drives delay alerts</small></header>
        <div className="chips-wrap">${s.treatments.map((t) => html`<${Chip} key=${t.id} tone="neutral">${t.name} · ${t.avg} min<//>`)}</div></section></div>`;
  }
  const fmtH = (m) => fmt(m).replace(':00', '').replace(' AM', 'a').replace(' PM', 'p');

  /* ================= Follow-ups ================= */
  function Followups({ mobile }) {
    const { s, commit } = useStore(); const sh = useShell(); const [tab, setTab] = useState('Due today');
    const due = s.followups.filter((f) => f.status === 'due'); const tom = s.followups.filter((f) => f.status === 'tomorrow' || f.status === 'booked'); const done = s.followups.filter((f) => ['fine', 'concern', 'noanswer'].includes(f.status));
    const list = tab === 'Due today' ? due : tab === 'Upcoming' ? tom : done;
    const groups = [['care', '24-hour care checks'], ['repeat', 'Repeat visits'], ['plan', 'Long-term plans']];
    const sugg = L.suggestions(s).filter((x) => x.kind === 'calls');
    return html`<div className="page">
      ${!mobile && html`<${PageHead} title="Follow-ups" sub="Care checks, repeat visits and long-term plans. Reminders go to the patient, you and the doctor." />`}
      <${Seg} items=${[`Due today`, 'Upcoming', 'Done']} value=${tab} onChange=${setTab} size="sm" className="seg-inline" />
      <div className="split">
        <div className="stack">${groups.map(([k, l]) => { const g = list.filter((f) => f.kind === k); if (!g.length) return null; return html`<section key=${k} className="card"><header className="card-head"><h3>${l}</h3><${Chip} tone="neutral">${g.length}<//></header>
          <div className="list">${g.map((f) => { const p = pat(s, f.patientId); return html`<div key=${f.id} className="list-row wrap-sm"><${Avatar} name=${p.name} size=${36} /><div className="grow left"><b>${p.name}</b><small>${f.title} · ${f.note} · ${doc(s, f.doctorId).short}</small></div>
            ${f.status === 'due' ? html`<${Btn} size="sm" v="line" icon="phone" onClick=${() => sh.open('call', { patientId: f.patientId, followupId: f.id, context: f.title })}>Call</${Btn}>${k !== 'care' && html`<${Btn} size="sm" v="primary" onClick=${() => { commit((n) => ops.outcome(n, f.id, 'booked'), null); sh.open('book', { patientId: f.patientId, doctorId: f.doctorId, treatment: f.title.includes('Aligner') ? 'Aligner check' : f.title.includes('Braces') ? 'Braces review' : 'Consultation', source: 'Next visit' }); }}>Book</${Btn}>`}`
              : html`<${Chip} tone=${{ fine: 'ok', concern: 'err', noanswer: 'warn', booked: 'info', tomorrow: 'neutral' }[f.status]}>${{ fine: 'Feeling fine', concern: 'Flagged to doctor', noanswer: 'No answer', booked: 'Booked', tomorrow: 'Due tomorrow' }[f.status]}<//>`}</div>`; })}</div></section>`; })}
          ${!list.length && html`<${Empty} title="Nothing here" icon="checklist" />`}</div>
        <div className="stack">${sugg.map((x) => html`<${F.Suggestion} key=${x.id} x=${{ ...x, go: null, action: 'Start calling', run: null, open: { flow: 'call', patientId: due.find((f) => f.kind === 'care').patientId, followupId: due.find((f) => f.kind === 'care').id } }} />`)}
          <section className="card"><header className="card-head"><h3>Who gets reminded</h3></header>${[['user', 'Patient', 'WhatsApp 1 day before + 2 hours before'], ['bell', 'You (receptionist)', 'Morning call list at 9:00 AM'], ['stethoscope', 'Doctor', 'Daily summary of their follow-ups'], ['tooth', 'Long-term plans', 'Next stage reminder 1 week ahead']].map(([ic, a, b]) => html`<div key=${a} className="list-row"><span className="tile"><${Icon} name=${ic === 'user' ? 'userid' : ic} size=${18} /></span><div className="grow left"><b>${a}</b><small>${b}</small></div></div>`)}</section>
          <section className="card"><header className="card-head"><h3>Long-term plans</h3></header>${s.patients.filter((p) => p.plan).map((p) => html`<div key=${p.id} className="stack-xs"><div className="row"><b className="grow small">${p.name} · ${p.plan.name}</b><small className="muted">${p.plan.step} of ${p.plan.of}</small></div><${Progress} value=${p.plan.step / p.plan.of} /></div>`)}</section></div></div></div>`;
  }

  /* ================= Enquiries ================= */
  function Enquiries({ id, mobile }) {
    const { s, commit } = useStore(); const sh = useShell(); const [tab, setTab] = useState('new'); const [text, setText] = useState('');
    const list = s.enquiries.filter((e) => tab === 'all' || e.status === tab);
    const cur = id ? s.enquiries.find((e) => e.id === id) : (!mobile && (list[0] || s.enquiries[0]));
    const srcIcon = { WhatsApp: 'whatsapp', Instagram: 'camera', Website: 'globe', Call: 'phone' };
    const draft = cur ? L.draftReply(s, cur) : '';
    const listEl = html`<section className="card card-flush thread-list"><div className="pad-sm"><${Seg} size="sm" items=${[{ value: 'new', label: `New ${s.enquiries.filter((e) => e.status === 'new').length}` }, { value: 'contacted', label: 'Contacted' }, { value: 'booked', label: 'Booked' }, { value: 'all', label: 'All' }]} value=${tab} onChange=${setTab} /></div>
      ${list.map((e) => html`<button type="button" key=${e.id} className=${cx('list-row', cur && cur.id === e.id && 'on')} onClick=${() => sh.go('enquiries', e.id)}><span className="tile"><${Icon} name=${srcIcon[e.source]} size=${18} /></span><div className="grow left"><b>${e.name}</b><small>${e.topic} · ${e.source}</small></div><small className="muted">${fmt(e.time)}</small></button>`)}
      ${!list.length && html`<${Empty} title="No enquiries here" icon="inbox" />`}</section>`;
    const detail = cur && html`<section className="card thread"><header className="row gap-sm wrap"><${Avatar} name=${cur.name} size=${44} /><div className="grow left"><b className="h3">${cur.name}</b><small className="muted">${cur.source}${cur.phone ? ' · +91 ' + cur.phone : ''} · ${cur.topic}</small></div><${StatusChip} status=${cur.status === 'new' ? 'unconfirmed' : cur.status === 'booked' ? 'confirmed' : 'waiting'} label=${{ new: 'New', contacted: 'Contacted', booked: 'Booked', lost: 'Lost' }[cur.status]} />
        <${Btn} size="sm" v="primary" icon="calendar" onClick=${() => sh.open('book', { newName: cur.name.replace('@', ''), newPhone: cur.phone, enquiryId: cur.id, source: 'WhatsApp lead', treatment: cur.topic.includes('whiten') ? 'Teeth whitening' : 'Consultation' })}>Convert to booking</${Btn}></header>
      <div className="msgs">${cur.messages.map((m, i) => html`<div key=${i} className=${cx('bubble', m.from === 'us' && 'me')}>${m.text}<small>${fmt(m.time)}</small></div>`)}</div>
      ${cur.status !== 'booked' && html`<div className="ai-card"><div className="row gap-sm"><${AIBadge} /><b>Suggested reply</b></div><p>“${draft}”</p><div className="row gap-sm"><${Btn} v="primary" size="sm" icon="send" onClick=${() => sh.confirm({ kind: 'send', what: `A reply on ${cur.source === 'Call' ? 'WhatsApp' : cur.source}`, to: [{ name: cur.name, sub: cur.phone ? '+91 ' + cur.phone : cur.source }], msg: draft, onDone: (sel, msg) => commit((n) => ops.reply(n, cur.id, msg || draft), `Reply sent to ${cur.name} on ${cur.source}`, { ai: true }) })}>Send on ${cur.source === 'Call' ? 'WhatsApp' : cur.source}</${Btn}><${Btn} size="sm" onClick=${() => setText(draft)}>Edit</${Btn}></div></div>`}
      <form className="askbar" onSubmit=${(e) => { e.preventDefault(); if (text.trim()) { commit((n) => ops.reply(n, cur.id, text.trim()), `Reply sent to ${cur.name}`); setText(''); } }}><input id="enq-t" value=${text} onInput=${(e) => setText(e.target.value)} placeholder="Type a reply…" /><${Btn} type="submit" v="primary" size="sm" icon="send">Send</${Btn}></form>
      <div className="row wrap gap-sm"><small className="muted">Lead status</small><${Seg} size="sm" items=${[{ value: 'new', label: 'New' }, { value: 'contacted', label: 'Contacted' }, { value: 'booked', label: 'Booked' }, { value: 'lost', label: 'Lost' }]} value=${cur.status} onChange=${(v) => commit((n) => ops.enquiry(n, cur.id, { status: v }), `${cur.name} marked ${v}`)} /></div></section>`;
    if (mobile) return html`<div className="page">${id ? html`<button type="button" className="back" onClick=${() => sh.go('enquiries')}><${Icon} name="chevronleft" size=${18} />All enquiries</button>${detail}` : listEl}</div>`;
    const chan = [['whatsapp', 'WhatsApp Business', 'WhatsApp'], ['camera', 'Instagram DMs', 'Instagram'], ['globe', 'Website form', 'Website'], ['phone', 'Missed calls', 'Call']];
    return html`<div className="page"><${PageHead} title="Enquiries" sub="Every new message from your clinic’s WhatsApp, Instagram, website and missed calls lands here by itself. Reply from one place." />
      <div className="enq-ch">${chan.map(([ic, l, k]) => html`<div key=${k} className="enq-c"><span className="enq-ci"><${Icon} name=${ic} size=${17} /></span><span className="left"><b>${l}</b><small><i></i>Connected · ${s.enquiries.filter((e) => e.source === k && e.status === 'new').length} new</small></span></div>`)}<span className="enq-how" tabIndex="0"><${Icon} name="info" size=${15} />How does this work?<span className="enq-tip">Your manager connects the clinic’s WhatsApp Business number, Instagram page and website form once, in setup. After that, each new message is pushed into DentFlow straight away, so you never copy anything across. Replies you send here go out from the clinic’s own number or page.</span></span></div>
      <div className="two-pane">${listEl}${detail || html`<${Empty} title="Pick an enquiry" />`}</div></div>`;
  }

  /* ================= Messages ================= */
  function Messages({ id, mobile }) {
    const { s, commit } = useStore(); const sh = useShell(); const [text, setText] = useState(''); const [flag, setFlag] = useState('');
    const cur = id ? s.threads.find((t) => t.id === id) : (!mobile && s.threads[0]);
    const listEl = html`<section className="card card-flush thread-list">${s.threads.map((t) => html`<button type="button" key=${t.id} className=${cx('list-row', cur && cur.id === t.id && 'on')} onClick=${() => { sh.go('messages', t.id); if (t.unread) commit((n) => { n.threads.find((x) => x.id === t.id).unread = 0; }, null); }}><${Avatar} name=${t.name} size=${40} tone=${(s.doctors.find((d) => d.id === t.id) || {}).tone} /><div className="grow left"><b>${t.name}</b><small>${t.messages[t.messages.length - 1].text.slice(0, 46)}…</small></div>${t.unread ? html`<span className="count">${t.unread}</span>` : null}</button>`)}</section>`;
    const detail = cur && html`<section className="card thread"><header className="row gap-sm"><${Avatar} name=${cur.name} size=${44} /><div className="grow left"><b className="h3">${cur.name}</b><small className="muted">${cur.role}</small></div></header>
      <div className="msgs">${cur.messages.map((m, i) => html`<div key=${i} className=${cx('bubble', m.from === 'us' && 'me', m.flag && 'flagged')}>${m.flag && html`<button type="button" className="flag-chip" onClick=${() => sh.go('patients', m.flag)}><${Icon} name="flag" size=${14} />${pat(s, m.flag).name}</button>`}${m.text}<small>${fmt(m.time)}</small></div>`)}</div>
      <form className="askbar" onSubmit=${(e) => { e.preventDefault(); if (text.trim()) { commit((n) => ops.message(n, cur.id, text.trim(), flag || undefined), null); setText(''); setFlag(''); sh.toast('Message sent'); } }}>
        <select id="msg-flag" aria-label="Flag a patient" value=${flag} onChange=${(e) => setFlag(e.target.value)} className="flag-select"><option value="">Flag patient…</option>${s.patients.slice(0, 20).map((p) => html`<option key=${p.id} value=${p.id}>${p.name}</option>`)}</select>
        <input id="msg-t" value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${'Message ' + cur.name.split(' ·')[0] + '…'} /><${Btn} type="submit" v="primary" size="sm" icon="send">Send</${Btn}></form></section>`;
    if (mobile) return html`<div className="page">${id ? html`<button type="button" className="back" onClick=${() => sh.go('messages')}><${Icon} name="chevronleft" size=${18} />All messages</button>${detail}` : listEl}</div>`;
    return html`<div className="page"><${PageHead} title="Messages" sub="Talk to doctors and staff. Flag a patient so they can open the record from the message." /><div className="two-pane">${listEl}${detail}</div></div>`;
  }

  /* ================= Billing & transactions ================= */
  function Billing({ mobile }) {
    const { s, commit } = useStore(); const sh = useShell(); const [cash, setCash] = useState('');
    const by = { UPI: 0, Cash: 0, Card: 0 }; for (const p of s.payments) by[p.method] = (by[p.method] || 0) + p.amount;
    const consult = s.payments.filter((p) => p.type === 'Consultation'); const treat = s.payments.filter((p) => p.type === 'Treatment');
    const bills = D.pendingBills(s); const due = bills.reduce((a, q) => a + D.balanceOf(q), 0) + s.patients.reduce((a, p) => a + (p.balance || 0), 0);
    return html`<div className="page">
      ${!mobile && html`<${PageHead} title="Billing" sub="Consultation fee before treatment. Treatment balance after."><${ClockChip} /><//>`}
      <div className="kpis kpis-4">
        <div className="kpi kpi-blue"><span>Collected today</span><b className="kpi-n">${money(D.collected(s))}</b><small>UPI ${money(by.UPI)} · Cash ${money(by.Cash)} · Card ${money(by.Card)}</small></div>
        <div className="kpi"><span>Consultation fees</span><b className="kpi-n">${money(consult.reduce((a, p) => a + p.amount, 0))}</b><small className="muted">${consult.length} patients · paid at check-in</small></div>
        <div className="kpi"><span>Treatment charges</span><b className="kpi-n">${money(treat.reduce((a, p) => a + p.amount, 0))}</b><small className="muted">${treat.length} bills · after treatment</small></div>
        <div className="kpi"><span>Pending balances</span><b className="kpi-n err">${money(due)}</b><small className="muted">${bills.length + s.patients.filter((p) => p.balance > 0).length} to collect</small></div></div>
      <div className="split">
        <section className="card card-flush"><header className="card-head pad"><h3>Transactions today</h3><div className="grow"></div><${Btn} size="sm" v="ghost" iconRight="arrowright" onClick=${() => sh.go('transactions')}>All transactions</${Btn}></header><${TxTable} rows=${s.payments.slice(0, 8)} /></section>
        <div className="stack"><section className="card"><header className="card-head"><h3>Pending balances</h3></header>
          ${bills.map((q) => html`<div key=${q.token} className="list-row"><${Avatar} name=${pat(s, q.patientId).name} size=${36} /><div className="grow left"><b>${pat(s, q.patientId).name}</b><small>${q.charges.map((c) => c.label).join(', ') || 'Treatment'} · ${doc(s, q.doctorId).short}</small></div><${Btn} size="sm" v="primary" onClick=${() => sh.open('collect', { token: q.token })}>Collect ${money(D.balanceOf(q))}</${Btn}></div>`)}
          ${s.patients.filter((p) => p.balance > 0).map((p) => html`<div key=${p.id} className="list-row"><${Avatar} name=${p.name} size=${36} /><div className="grow left"><b>${p.name}</b><small>Earlier treatment balance</small></div><${Btn} size="sm" onClick=${() => sh.go('patients', p.id)}>${money(p.balance)}</${Btn}></div>`)}
          ${!due && html`<${Empty} title="Nothing pending" />`}</section>
          <section className="card"><header className="card-head"><h3>Day-end close</h3></header>
            <div className="kv"><span>Cash expected</span><b>${money(by.Cash)}</b></div><div className="kv"><span>UPI settled</span><b>${money(by.UPI)}</b></div><div className="kv"><span>Card settled</span><b>${money(by.Card)}</b></div>
            <${Field} label="Cash counted" id="bl-cash"><input id="bl-cash" inputMode="numeric" value=${cash} onInput=${(e) => setCash(e.target.value)} placeholder=${String(by.Cash)} /><//>
            ${cash && html`<p className=${+cash === by.Cash ? 'ok small' : 'err small'}>${+cash === by.Cash ? 'Matches the system total.' : `Difference of ${money(Math.abs(+cash - by.Cash))}. Recount before closing.`}</p>`}
            <${Btn} full icon="receipt" disabled=${!cash} onClick=${() => commit(() => {}, `Day closed · ${money(D.collected(s))} collected · cash ${money(+cash)}`)}>Close day</${Btn}></section></div></div></div>`;
  }
  function TxTable({ rows }) {
    const { s } = useStore();
    return html`<div className="table-wrap"><table className="table"><thead><tr><th>Time</th><th>Receipt</th><th>Patient</th><th>Type</th><th>Method</th><th className="right">Amount</th></tr></thead>
      <tbody>${rows.map((p) => html`<tr key=${p.id}><td className="num">${fmt(p.time)}</td><td>${p.id}</td><td><b>${pat(s, p.patientId).name}</b></td><td><${Chip} tone=${p.type === 'Consultation' ? 'info' : 'lime'}>${p.type}<//></td><td>${p.method}</td><td className="right num"><b>${money(p.amount)}</b></td></tr>`)}</tbody></table></div>`;
  }
  function Transactions() {
    const { s } = useStore(); const [m, setM] = useState('All'); const [q, setQ] = useState('');
    const rows = s.payments.filter((p) => (m === 'All' || p.method === m || p.type === m) && (!q || p.id.toLowerCase().includes(q.toLowerCase()) || pat(s, p.patientId).name.toLowerCase().includes(q.toLowerCase())));
    return html`<div className="page"><${PageHead} title="Transactions" sub=${`${s.payments.length} receipts today · ${money(D.collected(s))}`} />
      <div className="row wrap gap-sm"><div className="search-big grow"><${Icon} name="search" size=${18} /><input id="tx-q" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Receipt number or patient" /></div><${Seg} size="sm" items=${['All', 'UPI', 'Cash', 'Card', 'Consultation', 'Treatment']} value=${m} onChange=${setM} /></div>
      <section className="card card-flush"><${TxTable} rows=${rows} /></section></div>`;
  }

  /* ================= Notifications ================= */
  function notifications(s) {
    const out = [];
    for (const dl of D.delays(s)) out.push({ k: 'd' + dl.doctor.id, icon: 'clock', tone: 'err', t: `${dl.doctor.short} is ${dl.over} min late`, sub: `${dl.affected.length} waiting patients affected`, btn: 'Manage', open: { flow: 'manage', doctorId: dl.doctor.id } });
    for (const e of s.enquiries.filter((x) => x.status === 'new')) out.push({ k: e.id, icon: 'inbox', tone: 'info', t: `New ${e.source} enquiry`, sub: `${e.name} · ${e.topic}`, btn: 'Reply', go: ['enquiries', e.id] });
    for (const r of s.editRequests) { const st = L.requestStatus(s, r); if (st === 'approved') out.push({ k: r.id, icon: 'lock', tone: 'ok', t: 'Edit request approved', sub: `${doc(s, r.doctorId).short} · ${pat(s, r.patientId).name}`, btn: 'Open', go: ['patients', r.patientId] }); }
    for (const f of s.followups.filter((x) => x.status === 'concern')) out.push({ k: f.id, icon: 'flag', tone: 'err', t: 'Follow-up concern', sub: `${pat(s, f.patientId).name} · flagged to ${doc(s, f.doctorId).short}`, btn: 'View', go: ['patients', f.patientId] });
    for (const q of D.pendingBills(s)) out.push({ k: q.token, icon: 'rupee', tone: 'warn', t: 'Balance due', sub: `${pat(s, q.patientId).name} · ${money(D.balanceOf(q))}`, btn: 'Collect', open: { flow: 'collect', token: q.token } });
    for (const a of s.appts.filter((x) => x.day === 0 && x.status === 'cancelled')) out.push({ k: a.id, icon: 'calendar', tone: 'neutral', t: 'Appointment cancelled', sub: `${pat(s, a.patientId).name} · ${fmt(a.time)} · ${doc(s, a.doctorId).short}`, btn: 'View', go: ['appointments'] });
    for (const t of s.threads.filter((x) => x.unread)) out.push({ k: 'm' + t.id, icon: 'chat', tone: 'info', t: `${t.unread} new from ${t.name}`, sub: t.messages[t.messages.length - 1].text, btn: 'Open', go: ['messages', t.id] });
    return out;
  }
  function Notifications({ mobile }) {
    const { s } = useStore(); const sh = useShell(); const list = notifications(s);
    return html`<div className="page">${!mobile && html`<${PageHead} title="Notifications" sub="Alerts, enquiries, approvals and payments that need you." />`}
      ${(s.teamNotices || []).length > 0 && html`<section className="card tn"><header className="card-head"><span className="tile tile-lime"><${Icon} name="users" size=${18} /></span><h3>Team updates</h3><small className="muted">Sent to the doctor and everyone on the team</small></header><div className="list">${s.teamNotices.slice(0, 8).map((n) => html`<div key=${n.id} className="list-row"><${Avatar} name=${n.by || 'Team'} size=${34} /><div className="grow left"><b>${n.text}</b><small>${n.by || ''}${n.by ? ' · ' : ''}${fmt(n.time)}</small></div></div>`)}</div></section>`}
      <section className="card"><div className="list">${list.length ? list.map((n) => html`<div key=${n.k} className="list-row"><span className=${'tile tile-' + n.tone}><${Icon} name=${n.icon} size=${18} /></span><div className="grow left"><b>${n.t}</b><small>${n.sub}</small></div><${Btn} size="sm" v="line" onClick=${() => n.open ? sh.open(n.open.flow, n.open) : sh.go(...n.go)}>${n.btn}</${Btn}></div>`) : html`<${Empty} title="You’re all caught up" />`}</div></section></div>`;
  }

  /* ================= Settings ================= */
  function ClinicSettings({ mobile }) {
    const { s, set, reset } = useStore();
    const upd = (patch) => set((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
    return html`<div className="page">${!mobile && html`<${PageHead} title="Settings" sub="Set during onboarding by the doctor or manager." />`}
      <div className="split">
        <section className="card"><header className="card-head"><h3>Average treatment time</h3><div className="grow"></div><${Chip} tone="neutral">Set by Dr Amritha · onboarding<//></header>
          ${s.treatments.map((t, i) => html`<div key=${t.id} className="kv"><span>${t.name}</span><span className="row gap-sm"><input id=${'tt-' + t.id} className="num-in" type="number" min="5" max="180" step="5" value=${t.avg} onInput=${(e) => { const v = Math.max(5, +e.target.value || 5); set((x) => { const n = { ...x, treatments: x.treatments.map((y, j) => j === i ? { ...y, avg: v } : y) }; return n; }); }} /><small className="muted">min</small></span></div>`)}</section>
        <div className="stack">
          <section className="card"><header className="card-head"><h3>Delay alerts</h3></header>
            <div className="kv"><span><b>Soft alert</b><small className="muted block">Receptionist only</small></span><span className="row gap-sm"><input id="st-soft" className="num-in" type="number" value=${s.settings.softDelay} onInput=${(e) => upd({ softDelay: Math.max(1, +e.target.value || 1) })} /><small className="muted">min over</small></span></div>
            <div className="kv"><span><b>Delay alert</b><small className="muted block">Receptionist and doctor</small></span><span className="row gap-sm"><input id="st-hard" className="num-in" type="number" value=${s.settings.hardDelay} onInput=${(e) => upd({ hardDelay: Math.max(1, +e.target.value || 1) })} /><small className="muted">min over</small></span></div></section>
          <section className="card"><header className="card-head"><span className="tile tile-lime"><${Icon} name="sparkles" size=${18} /></span><h3>Flow AI permissions</h3></header>
            ${[['askFirst', 'Ask before every action', 'Messages, queue moves and bookings need approval', true], ['aiRefill', 'Suggest who fills cancelled slots', 'Shown as a suggestion card'], ['aiDrafts', 'Draft reminders and replies', 'Drafts wait in “Needs your OK”'], ['aiWait', 'Re-estimate wait times', 'Updates the live queue']].map(([k, a, b, lock]) => html`<div key=${k} className="kv"><span><b>${a}</b><small className="muted block">${b}</small></span><span className="row gap-sm">${lock && html`<${Icon} name="lock" size=${14} className="muted" />`}<${Toggle} id=${'ai-' + k} on=${s.settings[k]} label=${a} onChange=${(v) => !lock && upd({ [k]: v })} /></span></div>`)}</section>
          <section className="card"><header className="card-head"><h3>Demo controls</h3></header>
            <p className="muted small">This demo runs a clinic clock so delays and waits change. Data stays in this browser only.</p>
            <div className="kv"><span>Clinic clock</span><span className="row gap-sm"><b>${fmt(s.now)}</b><${Toggle} id="clk" on=${s.settings.clockRunning} label="Run clock" onChange=${(v) => upd({ clockRunning: v })} /></span></div>
            <div className="kv"><span>Speed</span><${Seg} size="sm" items=${[{ value: 60, label: 'Real time' }, { value: 4, label: 'Fast demo' }]} value=${s.settings.speed} onChange=${(v) => upd({ speed: v })} /></div>
            <div className="row gap-sm wrap"><${Btn} size="sm" icon="clock" onClick=${() => set((x) => ({ ...x, now: Math.min(19 * 60, x.now + 15) }))}>Skip 15 min</${Btn}><${Btn} size="sm" v="danger" icon="refresh" onClick=${reset}>Reset demo data</${Btn}></div></section></div></div></div>`;
  }

  window.DFP = { Overview, LiveQueue, Appointments, Patients, Doctors, Followups, Enquiries, Messages, Billing, Transactions, Notifications, ClinicSettings, notifications, scheduleRows, DelayBanner, AISummary, ClockChip, QueueCard };
})();
