/* DentFlow account: sign-in screen (shown after logging out) and the Account settings page. */
(function () {
  const D = window.DF;
  const { html, useState, Icon, Avatar, Btn, Toggle, Seg, cx, useStore, useShell } = D;

  /* theme preference: System / Light / Dark, remembered in this browser */
  const applyTheme = (t) => { const r = document.documentElement; if (t === 'Light') r.setAttribute('data-theme', 'light'); else if (t === 'Dark') r.setAttribute('data-theme', 'dark'); else r.removeAttribute('data-theme'); };
  const readTheme = () => { try { return localStorage.getItem('dentflow-theme') || 'Light'; } catch (e) { return 'System'; } };
  applyTheme(readTheme());

  const css = `
.auth { height: 100%; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 16px; padding: 16px; }
.auth-card { backdrop-filter: blur(20px); background: var(--glass-strong) !important; display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: 48px clamp(24px, 6vw, 88px); border-radius: 28px; background: var(--surface); border: 1px solid var(--card-border); box-shadow: var(--shadow); }
.auth-logo { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 700; letter-spacing: -.01em; margin-bottom: 18px; }
.auth-logo i { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; background: var(--blue); color: var(--on-primary); }
.auth-logo em { font-style: normal; font-weight: 400; }
.auth-orb { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; background: #141519; color: var(--lime); box-shadow: 0 10px 24px rgba(20, 21, 25, .2); }
.auth-card h1 { font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.02em; }
.auth-card h1 em { font-style: normal; font-weight: 300; color: var(--muted); }
.auth-card > p { color: var(--muted); font-size: 15px; margin-top: -8px; }
.auth-google { display: flex; align-items: center; justify-content: center; gap: 10px; height: 50px; border-radius: 14px; border: 1px solid var(--border); background: var(--surface); font-weight: 700; }
.auth-google:hover { border-color: var(--text); }
.auth-or { display: flex; align-items: center; gap: 12px; color: var(--muted-2); font-size: 13px; } .auth-or::before, .auth-or::after { content: ""; flex: 1; border-top: 1px solid var(--line); }
.auth-card label { display: flex; flex-direction: column; gap: 6px; font-weight: 600; font-size: 13px; }
.auth-card input { height: 50px; border-radius: 14px !important; font-size: 15px; }
.auth-row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: var(--muted); }
.auth-row button { border: 0; background: transparent; color: var(--text); font-weight: 700; padding: 0; }
.auth-go { height: 52px; border: 0; border-radius: 14px; background: var(--blue); color: var(--on-primary); font-size: 16px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 10px; }
.auth-go:disabled { opacity: .45; }
.auth-err { color: var(--err); font-size: 13px; font-weight: 600; }
.auth-art { position: relative; overflow: hidden; border-radius: 28px; display: grid; place-items: center;
  background: radial-gradient(60% 55% at 72% 28%, rgba(232, 245, 190, .95) 0%, transparent 70%), radial-gradient(60% 60% at 20% 80%, #E2E9F6 0%, transparent 70%), linear-gradient(160deg, #FFFFFF 0%, #EEF0F3 100%); border: 1px solid rgba(255, 255, 255, .95); }
.auth-art .big-orb { width: 120px; height: 120px; border-radius: 34px; display: grid; place-items: center; background: #141519; color: var(--lime); box-shadow: 0 30px 60px rgba(20, 21, 25, .25); animation: authFloat 5s ease-in-out infinite; }
.auth-art h2 { margin-top: 26px; font-size: 30px; font-weight: 700; letter-spacing: -.02em; color: #141416; text-align: center; }
.auth-art p { margin-top: 6px; color: #55555D; text-align: center; }
.auth-float { position: absolute; display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 16px; background: rgba(255, 255, 255, .86); backdrop-filter: blur(8px); box-shadow: 0 10px 30px rgba(20, 20, 30, .08); font-size: 13px; color: #141416; animation: authFloat 6s ease-in-out infinite; }
.auth-float small { display: block; color: #6A6A72; }
.auth-float i { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; }
@keyframes authFloat { 50% { transform: translateY(-8px); } }
.auth.m { grid-template-columns: 1fr; padding: 12px; } .auth.m .auth-art { display: none; } .auth.m .auth-card { padding: 32px 22px; }
/* account page */
.acct { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.acct-head { display: flex; align-items: center; gap: 16px; }
.acct-head .avatar { box-shadow: 0 0 0 4px var(--surface), 0 0 0 5px var(--card-border); }
.acct-field { display: flex; flex-direction: column; gap: 6px; } .acct-field > span { font-size: 13px; font-weight: 600; color: var(--muted); }
.acct-lock { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 12px; background: var(--surface-2); border: 1px dashed var(--border); color: var(--text-2); cursor: not-allowed; }
.acct-lock .grow { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lock-tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 99px; background: var(--surface); border: 1px solid var(--border); font-size: 11px; font-weight: 700; color: var(--muted); }
.acct .kv { padding: 6px 0; }
.mobile-page .acct { grid-template-columns: 1fr; }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- sign-in (shown after Log out) ---------- */
  function Login({ mobile, onSignIn }) {
    const { s } = useStore();
    const [email, setEmail] = useState(window.DFDB && window.DFDB.enabled ? '' : s.user.email); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const [up, setUp] = useState(false); const [info, setInfo] = useState('');
    const fail = (e) => { setBusy(false); setErr(DB.friendly(e)); };
    const go = (e) => { e && e.preventDefault(); setInfo('');
      if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Enter the email your clinic invited you with.'); return; }
      if (pw.length < (DB ? 6 : 4)) { setErr(DB ? 'Use a password with at least 6 characters.' : 'Enter your password (any 4+ characters works in this demo).'); return; }
      setErr(''); setBusy(true);
      if (!DB) { setTimeout(onSignIn, 500); return; }
      (up ? DB.auth.signUp(email, pw) : DB.auth.signIn(email, pw)).then((d) => { setBusy(false); if (up && !d.session) setInfo('Check your inbox: we sent a confirmation link to ' + email + '.'); }).catch(fail); };
    const google = () => { setErr(''); setBusy(true); if (!DB) { setTimeout(onSignIn, 500); return; } DB.auth.google().catch(fail); };
    const forgot = () => { if (!DB) { setErr('A reset link would be sent to ' + email + ' in the full product.'); return; } if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Enter your email first.'); return; } DB.auth.reset(email).then(() => { setErr(''); setInfo('Password reset link sent to ' + email + '.'); }).catch(fail); };
    return html`<div className=${cx('auth', mobile && 'm')}>
      <form className="auth-card" onSubmit=${go}>
        <div className="auth-logo"><i><${Icon} name="tooth" size=${20} /></i><span>Dent<em>flow</em></span></div>
        <span className="auth-orb"><${Icon} name="sparkles" size=${22} /></span>
        <h1>${up ? html`Create your <em>account</em>` : html`Welcome <em>back</em>`}</h1><p>${up ? 'Use the email your clinic invited you with.' : DB ? 'Sign in to your front desk.' : `Sign in to your front desk. ${s.clinic.name}.`}</p>
        <button type="button" className="auth-google" onClick=${google}><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>
        <div className="auth-or">or sign in with email</div>
        <label>Work email<input id="auth-email" type="email" autoComplete="email" value=${email} onInput=${(e) => setEmail(e.target.value)} /></label>
        <label>Password<input id="auth-pw" type="password" autoComplete=${up ? 'new-password' : 'current-password'} value=${pw} onInput=${(e) => setPw(e.target.value)} placeholder="Your password" /></label>
        ${err && html`<span className="auth-err" role="alert">${err}</span>`}${info && html`<span className="auth-info" role="status" style=${{ color: 'var(--ok, #17663A)', fontSize: 13, fontWeight: 600 }}>${info}</span>`}
        <div className="auth-row"><span>${DB ? (up ? 'Already have an account?' : 'New to DentFlow?') : 'Demo: any password with 4+ characters'}${DB && html` <button type="button" onClick=${() => { setUp(!up); setErr(''); setInfo(''); }}>${up ? 'Sign in' : 'Create account'}</button>`}</span>${!up && html`<button type="button" onClick=${forgot}>Forgot password?</button>`}</div>
        <button type="submit" className="auth-go" disabled=${busy}>${busy ? (up ? 'Creating account…' : 'Signing in…') : up ? 'Create account' : 'Sign in'}<${Icon} name="arrowright" size=${18} /></button>
      </form>
      ${!mobile && html`<div className="auth-art" aria-hidden="true">
        <div className="auth-float" style=${{ top: '16%', left: '12%' }}><i style=${{ background: '#E8EFFF', color: '#2256D6' }}><${Icon} name="users" size=${16} /></i><span><b>3 patients waiting</b><small>Avg wait 12 min</small></span></div>
        <div className="auth-float" style=${{ top: '22%', right: '10%', animationDelay: '1.2s' }}><i style=${{ background: '#DFF3E6', color: '#17663A' }}><${Icon} name="rupee" size=${16} /></i><span><b>₹4,800 collected</b><small>Today so far</small></span></div>
        <div className="auth-float" style=${{ bottom: '20%', left: '14%', animationDelay: '.6s' }}><i style=${{ background: '#141519', color: '#D4EE5E' }}><${Icon} name="sparkles" size=${16} /></i><span><b>“Fill the 12:30 gap?”</b><small>Flow AI · needs your OK</small></span></div>
        <div style=${{ display: 'grid', placeItems: 'center' }}><span className="big-orb"><${Icon} name="sparkles" size=${52} /></span><h2>Your front desk, calmer.</h2><p>Queue, bookings and billing in one place.</p></div></div>`}
    </div>`;
  }

  /* ---------- Account settings ---------- */
  function Account({ mobile }) {
    const { s, set } = useStore(); const sh = useShell();
    const [v, setV] = useState({ name: s.user.name, phone: s.user.phone || '' });
    const [n, setN] = useState(s.user.notify || { delay: true, enquiry: true, summary: false });
    const [theme, setTheme] = useState(readTheme());
    const dirty = v.name !== s.user.name || v.phone !== (s.user.phone || '') || JSON.stringify(n) !== JSON.stringify(s.user.notify || { delay: true, enquiry: true, summary: false });
    const save = () => { if (v.name.trim().length < 2) return; set((x) => ({ ...x, user: { ...x.user, name: v.name.trim(), phone: v.phone, notify: n } })); sh.toast('Account settings saved'); };
    const pickTheme = (t) => { setTheme(t); applyTheme(t); try { localStorage.setItem('dentflow-theme', t); } catch (e) {} };
    const locked = (icon, label, value) => html`<div className="acct-field"><span>${label}</span><div className="acct-lock" title="Set by your clinic admin"><${Icon} name=${icon} size=${18} /><span className="grow">${value}</span><span className="lock-tag"><${Icon} name="lock" size=${12} />Locked</span></div></div>`;
    return html`<div className="page">
      ${!mobile && html`<div className="page-head"><div className="grow"><h1>Account settings</h1><p>Your profile, notifications and sign-in.</p></div><${Btn} v="primary" icon="check" disabled=${!dirty} onClick=${save}>Save changes</${Btn}></div>`}
      <div className="acct">
        <div className="stack">
          <section className="card"><div className="acct-head"><${Avatar} name=${v.name} size=${64} tone="warm" /><div className="left grow"><b className="h3">${v.name}</b><small className="muted">${s.user.role} · ${s.clinic.name}</small></div><${Btn} size="sm" icon="upload" onClick=${() => sh.toast('Photo upload is available in the full product')}>Change photo</${Btn}></div>
            <label className="acct-field"><span>Full name</span><input id="ac-name" value=${v.name} onInput=${(e) => setV({ ...v, name: e.target.value })} /></label>
            <label className="acct-field"><span>Mobile number</span><input id="ac-phone" inputMode="numeric" value=${v.phone} placeholder="98470 12345" onInput=${(e) => setV({ ...v, phone: e.target.value.replace(/[^\d ]/g, '').slice(0, 11) })} /></label>
            ${locked('userid', 'Role', s.user.role)}${locked('chat', 'Work email', s.user.email)}
            <small className="muted row gap-xs"><${Icon} name="lock" size=${14} />Role and email are set by your clinic admin. Ask them to change these.</small>
            ${mobile && html`<${Btn} v="primary" icon="check" full disabled=${!dirty} onClick=${save}>Save changes</${Btn}>`}</section>
        </div>
        <div className="stack">
          <section className="card"><header className="card-head"><h3>Notifications</h3></header>
            ${[['delay', 'Doctor running late', 'When a treatment goes over its average time'], ['enquiry', 'New enquiries', 'WhatsApp, Instagram and website leads'], ['summary', 'Daily summary', 'A short recap at closing time']].map(([k, a, b]) => html`<div key=${k} className="kv"><span><b>${a}</b><small className="muted block">${b}</small></span><${Toggle} id=${'nt-' + k} on=${n[k]} label=${a} onChange=${(x) => setN({ ...n, [k]: x })} /></div>`)}</section>
          <section className="card"><header className="card-head"><h3>Appearance</h3></header><${Seg} items=${['System', 'Light', 'Dark']} value=${theme} onChange=${pickTheme} size="sm" className="seg-fill" /></section>
          <section className="card"><header className="card-head"><h3>Sign-in & security</h3></header>
            <div className="kv"><span><b>Password</b><small className="muted block">Last changed 3 months ago</small></span><${Btn} size="sm" onClick=${() => sh.toast('A password reset link would be emailed to ' + s.user.email)}>Change</${Btn}></div>
            <div className="kv"><span><b>This device</b><small className="muted block">Signed in now</small></span><span className="chip chip-ok"><i className="chip-dot"></i>Active</span></div>
            <${Btn} v="danger" icon="logout" full onClick=${sh.logout}>Log out</${Btn}></section>
        </div></div></div>`;
  }

  window.DFA = { Login, Account };
})();
