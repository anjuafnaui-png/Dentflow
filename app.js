/* DentFlow app shell: routing, desktop sidebar layout, mobile app layout, device switch. */
(function () {
  const D = window.DF, L = window.DFL, F = window.DFF, P = window.DFP;
  const { useRef } = React;
  const { html, useState, useEffect, useCallback, useMemo, fmt, money, pat, doc, Icon, Btn, IconBtn, Chip, Avatar, Token, Seg, AIBadge, Progress, Empty, useStore, Shell, cx } = D;
  const { ops } = L;

  const PAGES = ['overview', 'queue', 'appointments', 'patients', 'doctors', 'followups', 'enquiries', 'messages', 'billing', 'transactions', 'notifications', 'clinic-settings', 'account'];
  const parse = () => { const h = (location.hash || '').slice(1); const page = PAGES.slice().sort((a, b) => b.length - a.length).find((p) => h === p || h.startsWith(p + '-')); return page ? { page, id: h.length > page.length ? h.slice(page.length + 1) : null } : { page: 'overview', id: null }; };

  function useRoute() {
    const [r, setR] = useState(parse);
    useEffect(() => { const f = () => setR(parse()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
    const go = useCallback((page, id) => { const h = '#' + page + (id ? '-' + id : ''); if (location.hash !== h) location.hash = h; else setR(parse()); const m = document.querySelector('.main-scroll, .m-scroll'); if (m) m.scrollTop = 0; }, []);
    return [r, go];
  }

  function Toasts() {
    const { toasts, undo, canUndo } = useStore();
    return html`<div className="toasts" aria-live="polite">${toasts.map((t) => html`<div key=${t.id} className="toast"><${Icon} name="checkcircle" size=${18} /><span>${t.text}</span>${t.undo && canUndo && html`<button type="button" onClick=${undo}>Undo</button>`}</div>`)}</div>`;
  }

  /* ---------------- desktop ---------------- */
  const NAV = [['overview', 'Overview', 'widget'], ['queue', 'Live queue', 'menu'], ['appointments', 'Appointments', 'calendar'], ['patients', 'Patients', 'users'], ['doctors', 'Doctors calendar', 'stethoscope'], ['followups', 'Follow-ups', 'clipboard'], ['enquiries', 'Enquiries', 'chat'], ['messages', 'Inbox', 'inbox']];
  const FIN = [['billing', 'Billing', 'rupee'], ['transactions', 'Transactions', 'transfer']];
  function badges(s) {
    return { queue: s.queue.filter((q) => q.status === 'waiting').length, followups: s.followups.filter((f) => f.status === 'due').length, enquiries: s.enquiries.filter((e) => e.status === 'new').length, messages: s.threads.reduce((a, t) => a + t.unread, 0), notifications: P.notifications(s).length };
  }
  /* change the user's photo: from the profile menu or account page */
  function usePhotoPicker() {
    const { set, toast } = useStore(); const ref = useRef();
    const DBx = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const onPick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      if (!/^image\//.test(f.type)) return toast('Pick a JPG or PNG photo'); if (f.size > 5e6) return toast('That photo is over 5 MB. Pick a smaller one.');
      const r = new FileReader(); r.onload = () => { set((x) => ({ ...x, user: { ...x.user, photo: r.result } })); toast('Profile photo updated');
        if (DBx) DBx.auth.session().then((ss) => ss && DBx.saveProfile({ name: '', phone: '', photo: r.result }).catch(() => {})); }; r.readAsDataURL(f); };
    const input = html`<input ref=${ref} type="file" accept="image/*" hidden onChange=${onPick} />`;
    return [() => ref.current && ref.current.click(), input];
  }
  function Dialog({ onClose, children }) {
    useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
    return html`<div className="dlg-back" onMouseDown=${(e) => e.target === e.currentTarget && onClose()}><div className="dlg" role="dialog" aria-modal="true">${children}</div></div>`;
  }
  function EmailChange({ onClose }) {
    const { s, toast } = useStore(); const [v, setV] = useState(''); const [why, setWhy] = useState('');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && v.trim() !== s.user.email;
    return html`<${Dialog} onClose=${onClose}><div className="dlg-head"><span className="dlg-ic"><${Icon} name="mail" size=${22} /></span><div className="grow"><h2>Request an email change</h2><p>Your work email is set by your clinic manager. We’ll send them this request; you keep using ${s.user.email} until they approve.</p></div></div>
      <label className="field"><span className="field-label">New email</span><input type="email" value=${v} onInput=${(e) => setV(e.target.value)} placeholder="name@clinic.com" autoFocus /></label>
      <label className="field" style=${{ marginTop: 12 }}><span className="field-label">Reason (optional)</span><input value=${why} onInput=${(e) => setWhy(e.target.value)} placeholder="e.g. Typo in my invite" /></label>
      <div className="dlg-foot"><${Btn} onClick=${onClose}>Cancel</${Btn}><${Btn} v="primary" icon="send" disabled=${!ok} onClick=${() => { toast('Request sent to your clinic manager'); onClose(); }}>Send request</${Btn}></div></${Dialog}>`;
  }
  function Privacy({ onClose }) {
    const { s } = useStore();
    return html`<${Dialog} onClose=${onClose}><div className="dlg-head"><span className="dlg-ic"><${Icon} name="shield" size=${22} /></span><div className="grow"><h2>Privacy & policy</h2><p>How DentFlow handles ${s.clinic.name}’s data.</p></div></div>
      <div className="dlg-doc"><h3>Who can see patient data</h3><p>Only people your clinic invites. Receptionists see contact details, appointments and bills; clinical notes are visible to doctors.</p>
        <h3>How it’s stored</h3><p>Data is encrypted in transit and at rest, and backed up daily. We never sell or share it.</p>
        <h3>Flow AI</h3><p>Flow AI reads only what it needs to answer you. It suggests actions; nothing is sent to patients until you approve.</p>
        <h3>Your rights</h3><p>Ask your clinic manager to export or delete your account. Patients can ask the clinic for a copy of their records.</p></div>
      <div className="dlg-foot"><${Btn} v="primary" onClick=${onClose}>Got it</${Btn}></div></${Dialog}>`;
  }
  function ProfileMenu({ close, go, mobile }) {
    const { s } = useStore(); const sh = D.useShell(); const [pick, input] = usePhotoPicker();
    const it = (icon, label, fn, cls) => html`<button type="button" role="menuitem" className=${cls} onClick=${() => { fn(); }}><${Icon} name=${icon} size=${18} />${label}</button>`;
    return html`<div className="acct-menu" role="menu" onClick=${(e) => e.stopPropagation()}>${input}
      <div className="acct-top"><${Avatar} name=${s.user.name} photo=${s.user.photo} size=${40} tone="warm" /><div className="left grow"><b>${s.user.name}</b><small>${s.user.email}</small></div></div><hr />
      ${it('userid', 'My profile', () => { close(); go('account'); })}
      ${it('camera', s.user.photo ? 'Change photo' : 'Add a photo', () => { pick(); })}
      ${it('mail', 'Request email change', () => { close(); sh.dialog('email'); })}
      ${it('play', 'Dashboard tour', () => { close(); go('overview'); sh.tour(); })}
      ${it('settings', 'Clinic settings', () => { close(); go('clinic-settings'); })}
      ${it('shield', 'Privacy & policy', () => { close(); sh.dialog('privacy'); })}
      <hr />${it('logout', 'Log out', () => { close(); sh.logout(); }, 'danger')}</div>`;
  }
  function Sidebar({ route, go }) {
    const { s } = useStore(); const b = badges(s); const [acct, setAcct] = useState(false);
    useEffect(() => { if (!acct) return; const f = (e) => { if (!e.target.closest('.me')) setAcct(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [acct]);
    const item = ([k, l, ic]) => html`<a key=${k} href=${'#' + k} className=${cx('nav', route.page === k && 'on')} onClick=${(e) => { e.preventDefault(); go(k); }}><${Icon} name=${ic} size=${22} /><span className="grow">${l}</span>${b[k] ? html`<i className=${cx('nbadge', k === 'queue' ? 'nb-lime' : (k === 'followups' || k === 'enquiries' || k === 'notifications') && 'nb-red')}>${b[k]}</i>` : null}</a>`;
    return html`<aside className="sidebar"><div className="logo"><${D.Logo} size=${30} /></div>
      <nav className="navs"><p className="nav-sec">Main menu</p>${NAV.map(item)}<p className="nav-sec">Finance</p>${FIN.map(item)}</nav>
      <div className="grow"></div>${item(['notifications', 'Notifications', 'bell'])}${item(['clinic-settings', 'Settings', 'settings'])}
      <div className="me" role="button" tabIndex="0" aria-haspopup="menu" aria-expanded=${acct} data-tour="profile" onClick=${() => setAcct(!acct)} onKeyDown=${(e) => (e.key === 'Enter' || e.key === ' ') && setAcct(!acct)}>
        <${Avatar} name=${s.user.name} photo=${s.user.photo} size=${42} tone="warm" /><div className="left grow"><b>${s.user.name}</b><small>${s.user.role}</small></div><${Icon} name="chevronleft" size=${18} className="me-chev" />
        ${acct && html`<${ProfileMenu} close=${() => setAcct(false)} go=${go} />`}</div></aside>`;
  }
  /* dashboard tour: asked once after onboarding, or from the profile menu */
  const TOUR = [
    ['[data-tour="kpis"]', 'Today at a glance', 'Appointments by hour, who’s waiting, chairs in use and visits to confirm. Switch Day, Week or Month to compare.'],
    ['[data-tour="live"]', 'Live appointments', 'Each row shows who’s in the chair, who’s next and who’s after. Drag a patient into “Now in treatment” to call them in, and press Undo within 5 seconds if it was a mistake.', 'drag'],
    ['[data-tour="doctors"]', 'Doctors today', 'Who’s on duty, who’s running late, and who joins later in the day.'],
    ['[data-tour="flow"]', 'Flow AI', 'Suggestions that need your OK, and a chat for any question about patients or the clinic. Expand it for more room.'],
    ['.topbar', 'Quick actions', 'Search any patient, add a walk-in, book an appointment or register someone new.'],
    ['[data-tour="profile"]', 'Your profile', 'Change your photo, request an email change, read the privacy policy or log out.'],
  ];
  function Tour({ step, setStep, onEnd }) {
    const [box, setBox] = useState(null);
    useEffect(() => { const f = () => { const el = document.querySelector(TOUR[step][0]); if (!el) return setBox(null); const r = el.getBoundingClientRect(); setBox({ x: r.left - 6, y: r.top - 6, w: r.width + 12, h: r.height + 12 }); };
      f(); const t = setTimeout(f, 60); window.addEventListener('resize', f); const k = (e) => { if (e.key === 'Escape') onEnd(); if (e.key === 'ArrowRight') next(); }; document.addEventListener('keydown', k);
      return () => { clearTimeout(t); window.removeEventListener('resize', f); document.removeEventListener('keydown', k); }; }, [step]);
    const last = step === TOUR.length - 1; const next = () => (last ? onEnd() : setStep(step + 1));
    const W = 340, vw = window.innerWidth, vh = window.innerHeight;
    let pos = { left: vw / 2 - W / 2, top: vh / 2 - 100 };
    if (box) { const right = box.x + box.w + 16, below = box.y + box.h + 14;
      if (right + W < vw) pos = { left: right, top: Math.min(Math.max(16, box.y), vh - 230) };
      else if (below + 200 < vh) pos = { left: Math.min(Math.max(16, box.x), vw - W - 16), top: below };
      else if (box.x - W - 16 > 0) pos = { left: box.x - W - 16, top: Math.min(Math.max(16, box.y), vh - 230) };
      else pos = { left: Math.min(Math.max(16, box.x), vw - W - 16), top: Math.max(16, box.y - 214) }; }
    return html`<div>${box ? html`<div className="tour-ring" style=${{ left: box.x, top: box.y, width: box.w, height: box.h }}></div>` : html`<div className="tour-ask" style=${{ background: 'rgba(12,24,12,.45)' }}></div>`}
      <div className="tour-card" style=${pos} role="dialog" aria-label="Dashboard tour"><div className="row"><span className="tour-dots">${TOUR.map((_, i) => html`<i key=${i} className=${cx(i === step && 'on')}></i>`)}</span><span className="grow"></span><small className="muted">${step + 1} of ${TOUR.length}</small></div>
        <h3 style=${{ marginTop: 12 }}>${TOUR[step][1]}</h3><p>${TOUR[step][2]}</p>
        ${TOUR[step][3] === 'drag' && html`<div className="tdemo" aria-hidden="true"><div className="tdemo-col tdemo-now"><small>Now in treatment</small></div><div className="tdemo-col"><small>Up next</small></div><span className="tdemo-card"><i></i><b>Anjali Menon</b></span><span className="tdemo-hand"><${D.Icon} name="hand" size=${18} /></span><span className="tdemo-undo"><${D.Icon} name="undo" size=${12} />Undo · 5s</span></div>`}
        <div className="row" style=${{ marginTop: 16, gap: 8 }}><button type="button" className="btn btn-ghost btn-sm" onClick=${onEnd}>Skip tour</button><span className="grow"></span>${step > 0 && html`<${Btn} size="sm" onClick=${() => setStep(step - 1)}>Back</${Btn}>`}<${Btn} v="primary" size="sm" onClick=${next}>${last ? 'Finish' : 'Next'}</${Btn}></div></div></div>`;
  }
  function TourAsk({ name, onYes, onNo }) {
    return html`<div className="tour-ask"><div className="dlg" role="dialog" aria-label="Dashboard tour"><div className="tour-orb"></div><h2>Want a quick tour${name ? `, ${name}` : ''}?</h2><p>Flow AI can show you around your dashboard in about a minute: the live queue, doctors, and where to ask for help.</p>
      <div className="dlg-foot" style=${{ justifyContent: 'center' }}><${Btn} onClick=${onNo}>Maybe later</${Btn}><${Btn} v="primary" icon="play" onClick=${onYes}>Show me around</${Btn}></div></div></div>`;
  }
  function Topbar({ open }) {
    return html`<header className="topbar"><button type="button" className="searchbar" onClick=${() => open('search')}><${Icon} name="search" size=${20} /><span className="grow left">Search patient by name, phone number or ID</span><kbd>Ctrl K</kbd></button>
      <div className="grow"></div><${Btn} size="lg" onClick=${() => open('walkin')}>Walk in</${Btn}><${Btn} size="lg" onClick=${() => open('book')}>Book appointment</${Btn}><${Btn} v="primary" icon="plus" size="lg" onClick=${() => open('register')}>New registration</${Btn}></header>`;
  }
  function DesktopPage({ route }) {
    const m = { overview: P.Overview, queue: P.LiveQueue, appointments: P.Appointments, patients: P.Patients, doctors: P.Doctors, followups: P.Followups, enquiries: P.Enquiries, messages: P.Messages, billing: P.Billing, transactions: P.Transactions, notifications: P.Notifications, 'clinic-settings': P.ClinicSettings, account: window.DFA && window.DFA.Account };
    const C = m[route.page] || P.Overview; return html`<${C} id=${route.id} key=${route.page} />`;
  }
  /* desktop scales evenly on smaller screens so the dashboard keeps its designed layout without page scroll
     (a little larger than the original 1440x1024 base, so text and sidebar read better) */
  function useZoom() {
    const calc = () => Math.max(0.7, Math.min(1, window.innerWidth / 1360, window.innerHeight / 1000));
    const [z, setZ] = useState(calc);
    useEffect(() => { const f = () => setZ(calc()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    return z;
  }
  function DesktopApp({ route, go, open }) {
    const z = useZoom(); const fit = route.page === 'overview';
    const st = z < 1 ? { zoom: z, width: 100 / z + 'vw', height: 100 / z + 'vh' } : { height: '100vh' };
    return html`<div className="desk" style=${st}><${Sidebar} route=${route} go=${go} /><div className="main"><${Topbar} open=${open} /><div className=${cx('main-scroll', fit && 'fit')}><${DesktopPage} route=${route} /></div></div></div>`;
  }

  /* ---------------- mobile ---------------- */
  const MDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const todayLabel = (s) => { const t = (s.clinic && s.clinic.today) || {}; const d = t.y ? new Date(t.y, t.m, t.d) : new Date(); return `${MDAYS[d.getDay()]}, ${d.getDate()} ${MMON[d.getMonth()]}`; };
  const shortClinic = (s) => ((s.clinic && s.clinic.name) || 'Clinic').split(' ')[0];
  function MHeader({ title, sub, home, right }) {
    const { s } = useStore(); const sh = D.useShell(); const n = P.notifications(s).length;
    const hr = new Date().getHours(); const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const bell = html`<button type="button" className="mx-round" aria-label="Notifications" onClick=${() => sh.go('notifications')}><${Icon} name="bell" size=${19} />${n ? html`<i className="mx-dot"></i>` : null}</button>`;
    const menu = html`<button type="button" className="mx-round" aria-label="Menu" onClick=${() => sh.setMenu(true)}><${Icon} name="menu" size=${19} /></button>`;
    if (home) return html`<header className="mx-head"><div className="mx-top"><${Avatar} name=${s.user.name} photo=${s.user.photo} size=${44} tone="warm" /><div className="grow left mx-who"><small>${greet}</small><b>${s.user.name}</b></div>
      <button type="button" className="mx-round" aria-label="Search" onClick=${() => sh.open('search')}><${Icon} name="search" size=${19} /></button>${bell}${menu}</div></header>`;
    return html`<header className="mx-head"><div className="mx-ttl"><div className="grow left"><h1>${title}</h1>${sub && html`<small>${sub}</small>`}</div>${right}${bell}${menu}</div></header>`;
  }
  function MSearch({ label = 'Search patients' }) { const sh = D.useShell(); return html`<button type="button" className="mx-search" onClick=${() => sh.open('search')}><${Icon} name="search" size=${19} />${label}</button>`; }
  const Tag = ({ t = '', children }) => html`<span className=${cx('mx-tag', t && 'mx-tag-' + t)}>${children}</span>`;
  const UTabs = ({ items, value, onChange }) => html`<div className="mx-utab" role="tablist">${items.map(([k, l, c]) => html`<button type="button" role="tab" key=${k} aria-selected=${value === k} className=${cx(value === k && 'on')} onClick=${() => onChange(k)}>${l}${c != null && html`<b>${c}</b>`}</button>`)}</div>`;
  const TONE = { ok: 'g', info: 'b', err: 'r', neutral: 'n' };
  const avgWait = (s, w) => (w.length ? Math.round(w.reduce((a, q) => a + s.now - q.arrivedAt, 0) / w.length) : 0);

  function MHome() {
    const { s, commit } = useStore(); const sh = D.useShell();
    const total = s.appts.filter((a) => a.day === 0 && !['cancelled', 'moved'].includes(a.status)).length + s.queue.filter((q) => q.kind === 'walkin').length;
    const done = s.queue.filter((q) => q.status === 'done').length; const waiting = D.waitingFor(s); const due = D.pendingBills(s).reduce((a, q) => a + D.balanceOf(q), 0);
    const chairs = s.queue.filter((q) => q.status === 'in'); const sugg = L.suggestions(s); const onDuty = s.doctors.filter((d) => !/Not in|Unavailable|Left/.test(D.doctorStatus(s, d).label));
    const QA = [['walk', 'Walk-in', 'Add to today\u2019s queue', () => sh.open('walkin')], ['calendar', 'Book', 'Schedule a visit', () => sh.open('book')], ['check', 'Check in', 'Mark a booking arrived', () => sh.go('appointments')], ['rupee', 'Collect', 'Take a payment', () => sh.go('billing')]];
    return html`<div className="m-page-home"><${MHeader} home />
      <div className="mx-body">
        <section className="mx-card mx-today"><div className="row gap-sm"><span className="mx-live"><i></i>Live</span><small className="grow left">Today · ${todayLabel(s)}</small><button type="button" className="mx-link" onClick=${() => sh.go('queue')}>Open queue →</button></div>
          <div className="mx-big"><b>${waiting.length}</b><div className="left"><strong>waiting now</strong><small>Average wait ${avgWait(s, waiting)} min</small></div></div>
          <div className="mx-stats">${[[total, 'Booked'], [`${chairs.length}/${onDuty.length || s.doctors.length}`, 'In chair'], [done, 'Done'], [money(due), 'To collect']].map(([v, l]) => html`<div key=${l}><b>${v}</b><small>${l}</small></div>`)}</div></section>
        <div className="mx-sec"><b>Quick actions</b></div>
        <div className="mx-qa">${QA.map(([ic, t, sub, fn]) => html`<button type="button" key=${t} className="mx-card" onClick=${fn}><span className="mx-qi"><${Icon} name=${ic} size=${18} /></span><span className="left mx-rt"><b>${t}</b><small>${sub}</small></span></button>`)}</div>
        ${sugg.length > 0 && html`<div className="mx-card mx-ai"><span className="mx-orb"></span><div className="grow left mx-rt"><b>Flow AI · ${sugg.length} need your OK</b><small>${sugg[0].title}</small></div><button type="button" className="mx-btn-g sm" onClick=${() => sh.open('ai')}>Review</button></div>`}
        <${P.DelayBanner} compact />
        ${chairs.length > 0 && html`<div className="mx-sec"><b>In chair now</b></div><div className="mx-card mx-list">${chairs.map((q) => { const o = D.overBy(s, q); const late = o >= s.settings.softDelay; const p = pat(s, q.patientId); return html`<div key=${q.token} className="mx-li"><${Avatar} name=${p.name} size=${40} /><div className="grow left mx-rt"><b>${p.name}</b><small>${q.treatment} · ${doc(s, q.doctorId).short} · ${late ? html`<span className="err">+${o} min late</span>` : `since ${fmt(q.startedAt)}`}</small></div><button type="button" className="mx-btn-o" onClick=${() => commit((n) => ops.markDone(n, q.token), `${p.name}'s treatment done · moved to billing`)}>Done</button></div>`; })}</div>`}
        <div className="mx-sec"><b>Up next</b><button type="button" onClick=${() => sh.go('queue')}>See all</button></div>
        <div className="mx-card mx-list">${waiting.slice(0, 4).map((q) => { const busy = D.inChair(s, q.doctorId); const p = pat(s, q.patientId); return html`<div key=${q.token} className="mx-li"><span className="mx-qav"><${Avatar} name=${p.name} size=${40} /><i>${q.token.replace('T-', '')}</i></span><div className="grow left mx-rt"><b>${p.name}</b><small>${doc(s, q.doctorId).short} · ${q.treatment}</small></div>${busy ? html`<${Tag} t="a">Waiting<//>` : html`<button type="button" className="mx-btn-g sm" onClick=${() => commit((n) => ops.callIn(n, q.token), `${q.token} called in to ${doc(s, q.doctorId).short}`)}>Call in</button>`}</div>`; })}${!waiting.length && html`<div className="mx-empty">Nobody waiting right now</div>`}</div>
        <div className="mx-sec"><b>Doctors now</b><button type="button" onClick=${() => sh.go('doctors')}>See all</button></div>
        <div className="mx-card mx-list">${onDuty.map((d) => { const st = D.doctorStatus(s, d); const nx = D.waitingFor(s).find((q) => q.doctorId === d.id); return html`<div key=${d.id} className="mx-li"><${Avatar} name=${d.name} size=${40} /><div className="grow left mx-rt"><b>${d.short}</b><small>${nx ? 'Next · ' + pat(s, nx.patientId).name : st.note}</small></div><${Tag} t=${TONE[st.tone]}><i className="mx-tdot"></i>${st.label}<//></div>`; })}${!onDuty.length && html`<div className="mx-empty">No doctors on duty right now</div>`}</div>
      </div></div>`;
  }
  function MQRow({ q }) {
    const { s, commit } = useStore(); const sh = D.useShell(); const p = pat(s, q.patientId); const d = doc(s, q.doctorId); const [menu, setMenu] = useState(false);
    const est = D.estimates(s)[q.token]; const waited = Math.max(0, s.now - q.arrivedAt); const over = D.overBy(s, q); const late = q.status === 'in' && over >= s.settings.softDelay; const avg = D.avgFor(s, q.treatment);
    const callIn = () => { const busy = D.inChair(s, q.doctorId); commit((n) => ops.callIn(n, q.token), `${p.name} called in to ${d.short}${busy ? ` · ${pat(s, busy.patientId).name.split(' ')[0]} moved to billing` : ''}`, { ms: 5000 }); };
    const urg = q.urgency !== 'routine' && q.status === 'waiting';
    const meta = q.status === 'waiting' ? html`<small className=${cx(waited > 40 && 'err')}>${waited > 40 ? `Waited ${D.fmtDur(waited)}` : `Turn ~${fmt(est)}`}</small>` : q.status === 'in' ? html`<small className=${cx(late && 'err')}>${late ? `${D.fmtDur(over)} over` : `${Math.max(0, s.now - q.startedAt)} of ${avg} min`}</small>` : q.status === 'billing' ? html`<small className="err">${money(D.balanceOf(q))} due</small>` : html`<small>Finished ${fmt(q.doneAt)}</small>`;
    const act = q.status === 'waiting' ? html`<button type="button" className="mx-btn-g sm" onClick=${callIn}>Call in</button>` : q.status === 'in' ? html`<button type="button" className="mx-btn-o" onClick=${() => commit((n) => ops.markDone(n, q.token), `${p.name}'s treatment done · moved to billing`)}>Done</button>` : q.status === 'billing' ? html`<button type="button" className="mx-btn-g sm" onClick=${() => sh.open('collect', { token: q.token })}>Collect</button>` : html`<button type="button" className="mx-btn-o" onClick=${() => sh.open('book', { patientId: q.patientId, doctorId: q.doctorId, source: 'Next visit' })}>Book next</button>`;
    return html`<div className="mx-qrow"><div className="mx-li"><button type="button" className="row grow mx-qwho" onClick=${() => sh.go('patients', p.id)}><span className="mx-qav"><${Avatar} name=${p.name} size=${42} /><i>${q.token.replace('T-', '')}</i></span><span className="grow left mx-rt"><b>${p.name}${urg ? html` <span className="mx-tag mx-tag-r">${q.urgency === 'emergency' ? 'Emergency' : 'In pain'}</span>` : ''}</b><small>${q.treatment}${q.kind === 'walkin' ? ' · walk-in' : ''}</small></span></button>
      <div className="mx-qact">${act}${meta}</div>${q.status === 'waiting' && html`<button type="button" className="mx-more" aria-label="More actions" onClick=${() => setMenu(!menu)}><${Icon} name="more" size=${17} /></button>`}</div>
      ${menu && html`<div className="mx-menu"><button type="button" onClick=${() => { setMenu(false); commit((n) => ops.undoCheckIn(n, q.token), `Check-in undone for ${p.name} · fee refunded`); }}>Undo check-in (wrong patient)</button><button type="button" onClick=${() => { setMenu(false); sh.go('patients', p.id); }}>Open profile</button></div>`}</div>`;
  }
  function MQueue() {
    const { s, commit } = useStore(); const sh = D.useShell(); const w = D.waitingFor(s);
    const [col, setCol] = useState('waiting'); const [dF, setDF] = useState('all');
    const list = (st) => (st === 'waiting' ? w : s.queue.filter((q) => q.status === st)).filter((q) => dF === 'all' || q.doctorId === dF);
    const docs = s.doctors.filter((d) => s.queue.some((q) => q.doctorId === d.id && q.status !== 'done'));
    const rows = list(col); const groups = s.doctors.map((d) => ({ d, items: rows.filter((q) => q.doctorId === d.id) })).filter((g) => g.items.length);
    return html`<div><${MHeader} title="Live queue" sub=${`${w.length} waiting · avg ${avgWait(s, w)} min`} right=${html`<button type="button" className="mx-btn-o mx-hbtn" onClick=${() => sh.open('walkin')}><${Icon} name="plus" size=${15} />Walk-in</button>`} />
      <div className="mx-body"><${UTabs} items=${[['waiting', 'Waiting', list('waiting').length], ['in', 'In chair', list('in').length], ['billing', 'Billing', list('billing').length], ['done', 'Done', list('done').length]]} value=${col} onChange=${setCol} />
        ${docs.length > 1 && html`<div className="mx-dchips"><small>Doctor</small>${[{ id: 'all', short: 'All' }, ...docs].map((d) => html`<button type="button" key=${d.id} className=${cx(dF === d.id && 'on', d.id !== 'all' && 'av')} onClick=${() => setDF(d.id)}>${d.id !== 'all' && html`<${Avatar} name=${d.name} size=${24} />`}${d.short.replace('Dr ', '')}</button>`)}</div>`}
        ${groups.map(({ d, items }) => { const st = D.doctorStatus(s, d); const ch = col === 'waiting' && D.inChair(s, d.id); return html`<section key=${d.id} className="mx-card mx-dq"><div className="mx-li mx-dqh"><${Avatar} name=${d.name} size=${38} /><div className="grow left mx-rt"><b>${d.short}</b><small>${d.role} · ${d.chair}</small></div><${Tag} t=${TONE[st.tone]}><i className="mx-tdot"></i>${st.label}<//></div>
          ${ch && html`<div className="mx-chairstrip"><${Icon} name="chair" size=${17} /><div className="grow left mx-rt"><b>${pat(s, ch.patientId).name} · token ${ch.token.replace('T-', '')}</b><small>${ch.treatment} · ${Math.max(0, s.now - ch.startedAt)} of ${D.avgFor(s, ch.treatment)} min</small></div><button type="button" className="mx-btn-o" onClick=${() => commit((n) => ops.markDone(n, ch.token), `${pat(s, ch.patientId).name}'s treatment done · moved to billing`)}>Done</button></div>`}
          ${items.map((q) => html`<${MQRow} key=${q.token} q=${q} />`)}</section>`; })}
        ${!rows.length && html`<div className="mx-card mx-empty">Nobody here</div>`}</div></div>`;
  }
  function MBilling() {
    const { s } = useStore(); const sh = D.useShell(); const [t, setT] = useState('due'); const bills = D.pendingBills(s);
    const tot = D.collected(s); const by = (m) => s.payments.filter((p) => p.method === m).reduce((a, p) => a + p.amount, 0); const k = (v) => (v >= 1000 ? '₹' + (v / 1000).toFixed(1).replace('.0', '') + 'k' : money(v));
    const M = [['UPI', '#D4F27A'], ['Cash', '#fff'], ['Card', 'rgba(255,255,255,.5)']];
    return html`<div><${MHeader} title="Billing" sub=${`${todayLabel(s)} · ${s.payments.length} receipts`} right=${html`<button type="button" className="mx-round" aria-label="Transactions" onClick=${() => sh.go('transactions')}><${Icon} name="transfer" size=${18} /></button>`} />
      <div className="mx-body"><section className="mx-paid"><small>Collected today</small><b>${money(tot)}</b>
          <div className="mx-split">${M.map(([m, c]) => html`<i key=${m} style=${{ width: (tot ? (by(m) / tot) * 100 : 0) + '%', background: c }}></i>`)}</div>
          <div className="mx-legend">${M.map(([m, c]) => html`<span key=${m}><i style=${{ background: c }}></i>${m} ${k(by(m))}</span>`)}</div></section>
        <${UTabs} items=${[['due', 'To collect', bills.length], ['paid', 'Paid', s.payments.length]]} value=${t} onChange=${setT} />
        ${t === 'due' ? html`<div className="mx-stack">${bills.map((q) => { const p = pat(s, q.patientId); return html`<article key=${q.token} className="mx-card mx-bill"><div className="mx-li"><${Avatar} name=${p.name} size=${42} /><div className="grow left mx-rt"><b>${p.name}</b><small>Token ${q.token.replace('T-', '')} · ${q.treatment} · ${doc(s, q.doctorId).short}</small></div><${Tag} t="r">Due<//></div>
          ${q.charges.map((c, i) => html`<div key=${i} className="mx-kv"><span>${c.label}</span><b>${money(c.amount)}</b></div>`)}<div className="mx-sep"></div>
          <div className="mx-kv mx-bal"><span>Balance</span><b>${money(D.balanceOf(q))}</b></div><button type="button" className="mx-btn-g mx-full" onClick=${() => sh.open('collect', { token: q.token })}>Collect ${money(D.balanceOf(q))}</button></article>`; })}${!bills.length && html`<div className="mx-card mx-empty">No balances due</div>`}</div>`
          : html`<div className="mx-card mx-list">${s.payments.map((p) => html`<div key=${p.id} className="mx-li"><${Avatar} name=${pat(s, p.patientId).name} size=${38} /><div className="grow left mx-rt"><b>${pat(s, p.patientId).name}</b><small>${p.id} · ${p.type} · ${p.method} · ${fmt(p.time)}</small></div><b className="mx-amt">${money(p.amount)}</b></div>`)}${!s.payments.length && html`<div className="mx-empty">No receipts yet</div>`}</div>`}</div></div>`;
  }
  const MTITLE = { appointments: 'Appointments', patients: 'Records', doctors: 'Doctors calendar', followups: 'Follow-ups', enquiries: 'Enquiries', messages: 'Messages', notifications: 'Notifications', transactions: 'Transactions', 'clinic-settings': 'Settings', overview: 'Overview', account: 'Account' };
  function MPage({ route }) {
    const m = { appointments: P.Appointments, patients: P.Patients, doctors: P.Doctors, followups: P.Followups, enquiries: P.Enquiries, messages: P.Messages, notifications: P.Notifications, transactions: P.Transactions, 'clinic-settings': P.ClinicSettings, overview: P.Overview, account: window.DFA && window.DFA.Account };
    const C = m[route.page] || P.Overview;
    const st = useStore().s; const sub = route.page === 'patients' && !route.id ? `${st.patients.length} patients` : shortClinic(st);
    return html`<div><${MHeader} sub=${sub} title=${route.page === 'patients' && route.id ? 'Patient' : MTITLE[route.page]} /><div className="m-body mobile-page mx-page"><${C} id=${route.id} mobile key=${route.page} /></div></div>`;
  }
  function MobileApp({ route, go, open, menu, setMenu }) {
    const tab = { overview: 'home', queue: 'queue', billing: 'billing', patients: 'patients' }[route.page];
    const body = route.page === 'overview' ? html`<${MHome} />` : route.page === 'queue' ? html`<${MQueue} />` : route.page === 'billing' ? html`<${MBilling} />` : html`<${MPage} route=${route} />`;
    const { s } = useStore(); const b = badges(s); const shx = D.useShell();
    return html`<div className="mob"><div className="m-scroll">${body}</div>
      <nav className="mx-nav"><div className="mx-tabs">${[['overview', 'home', 'Home'], ['queue', 'users', 'Queue'], ['patients', 'pulse', 'Records'], ['billing', 'rupee', 'Billing']].map(([k, ic, l]) => html`<button type="button" key=${k} aria-label=${l} className=${cx('mx-tab', (tab === (k === 'overview' ? 'home' : k)) && 'on')} onClick=${() => go(k)}><${Icon} name=${ic} size=${22} /><span>${l}</span></button>`)}
        <button type="button" className="mx-fab" aria-label="Quick add" onClick=${() => open('quick')}><${Icon} name="plus" size=${24} /></button></div></nav>
      ${menu && html`<div className="overlay overlay-m" onMouseDown=${(e) => e.target === e.currentTarget && setMenu(false)}><div className="drawer sheet sheet-menu"><header className="drawer-head"><div className="grow"><h2>Menu</h2></div><${IconBtn} icon="x" title="Close" v="soft" onClick=${() => setMenu(false)} /></header><div className="drawer-body">
        ${[['appointments', 'calendar', 'Appointments'], ['doctors', 'userid', 'Doctors calendar'], ['followups', 'checklist', 'Follow-ups', b.followups], ['enquiries', 'chat', 'Enquiries', b.enquiries], ['messages', 'chatmoney', 'Messages', b.messages], ['transactions', 'transfer', 'Transactions'], ['notifications', 'bell', 'Notifications', b.notifications], ['clinic-settings', 'settings', 'Settings']].map(([k, ic, l, n]) => html`<button type="button" key=${k} className="quick-item" onClick=${() => { setMenu(false); go(k); }}><span className="tile"><${Icon} name=${ic} size=${20} /></span><b className="grow left">${l}</b>${n ? html`<i className="nbadge">${n}</i>` : null}<${Icon} name="chevronright" size=${18} className="muted" /></button>`)}
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); go('account'); }}><span className="tile"><${Icon} name="userid" size=${20} /></span><b className="grow left">My profile</b><${Icon} name="chevronright" size=${18} className="muted" /></button>
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); shx.dialog('email'); }}><span className="tile"><${Icon} name="mail" size=${20} /></span><b className="grow left">Request email change</b><${Icon} name="chevronright" size=${18} className="muted" /></button>
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); shx.dialog('privacy'); }}><span className="tile"><${Icon} name="shield" size=${20} /></span><b className="grow left">Privacy & policy</b><${Icon} name="chevronright" size=${18} className="muted" /></button>
        ${html`<button type="button" className="quick-item" onClick=${() => { setMenu(false); shx.logout(); }}><span className="tile tile-err"><${Icon} name="logout" size=${20} /></span><b className="grow left err">Log out</b></button>`}
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); open('ai'); }}><span className="tile tile-lime"><${Icon} name="sparkles" size=${20} /></span><b className="grow left">Ask Flow AI</b><${Icon} name="chevronright" size=${18} className="muted" /></button></div></div></div>`}</div>`;
  }

  /* ---------------- root ---------------- */
  const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
  const readOnboard = () => { if (location.hash === '#onboarding') return true; try { return !localStorage.getItem('dentflow-onboarded-v3'); } catch (e) { return true; } };
  const HAS = 'dentflow-has-account'; const hasAcct = () => { try { return localStorage.getItem(HAS) === '1'; } catch (e) { return false; } };
  const LOCAL = 'dentflow-local-session'; const hasLocal = () => { try { return localStorage.getItem(LOCAL) === '1'; } catch (e) { return false; } };
  const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  /* signed out = has an account here but no session. A brand-new visitor is not "signed out": they get onboarding. */
  const readOut = () => { try { return localStorage.getItem('dentflow-signed-out') === '1' || (hasAcct() && !hasLocal()); } catch (e) { return false; } };
  function Root() {
    const [route, go] = useRoute();
    const [overlay, setOverlay] = useState(null); const [menu, setMenu] = useState(false);
    /* Flo loading screen: plays when the app opens and again right after sign-in, so the order is loading → onboarding → dashboard */
    const [intro, setIntro] = useState(true); const introT = useRef();
    const playIntro = useCallback(() => { setIntro(true); clearTimeout(introT.current); introT.current = setTimeout(() => setIntro(false), 2400); }, []);
    useEffect(() => { playIntro(); return () => clearTimeout(introT.current); }, []);
    const [onboard, setOnboard] = useState(() => (readOut() && hasAcct() && location.hash !== '#onboarding') ? false : readOnboard()); const [out, setOut] = useState(DB ? false : readOut); const [real, setReal] = useState(false); const [checking, setChecking] = useState(!!DB); const [wide, setWide] = useState(window.innerWidth >= 900);
    const st = useStore();
    /* Supabase: restore the session, load the profile, decide login / onboarding / app */
    const lastUid = useRef(null);
    const hydrate = useCallback(async (session) => {
      if (!session) { lastUid.current = null; setReal(false);
        const inv = location.hash === '#onboarding';
        if (!inv && hasAcct() && hasLocal()) { setOut(false); setOnboard(false); }   /* account set up and still signed in on this device → dashboard */
        else if (!inv && hasAcct()) { setOut(true); setOnboard(false); }             /* account exists, not signed in → login */
        else { setOut(true); setOnboard(true); }                                     /* first time here → onboarding */
        setChecking(false); return; }
      if (lastUid.current === session.user.id) return; lastUid.current = session.user.id; setReal(true);
      try {
        const p = await DB.loadProfile();
        const md = (session.user && session.user.user_metadata) || {};
        if (p) st.set((x) => ({ ...x, user: { ...x.user, id: p.id, name: p.full_name || md.full_name || md.name || p.email.split('@')[0], email: p.email, role: p.role, phone: p.phone || '', photo: p.avatar_url || md.avatar_url || md.picture || null }, clinic: p.clinic ? { ...x.clinic, id: p.clinic.id, name: p.clinic.name } : x.clinic }));
        /* already set up = this is a login: straight to the dashboard, never onboarding again */
        const done = !!(p && p.onboarded_at); let fromOb = false;
        try { fromOb = localStorage.getItem('dentflow-ob-google') === '1'; localStorage.removeItem('dentflow-ob-google'); if (done) { localStorage.setItem('dentflow-onboarded-v3', '1'); localStorage.setItem(HAS, '1'); localStorage.setItem(LOCAL, '1'); localStorage.removeItem('dentflow-signed-out'); } } catch (e) {}
        if (done && location.hash === '#onboarding') history.replaceState(null, '', location.pathname + location.search);
        if (done && fromOb) st.toast(`Welcome back, ${String((p && p.full_name) || md.full_name || md.name || '').split(' ')[0] || 'there'} 👋 You’re already set up.`);
        let fromLogin = false; try { fromLogin = localStorage.getItem('dentflow-login-google') === '1'; localStorage.removeItem('dentflow-login-google'); } catch (e) {}
        if (!done && fromLogin) st.toast('You haven’t set up your profile yet. Let’s finish it now, it takes about a minute.', { ms: 6000 });
        setOnboard(!done); setOut(false);
      } catch (e) { st.toast(DB.friendly(e)); setOut(true); }
      setChecking(false);
    }, [st.set, st.toast]);
    useEffect(() => {
      if (!DB) return;
      DB.auth.session().then(hydrate);
      const sub = DB.auth.onChange((ev, session) => { if (ev === 'SIGNED_IN') hydrate(session); if (ev === 'SIGNED_OUT') { lastUid.current = null; setReal(false); setOut(true); setOnboard(!hasAcct()); setChecking(false); } });
      return () => sub.unsubscribe();
    }, [hydrate]);
    const wasOut = useRef(out); const noIntro = useRef(false); useEffect(() => { if (wasOut.current && !out && !noIntro.current) playIntro(); noIntro.current = false; wasOut.current = out; }, [out]);
    useEffect(() => { const f = () => setWide(window.innerWidth >= 900); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    /* desktop or mobile layout follows the screen width */
    const mobile = !wide;
    /* unsaved-changes guard: if someone typed or picked something in a form and closes it (X, outside click, Esc or the phone's back button), ask before throwing it away */
    const NOGUARD = { search: 1, ai: 1, call: 1 };
    const ovRef = useRef(null); ovRef.current = overlay;
    const dirty = useRef(false); const dirtyRev = useRef(0); const pushed = useRef(false); const skipPop = useRef(false);
    const needsAsk = () => !!ovRef.current && !NOGUARD[ovRef.current.flow] && dirty.current && st.rev.current === dirtyRev.current;
    const open = useCallback((flow, props = {}) => {
      dirty.current = false;
      if (!pushed.current) { try { history.pushState({ dfov: 1 }, ''); pushed.current = true; } catch (e) {} }
      setOverlay({ flow, props, key: D.uid() });
    }, []);
    const shut = useCallback(() => { dirty.current = false; setOverlay(null); if (pushed.current) { pushed.current = false; skipPop.current = true; try { history.back(); } catch (e) { skipPop.current = false; } } }, []);
    const askDiscard = () => setConfirmBox({ kind: 'discard', key: D.uid(), onYes: shut });
    const close = useCallback(() => { if (needsAsk()) askDiscard(); else shut(); }, [shut]);
    useEffect(() => {
      const mark = (e) => { const ov = ovRef.current; if (!ov || NOGUARD[ov.flow] || !e.target.closest) return; if (!e.target.closest('.overlay')) return;
        if (e.type === 'click' && !e.target.closest('.drawer-body button, .drawer-body [role=tab], .drawer-body label')) return;
        dirty.current = true; dirtyRev.current = st.rev.current; };
      const pop = () => {
        if (skipPop.current) { skipPop.current = false; return; }
        if (!pushed.current) return; pushed.current = false;
        if (!ovRef.current) return;
        if (needsAsk()) { try { history.pushState({ dfov: 1 }, ''); pushed.current = true; } catch (e) {} askDiscard(); }
        else { dirty.current = false; setOverlay(null); }
      };
      document.addEventListener('input', mark, true); document.addEventListener('change', mark, true); document.addEventListener('click', mark, true); window.addEventListener('popstate', pop);
      return () => { document.removeEventListener('input', mark, true); document.removeEventListener('change', mark, true); document.removeEventListener('click', mark, true); window.removeEventListener('popstate', pop); };
    }, []);
    /* leaving an overlay by navigating: drop its history entry without going back */
    const dropOverlay = () => { dirty.current = false; if (pushed.current) { pushed.current = false; try { history.replaceState(null, ''); } catch (e) {} } setOverlay(null); };
    useEffect(() => { const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open('search'); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open]);
    const replay = useCallback(() => { setOverlay(null); setMenu(false); setOnboard(true); }, []);
    const [dlg, setDlg] = useState(null); const [confirmBox, setConfirmBox] = useState(null); const confirm = useCallback((c) => setConfirmBox(c ? { ...c, key: D.uid() } : null), []); const [tour, setTour] = useState(null); const [askTour, setAskTour] = useState(null);
    const dialog = useCallback((k) => { setOverlay(null); setMenu(false); setDlg(k); }, []);
    const startTour = useCallback(() => { setOverlay(null); setMenu(false); setAskTour(null); setTour(0); }, []);
    /* receptionist flow: no login screen. Loading → onboarding → dashboard. Without a signed-in account it runs on sample data (nothing is saved to the database). */
    const finish = useCallback((name) => { if (DB && real) DB.finishOnboarding().catch((e) => st.toast(DB.friendly(e))); lsSet('dentflow-onboarded-v3', '1'); lsSet(HAS, '1'); lsSet(LOCAL, '1'); lsSet('dentflow-signed-out', null); noIntro.current = true; setOut(false); if (location.hash === '#onboarding') history.replaceState(null, '', location.pathname + location.search); setOnboard(false); go('overview'); setAskTour({ name: name || '' }); }, [go, st.toast, real]);
    const doLogout = useCallback(() => { setOverlay(null); setMenu(false); setTour(null); setAskTour(null); if (DB) DB.auth.signOut().catch(() => {}); lsSet('dentflow-signed-out', '1'); lsSet(LOCAL, null); lsSet(HAS, '1'); setOut(true); setOnboard(false); }, []);
    /* delete account: everything about this person goes, then onboarding starts from the beginning */
    const doDelete = useCallback(async () => {
      if (DB && real) await DB.deleteAccount();
      ['dentflow-acct', HAS, LOCAL, 'dentflow-signed-out', 'dentflow-onboarded-v3', 'dentflow-ob-google', 'dentflow-login-google', 'dentflow-dragtip-v1', 'dentflow-demo-v2'].forEach((k) => lsSet(k, null));
      setOverlay(null); setMenu(false); setTour(null); setAskTour(null); setDlg(null);
      st.set(() => JSON.parse(JSON.stringify(window.DF_SEED))); lastUid.current = null; setReal(false);
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      noIntro.current = true; setOut(true); setOnboard(true);
      setTimeout(() => st.toast('Your account and your data are deleted. You can set up a new account any time.', { ms: 6000 }), 300);
    }, [real, st.set, st.toast]);
    const delAcct = useCallback(() => { setOverlay(null); setMenu(false); confirm({ kind: 'delete', onYes: doDelete }); }, [confirm, doDelete]);
    const logout = useCallback(() => { setOverlay(null); setMenu(false); confirm({ kind: 'logout', name: st.s.user.name, onYes: doLogout }); }, [confirm, doLogout, st.s.user.name]);
    const shell = useMemo(() => ({ mobile, route, go: (p, id) => { dropOverlay(); go(p, id); }, open, close, overlay, toast: st.toast, setMenu, replay, logout, delAcct, dialog, tour: startTour, signedIn: !!DB && real, confirm, confirmBox, tourOn: tour !== null || !!askTour }), [mobile, route, go, open, close, overlay, st.toast, replay, logout, delAcct, out, dialog, startTour, confirm, confirmBox, tour, askTour]);
    const signIn = useCallback(() => { lsSet('dentflow-signed-out', null); lsSet('dentflow-onboarded-v3', '1'); lsSet(LOCAL, '1'); setOut(false); setOnboard(false); go('overview'); }, [go]);
    const join = useCallback(() => { setOnboard(true); }, []);
    const toLogin = useCallback(() => { if (location.hash === '#onboarding') history.replaceState(null, '', location.pathname + location.search); setOut(true); setOnboard(false); }, []);
    const showLogin = !(checking || intro) && out && !onboard && window.DFA;
    const app = showLogin ? html`<${window.DFA.Login} mobile=${mobile} onSignIn=${signIn} onJoin=${join} />` : (checking || intro) ? (window.DFO && window.DFO.Loader ? html`<${window.DFO.Loader} />` : html`<div className="boot">Loading your clinic…</div>`) : onboard && window.DFO ? html`<${window.DFO.Onboarding} mobile=${mobile} preview=${!DB || !real} onDone=${finish} onLogin=${toLogin} />` : mobile ? html`<${MobileApp} route=${route} go=${shell.go} open=${open} menu=${menu} setMenu=${setMenu} />` : html`<${DesktopApp} route=${route} go=${shell.go} open=${open} />`;
    const inApp = !(checking || intro) && !onboard && !showLogin;
    const extras = html`${dlg === 'email' && html`<${EmailChange} onClose=${() => setDlg(null)} />`}${dlg === 'privacy' && html`<${Privacy} onClose=${() => setDlg(null)} />`}
      ${inApp && askTour && html`<${TourAsk} name=${askTour.name} onYes=${startTour} onNo=${() => { setAskTour(null); st.toast('You can start the tour any time from your profile menu.', { ms: 5000 }); }} />`}
      ${inApp && tour !== null && route.page === 'overview' && html`<${Tour} step=${tour} setStep=${setTour} onEnd=${() => { setTour(null); st.toast('Tour done. Flow AI is on your dashboard if you need it.', { ms: 5000 }); }} />`}`;
    return html`<${Shell.Provider} value=${shell}>
      ${mobile && wide ? html`<div className="phone-stage"><div className="phone-intro"><h2>DentFlow mobile</h2><p>The receptionist app for the floor: live queue, check-ins, billing and Flow AI, sharing the same data as the desktop.</p></div><div className="phone">${app}<${F.OverlayHost} /><${F.ConfirmHost} /><${Toasts} />${extras}</div></div>` : html`${app}<${F.OverlayHost} /><${F.ConfirmHost} /><${Toasts} />${extras}`}
    <//>`;
  }

  /* onboarding.js is loaded first so the welcome flow can show; the app still starts if it fails */
  const boot = () => ReactDOM.createRoot(document.getElementById('root')).render(html`<${D.StoreProvider}><${Root} /><//>`);
  const load = (files) => { if (!files.length) return boot(); const sc = document.createElement('script'); sc.src = files[0]; sc.onload = sc.onerror = () => load(files.slice(1)); document.head.appendChild(sc); };
  load(['onboarding.js', 'account.js']);
})();
