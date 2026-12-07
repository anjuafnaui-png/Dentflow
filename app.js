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
    const { toasts, undo, s } = useStore();
    return html`<div className="toasts" aria-live="polite">${toasts.map((t) => html`<div key=${t.id} className="toast"><${Icon} name="checkcircle" size=${18} /><span>${t.text}</span>${t.undo && s.log[0] && html`<button type="button" onClick=${undo}>Undo</button>`}</div>`)}</div>`;
  }

  /* ---------------- desktop ---------------- */
  const NAV = [['overview', 'Overview', 'home'], ['queue', 'Live queue', 'users'], ['appointments', 'Appointments', 'calendar'], ['patients', 'Patients', 'pulse'], ['doctors', 'Doctors calendar', 'userid'], ['followups', 'Follow-ups', 'checklist'], ['enquiries', 'Enquiries', 'chat'], ['messages', 'Messages', 'chatmoney']];
  const FIN = [['billing', 'Billing', 'rupee'], ['transactions', 'Transactions', 'transfer']];
  function badges(s) {
    return { queue: s.queue.filter((q) => q.status === 'waiting').length, followups: s.followups.filter((f) => f.status === 'due').length, enquiries: s.enquiries.filter((e) => e.status === 'new').length, messages: s.threads.reduce((a, t) => a + t.unread, 0), notifications: P.notifications(s).length };
  }
  function Sidebar({ route, go }) {
    const { s } = useStore(); const b = badges(s); const sh = D.useShell(); const [acct, setAcct] = useState(false);
    useEffect(() => { if (!acct) return; const f = (e) => { if (!e.target.closest('.me')) setAcct(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [acct]);
    const item = ([k, l, ic]) => html`<a key=${k} href=${'#' + k} className=${cx('nav', route.page === k && 'on')} onClick=${(e) => { e.preventDefault(); go(k); }}><${Icon} name=${ic} size=${22} /><span className="grow">${l}</span>${b[k] ? html`<i className=${cx('nbadge', k === 'queue' && 'nb-lime')}>${b[k]}</i>` : null}</a>`;
    return html`<aside className="sidebar"><div className="logo"><span className="logo-mark"><${Icon} name="tooth" size=${22} /></span><b>Dent<em>flow</em></b></div>
      <nav className="navs"><p className="nav-sec">Main menu</p>${NAV.map(item)}<p className="nav-sec">Finance</p>${FIN.map(item)}</nav>
      <div className="grow"></div>${item(['notifications', 'Notification', 'bell'])}${item(['clinic-settings', 'Settings', 'settings'])}
      <div className="me" role="button" tabIndex="0" aria-haspopup="menu" aria-expanded=${acct} onClick=${() => setAcct(!acct)} onKeyDown=${(e) => (e.key === 'Enter' || e.key === ' ') && setAcct(!acct)}>
        <${Avatar} name=${s.user.name} size=${42} tone="warm" /><div className="left grow"><b>${s.user.name}</b><small>${s.user.role}</small></div><${Icon} name="more" size=${18} />
        ${acct && html`<div className="acct-menu" role="menu" onClick=${(e) => e.stopPropagation()}>
          <button type="button" role="menuitem" onClick=${() => { setAcct(false); go('account'); }}><${Icon} name="userid" size=${18} />Account settings</button>
          <button type="button" role="menuitem" onClick=${() => { setAcct(false); go('clinic-settings'); }}><${Icon} name="settings" size=${18} />Clinic settings</button>
          <button type="button" role="menuitem" onClick=${() => { setAcct(false); sh.replay(); }}><${Icon} name="sparkles" size=${18} />Replay setup guide</button><hr />
          <button type="button" role="menuitem" className="danger" onClick=${() => { setAcct(false); sh.logout(); }}><${Icon} name="logout" size=${18} />Log out</button></div>`}</div></aside>`;
  }
  function Topbar({ open }) {
    return html`<header className="topbar"><button type="button" className="searchbar" onClick=${() => open('search')}><${Icon} name="search" size=${20} /><span className="grow left">Search patient by name, phone number or ID</span><kbd>Ctrl K</kbd></button>
      <div className="grow"></div><${Btn} v="lime" icon="sparkles" size="lg" onClick=${() => open('ai')}>Ask Flow AI</${Btn}><${Btn} size="lg" onClick=${() => open('walkin')}>Walk in</${Btn}><${Btn} size="lg" onClick=${() => open('book')}>Book appointment</${Btn}><${Btn} v="primary" size="lg" onClick=${() => open('register')}>New registration</${Btn}></header>`;
  }
  function DesktopPage({ route }) {
    const m = { overview: P.Overview, queue: P.LiveQueue, appointments: P.Appointments, patients: P.Patients, doctors: P.Doctors, followups: P.Followups, enquiries: P.Enquiries, messages: P.Messages, billing: P.Billing, transactions: P.Transactions, notifications: P.Notifications, 'clinic-settings': P.ClinicSettings, account: window.DFA && window.DFA.Account };
    const C = m[route.page] || P.Overview; return html`<${C} id=${route.id} key=${route.page} />`;
  }
  function DesktopApp({ route, go, open }) {
    return html`<div className="desk"><${Sidebar} route=${route} go=${go} /><div className="main"><${Topbar} open=${open} /><div className="main-scroll"><${DesktopPage} route=${route} /></div></div></div>`;
  }

  /* ---------------- mobile ---------------- */
  function MHeader({ title, sub, big, children, tall }) {
    const { s } = useStore(); const sh = D.useShell(); const n = P.notifications(s).length;
    return html`<header className=${cx('m-hero', tall && 'tall')}><div className="m-top"><${Avatar} name=${s.user.name} size=${42} tone="warm" /><b className="grow">${s.user.name}</b>
      <button type="button" className="m-round" aria-label="Notifications" onClick=${() => sh.go('notifications')}><${Icon} name="bell" size=${22} />${n ? html`<i className="m-dot"></i>` : null}</button>
      <button type="button" className="m-round" aria-label="Menu" onClick=${() => sh.setMenu(true)}><${Icon} name="menu" size=${22} /></button></div>
      <div className="m-hero-body"><small>${sub}</small>${big ? html`<div className="m-big"><b>${big[0]}</b><span>${big[1]}</span></div>` : html`<h1>${title}</h1>`}${children}</div></header>`;
  }
  function MSearch({ label = 'Search patients' }) { const sh = D.useShell(); return html`<button type="button" className="m-search" onClick=${() => sh.open('search')}><${Icon} name="search" size=${18} />${label}</button>`; }
  function Ring({ value, label }) { const r = 34, c = 2 * Math.PI * r; return html`<div className="ring"><svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r=${r} className="ring-bg" /><circle cx="44" cy="44" r=${r} className="ring-fg" strokeDasharray=${c} strokeDashoffset=${c * (1 - value)} /></svg><div><b>${label}</b><small>done</small></div></div>`; }

  function MHome() {
    const { s, commit } = useStore(); const sh = D.useShell(); const [tab, setTab] = useState('Queue');
    const total = s.appts.filter((a) => a.day === 0 && !['cancelled', 'moved'].includes(a.status)).length + s.queue.filter((q) => q.kind === 'walkin').length;
    const done = s.queue.filter((q) => q.status === 'done').length; const waiting = D.waitingFor(s); const due = D.pendingBills(s).reduce((a, q) => a + D.balanceOf(q), 0);
    const chairs = s.queue.filter((q) => q.status === 'in'); const sugg = L.suggestions(s);
    return html`<div className="m-page-home">
      <${MHeader} sub="Today" big=${[total, 'patients']} tall><div className="row gap-sm wrap"><span className="glass">${waiting.length} in queue</span><span className="glass glass-2">${money(due)} payment due</span></div><${Ring} value=${total ? done / total : 0} label=${done} /><//>
      <div className="m-body m-overlap"><${MSearch} />
        ${sugg.length > 0 && html`<button type="button" className="m-ai" onClick=${() => sh.open('ai')}><span className="tile tile-lime"><${Icon} name="sparkles" size=${18} /></span><div className="grow left"><b>Flow AI · ${sugg.length} need your OK</b><small>${sugg[0].title}</small></div><${Icon} name="chevronright" size=${18} /></button>`}
        <${P.DelayBanner} compact />
        ${chairs.length > 0 && html`<div className="m-snap">${chairs.map((q) => { const o = D.overBy(s, q); return html`<article key=${q.token} className="m-chair"><div className="row gap-sm"><span className=${cx('chip', o >= s.settings.softDelay ? 'chip-err' : 'chip-lime')}><i className="chip-dot"></i>${o >= s.settings.softDelay ? `+${o} min late` : 'In treatment'}</span><div className="grow"></div><span className="glass">${doc(s, q.doctorId).chair}</span></div>
          <h3>${pat(s, q.patientId).name}</h3><small>ID : ${q.patientId} · ${q.treatment}</small><div className="row gap-sm"><small className="grow row gap-xs"><${Icon} name="clock" size=${14} />Started ${fmt(q.startedAt)} · ${doc(s, q.doctorId).short}</small>
          <button type="button" className="pill-lime" onClick=${() => commit((n) => ops.markDone(n, q.token), `${pat(s, q.patientId).name}'s treatment done · moved to billing`)}><${Icon} name="check" size=${16} />Mark done</button></div></article>`; })}</div>`}
        <div className="row"><h3 className="grow">Up next</h3><${Seg} items=${['Queue', 'Doctors']} value=${tab} onChange=${setTab} className="seg-lime" /></div>
        ${tab === 'Queue' ? html`<div className="m-list">${waiting.slice(0, 6).map((q, i) => { const busy = D.inChair(s, q.doctorId); return html`<div key=${q.token} className="m-row"><span className=${cx('m-tok', q.urgency !== 'routine' && 'urgent')}>${q.token.replace('T-', '')}</span><div className="grow left"><b>${pat(s, q.patientId).name}</b><small>ID : ${q.patientId} · ${doc(s, q.doctorId).short}</small></div><button type="button" className="pill-out" disabled=${!!busy} onClick=${() => commit((n) => ops.callIn(n, q.token), `${q.token} called in to ${doc(s, q.doctorId).short}`)}>${busy ? 'Busy' : 'Call in'}</button></div>`; })}${!waiting.length && html`<${Empty} title="Nobody waiting" />`}</div>`
          : html`<div className="m-list">${s.doctors.map((d) => { const st = D.doctorStatus(s, d); return html`<div key=${d.id} className="m-row"><${Avatar} name=${d.name} size=${42} tone=${d.tone} /><div className="grow left"><b>${d.name}</b><small>${d.role}</small></div><span className="right"><${Chip} tone=${st.tone} dot>${st.label}<//><small className="muted block">${st.note}</small></span></div>`; })}</div>`}
      </div></div>`;
  }
  function MQueue() {
    const { s } = useStore(); const w = D.waitingFor(s); const avg = w.length ? Math.round(w.reduce((a, q) => a + s.now - q.arrivedAt, 0) / w.length) : 0;
    return html`<div><${MHeader} sub="Live queue" big=${[s.queue.filter((q) => ['waiting', 'in', 'billing'].includes(q.status)).length, 'in clinic']}><div className="row gap-sm"><span className="glass">${w.length} waiting</span><span className="glass glass-2">Avg wait ${avg} min</span></div><//>
      <div className="m-body"><${P.LiveQueue} mobile /></div></div>`;
  }
  function MBilling() {
    const { s } = useStore(); const sh = D.useShell(); const [t, setT] = useState('Due'); const bills = D.pendingBills(s);
    return html`<div><${MHeader} sub="Collected today" big=${[money(D.collected(s)), '']}><div className="row gap-sm"><span className="glass">${s.payments.length} receipts</span><span className="glass glass-2">${bills.length} balances due</span></div><//>
      <div className="m-body"><${Seg} items=${[`Due`, 'Paid today']} value=${t} onChange=${setT} className="seg-lime seg-fill" />
        ${t === 'Due' ? html`<div className="stack">${bills.map((q) => { const p = pat(s, q.patientId); return html`<article key=${q.token} className="card"><div className="row gap-sm"><${Avatar} name=${p.name} size=${44} /><div className="grow left"><b>${p.name} · ${q.token}</b><small className="muted">Treatment done · ${doc(s, q.doctorId).short}</small></div></div>
          ${q.charges.map((c, i) => html`<div key=${i} className="kv"><span>${c.label}</span><b>${money(c.amount)}</b></div>`)}<div className="kv total"><span>Balance</span><b className="err">${money(D.balanceOf(q))}</b></div>
          <${Btn} v="primary" size="lg" full icon="rupee" onClick=${() => sh.open('collect', { token: q.token })}>Collect ${money(D.balanceOf(q))}</${Btn}></article>`; })}${!bills.length && html`<${Empty} title="No balances due" />`}</div>`
          : html`<div className="m-list">${s.payments.map((p) => html`<div key=${p.id} className="m-row"><span className="tile"><${Icon} name="receipt" size=${18} /></span><div className="grow left"><b>${pat(s, p.patientId).name}</b><small>${p.id} · ${p.type} · ${p.method} · ${fmt(p.time)}</small></div><b>${money(p.amount)}</b></div>`)}</div>`}</div></div>`;
  }
  const MTITLE = { appointments: 'Appointments', patients: 'Patients', doctors: 'Doctors calendar', followups: 'Follow-ups', enquiries: 'Enquiries', messages: 'Messages', notifications: 'Notifications', transactions: 'Transactions', 'clinic-settings': 'Settings', overview: 'Overview', account: 'Account' };
  function MPage({ route }) {
    const m = { appointments: P.Appointments, patients: P.Patients, doctors: P.Doctors, followups: P.Followups, enquiries: P.Enquiries, messages: P.Messages, notifications: P.Notifications, transactions: P.Transactions, 'clinic-settings': P.ClinicSettings, overview: P.Overview, account: window.DFA && window.DFA.Account };
    const C = m[route.page] || P.Overview;
    return html`<div><${MHeader} sub=${route.page === 'patients' && route.id ? 'Patient' : 'DentFlow'} title=${MTITLE[route.page]} /><div className="m-body mobile-page"><${C} id=${route.id} mobile key=${route.page} /></div></div>`;
  }
  function MobileApp({ route, go, open, menu, setMenu }) {
    const tab = { overview: 'home', queue: 'queue', billing: 'billing', patients: 'patients' }[route.page];
    const body = route.page === 'overview' ? html`<${MHome} />` : route.page === 'queue' ? html`<${MQueue} />` : route.page === 'billing' ? html`<${MBilling} />` : html`<${MPage} route=${route} />`;
    const { s } = useStore(); const b = badges(s); const shx = D.useShell();
    return html`<div className="mob"><div className="m-scroll">${body}</div>
      <nav className="m-nav"><div className="m-tabs">${[['overview', 'home', 'Home'], ['queue', 'users', 'Queue'], ['billing', 'rupee', 'Billing'], ['patients', 'pulse', 'Records']].map(([k, ic, l]) => html`<button type="button" key=${k} aria-label=${l} className=${cx('m-tab', (tab === (k === 'overview' ? 'home' : k)) && 'on')} onClick=${() => go(k)}><${Icon} name=${ic} size=${24} /></button>`)}</div>
        <button type="button" className="m-fab" aria-label="Quick add" onClick=${() => open('quick')}><${Icon} name="addcircle" size=${30} /></button></nav>
      ${menu && html`<div className="overlay overlay-m" onMouseDown=${(e) => e.target === e.currentTarget && setMenu(false)}><div className="drawer sheet sheet-menu"><header className="drawer-head"><div className="grow"><h2>Menu</h2></div><${IconBtn} icon="x" title="Close" v="soft" onClick=${() => setMenu(false)} /></header><div className="drawer-body">
        ${[['appointments', 'calendar', 'Appointments'], ['doctors', 'userid', 'Doctors calendar'], ['followups', 'checklist', 'Follow-ups', b.followups], ['enquiries', 'chat', 'Enquiries', b.enquiries], ['messages', 'chatmoney', 'Messages', b.messages], ['transactions', 'transfer', 'Transactions'], ['notifications', 'bell', 'Notifications', b.notifications], ['clinic-settings', 'settings', 'Settings']].map(([k, ic, l, n]) => html`<button type="button" key=${k} className="quick-item" onClick=${() => { setMenu(false); go(k); }}><span className="tile"><${Icon} name=${ic} size=${20} /></span><b className="grow left">${l}</b>${n ? html`<i className="nbadge">${n}</i>` : null}<${Icon} name="chevronright" size=${18} className="muted" /></button>`)}
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); go('account'); }}><span className="tile"><${Icon} name="userid" size=${20} /></span><b className="grow left">Account settings</b><${Icon} name="chevronright" size=${18} className="muted" /></button>
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); shx.replay(); }}><span className="tile"><${Icon} name="checklist" size=${20} /></span><b className="grow left">Replay setup guide</b><${Icon} name="chevronright" size=${18} className="muted" /></button>
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); shx.logout(); }}><span className="tile tile-err"><${Icon} name="logout" size=${20} /></span><b className="grow left err">Log out</b></button>
        <button type="button" className="quick-item" onClick=${() => { setMenu(false); open('ai'); }}><span className="tile tile-lime"><${Icon} name="sparkles" size=${20} /></span><b className="grow left">Ask Flow AI</b><${Icon} name="chevronright" size=${18} className="muted" /></button></div></div></div>`}</div>`;
  }

  /* ---------------- root ---------------- */
  const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
  const readOnboard = () => { if (location.hash === '#onboarding') return true; try { return !localStorage.getItem('dentflow-onboarded-v3'); } catch (e) { return true; } };
  const readOut = () => { try { return localStorage.getItem('dentflow-signed-out') === '1'; } catch (e) { return false; } };
  const readMode = () => { try { return localStorage.getItem('dentflow-mode') || 'auto'; } catch (e) { return 'auto'; } };
  function Root() {
    const [route, go] = useRoute();
    const [overlay, setOverlay] = useState(null); const [menu, setMenu] = useState(false);
    /* Flo loading screen: plays when the app opens and again right after sign-in, so the order is loading → onboarding → dashboard */
    const [intro, setIntro] = useState(true); const introT = useRef();
    const playIntro = useCallback(() => { setIntro(true); clearTimeout(introT.current); introT.current = setTimeout(() => setIntro(false), 1800); }, []);
    useEffect(() => { playIntro(); return () => clearTimeout(introT.current); }, []);
    const [mode, setModeS] = useState(readMode); const [onboard, setOnboard] = useState(readOnboard); const [out, setOut] = useState(DB ? false : readOut); const [checking, setChecking] = useState(!!DB); const [wide, setWide] = useState(window.innerWidth >= 900);
    const st = useStore();
    /* Supabase: restore the session, load the profile, decide login / onboarding / app */
    const lastUid = useRef(null);
    const hydrate = useCallback(async (session) => {
      if (!session) { lastUid.current = null; setOut(true); setChecking(false); return; }
      if (lastUid.current === session.user.id) return; lastUid.current = session.user.id;
      try {
        const p = await DB.loadProfile();
        if (p) st.set((x) => ({ ...x, user: { ...x.user, id: p.id, name: p.full_name || p.email.split('@')[0], email: p.email, role: p.role, phone: p.phone || '', photo: p.avatar_url || null }, clinic: p.clinic ? { ...x.clinic, id: p.clinic.id, name: p.clinic.name } : x.clinic }));
        setOnboard(location.hash === '#onboarding' || !(p && p.onboarded_at)); setOut(false);
      } catch (e) { st.toast(DB.friendly(e)); setOut(true); }
      setChecking(false);
    }, [st.set, st.toast]);
    useEffect(() => {
      if (!DB) return;
      DB.auth.session().then(hydrate);
      const sub = DB.auth.onChange((ev, session) => { if (ev === 'SIGNED_IN') hydrate(session); if (ev === 'SIGNED_OUT') { lastUid.current = null; setOut(true); setChecking(false); } });
      return () => sub.unsubscribe();
    }, [hydrate]);
    const wasOut = useRef(out); useEffect(() => { if (wasOut.current && !out) playIntro(); wasOut.current = out; }, [out]);
    useEffect(() => { const f = () => setWide(window.innerWidth >= 900); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    const setMode = (m) => { setModeS(m); try { localStorage.setItem('dentflow-mode', m); } catch (e) {} };
    const mobile = !wide || mode === 'mobile';
    const open = useCallback((flow, props = {}) => setOverlay({ flow, props, key: D.uid() }), []);
    const close = useCallback(() => setOverlay(null), []);
    useEffect(() => { const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open('search'); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open]);
    const replay = useCallback(() => { setOverlay(null); setMenu(false); setOnboard(true); }, []);
    const finish = useCallback((name) => { if (DB) DB.finishOnboarding().catch((e) => st.toast(DB.friendly(e))); try { localStorage.setItem('dentflow-onboarded-v3', '1'); } catch (e) {} setOnboard(false); go('overview'); st.toast(name ? `Welcome to DentFlow, ${name}! Flow AI is in the top bar if you need it.` : 'Welcome to DentFlow!', { ms: 6000 }); }, [go, st.toast]);
    const logout = useCallback(() => { setOverlay(null); setMenu(false); if (DB) DB.auth.signOut(); try { localStorage.setItem('dentflow-signed-out', '1'); } catch (e) {} setOut(true); }, []);
    const signIn = useCallback(() => { if (DB) return; try { localStorage.removeItem('dentflow-signed-out'); } catch (e) {} setOut(false); go('overview'); st.toast(`Welcome back, ${st.s.user.name.split(' ')[0]}!`); }, [go, st.toast, st.s.user.name]);
    /* dentflow-mocha.vercel.app/#onboarding: preview the onboarding without signing in (nothing is saved) */
    const [preview, setPreview] = useState(() => location.hash === '#onboarding');
    useEffect(() => { const f = () => setPreview(location.hash === '#onboarding'); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
    const endPreview = useCallback(() => { history.replaceState(null, '', location.pathname + location.search); setPreview(false); st.toast('That was a preview. Sign in or create an account to start for real.', { ms: 6000 }); }, [st.toast]);
    const shell = useMemo(() => ({ mobile, route, go: (p, id) => { setOverlay(null); go(p, id); }, open, close, overlay, toast: st.toast, setMenu, replay, logout }), [mobile, route, go, open, close, overlay, st.toast, replay, logout]);
    const app = (checking || intro) ? (D.FloLoading ? html`<${D.FloLoading} />` : html`<div className="boot">Loading your clinic…</div>`) : out && preview && window.DFO ? html`<${window.DFO.Onboarding} mobile=${mobile} preview onDone=${endPreview} />` : out && window.DFA ? html`<${window.DFA.Login} mobile=${mobile} onSignIn=${signIn} />` : onboard && window.DFO ? html`<${window.DFO.Onboarding} mobile=${mobile} onDone=${finish} />` : mobile ? html`<${MobileApp} route=${route} go=${shell.go} open=${open} menu=${menu} setMenu=${setMenu} />` : html`<${DesktopApp} route=${route} go=${shell.go} open=${open} />`;
    return html`<${Shell.Provider} value=${shell}>
      ${mobile && wide ? html`<div className="phone-stage"><div className="phone-intro"><h2>DentFlow mobile</h2><p>The receptionist app for the floor: live queue, check-ins, billing and Flow AI, sharing the same data as the desktop.</p></div><div className="phone">${app}<${F.OverlayHost} /><${Toasts} /></div></div>` : html`${app}<${F.OverlayHost} /><${Toasts} />`}
      ${wide && html`<div className="mode-switch" role="group" aria-label="View"><button type="button" className=${cx(!mobile && 'on')} onClick=${() => setMode('desktop')}><${Icon} name="monitor" size=${16} />Desktop</button><button type="button" className=${cx(mobile && 'on')} onClick=${() => setMode('mobile')}><${Icon} name="smartphone" size=${16} />Mobile</button></div>`}
    <//>`;
  }

  /* onboarding.js is loaded first so the welcome flow can show; the app still starts if it fails */
  const boot = () => ReactDOM.createRoot(document.getElementById('root')).render(html`<${D.StoreProvider}><${Root} /><//>`);
  const load = (files) => { if (!files.length) return boot(); const sc = document.createElement('script'); sc.src = files[0]; sc.onload = sc.onerror = () => load(files.slice(1)); document.head.appendChild(sc); };
  load(['onboarding.js', 'account.js']);
})();
