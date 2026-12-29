/* DentFlow account: sign-in screen (shown after logging out) and the Account settings page. */
(function () {
  const D = window.DF;
  const { html, useState, useRef, Icon, Avatar, Btn, Toggle, Seg, cx, useStore, useShell } = D;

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

  /* ---------- sign-in (shown after Log out, for people who already finished setup) ---------- */
  const lgcss = `
.lg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:16px;padding:16px;overflow:auto}
.lg-card{background:#fff;border-radius:28px;display:flex;flex-direction:column;padding:36px clamp(28px,5vw,72px)}
.lg-form{width:100%;max-width:420px;margin:auto;display:flex;flex-direction:column;animation:lgin .5s cubic-bezier(.2,.8,.2,1) both}
.lg-form h1{font-size:36px;line-height:1.1;font-weight:800;letter-spacing:-.03em;margin:22px 0 8px}.lg-form h1 em{font-style:normal;color:#2D9F54}
.lg-sub{color:var(--ob-mu);font-size:15px;margin-bottom:28px}
.lg-form label{display:block;margin-bottom:16px}
.lg-row{display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:-4px 0 20px;color:var(--ob-mu)}
.lg-row .ob-link{font-weight:700}
.lg-err{color:#C2362F;font-size:13px;font-weight:600;margin:-6px 0 14px;animation:lgshake .35s}
.lg-info{color:#1F8E45;font-size:13px;font-weight:600;margin:-6px 0 14px}
.lg-join{margin-top:12px;animation:lgin .35s both}
.lg-new{margin-top:22px;text-align:center;font-size:13.5px;color:var(--ob-mu)}.lg-new .ob-link{font-weight:700}
.lg-art{position:relative;overflow:hidden;border-radius:28px;display:grid;place-items:center;background:radial-gradient(55% 50% at 70% 25%,rgba(214,245,170,.9) 0%,transparent 70%),radial-gradient(50% 50% at 20% 85%,rgba(198,240,122,.35) 0%,transparent 70%),linear-gradient(160deg,#F7FBF3 0%,#E7F1E2 100%)}
.lg-mid{position:relative;display:grid;place-items:center;text-align:center}
.lg-orbw{position:relative;width:150px;height:150px}.lg-orbw .al-aura{left:-50px;top:-50px;z-index:0}.lg-orbw .ob-orb{position:relative;z-index:1;width:150px;height:150px;display:block}.lg-mid h2,.lg-mid p{position:relative;z-index:1}
.lg-mid h2{margin-top:34px;font-size:28px;font-weight:800;letter-spacing:-.02em}.lg-mid p{color:var(--ob-mu);margin-top:6px;font-size:15px}
.lg-chip{position:absolute;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:18px;background:rgba(255,255,255,.85);backdrop-filter:blur(10px);box-shadow:0 18px 40px -24px rgba(20,60,20,.5);animation:alfloat 4s ease-in-out infinite}
.lg-chip i{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#E6F6DC;color:#1F8E45}
.lg-chip b{display:block;font-size:13.5px}.lg-chip small{display:block;color:var(--ob-mu);font-size:12px}
.ob.lg .ob-btn{width:100%}
@keyframes lgin{from{opacity:0;transform:translateY(10px)}}
@keyframes lgshake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.lg.m{grid-template-columns:1fr;padding:0}.lg.m .lg-card{border-radius:0;padding:28px 20px}
`;
  { const el = document.createElement('style'); el.textContent = lgcss; document.head.appendChild(el); }
  const GG = (z = 19) => html`<svg width=${z} height=${z} viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;

  function Login({ mobile, onSignIn, onJoin }) {
    const { s } = useStore();
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const [email, setEmail] = useState(s.user.email || ''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
    const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(''); const [ek, setEk] = useState(0);
    const bad = (m) => { setErr(m); setEk((k) => k + 1); setBusy(''); };
    const [noAcct, setNoAcct] = useState(false);
    const phash = (x) => { let h = 2166136261; for (const c of String(x)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
    const local = () => { try { return JSON.parse(localStorage.getItem('dentflow-acct') || 'null'); } catch (e) { return null; } };
    /* is there an account for this email on this device? true / false / null (unknown) */
    const checkLocal = (em) => { const a = local(); if (a) return a.email === em ? (a.h === phash(pw) ? 'ok' : 'badpw') : 'none';
      let has = false; try { has = localStorage.getItem('dentflow-has-account') === '1'; } catch (e) {} return has && em === String(s.user.email || '').toLowerCase() ? 'ok' : 'none'; };
    const none = () => { setNoAcct(true); bad('You don’t have a DentFlow account with this email yet. Join with your clinic invite to set one up.'); };
    const go = (e) => { e && e.preventDefault(); setInfo(''); setNoAcct(false);
      const em = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(em)) return bad('Enter your work email.');
      if (pw.length < 4) return bad('Enter your password.');
      setErr(''); setBusy('pw');
      const viaLocal = () => { const r = checkLocal(em); if (r === 'ok') return setTimeout(onSignIn, 500); if (r === 'badpw') return bad('That password isn’t right. Try again or tap Forgot password.'); none(); };
      if (!DB) return viaLocal();
      DB.auth.signIn(em, pw).catch((x) => { const m = String((x && x.message) || '').toLowerCase();
        if (/invalid login|invalid credentials|user not found|not confirmed/.test(m)) return viaLocal();
        bad(DB.friendly(x)); }); };
    const google = () => { setErr(''); setNoAcct(false); setBusy('g'); try { localStorage.setItem('dentflow-login-google', '1'); } catch (e) {} if (!DB) { setTimeout(onSignIn, 600); return; } DB.auth.google().catch((x) => bad(DB.friendly(x))); };
    const forgot = () => { if (!/^\S+@\S+\.\S+$/.test(email.trim())) return bad('Enter your email first, then tap Forgot password.'); if (!DB) { setErr(''); setInfo('A reset link would go to ' + email + '.'); return; } DB.auth.reset(email).then(() => { setErr(''); setInfo('Reset link sent to ' + email + '.'); }).catch((x) => bad(DB.friendly(x))); };
    const ic = (n, z = 16) => html`<${Icon} name=${n} size=${z} />`;
    return html`<div className=${cx('ob lg', mobile && 'm')}>
      <div className="lg-card"><${D.Logo} size=${28} />
        <form className="lg-form" onSubmit=${go} noValidate>
          <h1>Welcome <em>back</em>${s.user.name ? `, ${s.user.name.split(' ')[0]}` : ''}</h1>
          <div className="lg-sub">Sign in to your front desk at ${s.clinic.name}.</div>
          <button type="button" className="ob-btn ob-wht" onClick=${google} disabled=${!!busy}>${busy === 'g' ? html`<span className="ob-spin"></span>Opening Google…` : html`${GG(19)}Continue with Google`}</button>
          <div className="ob-or">or</div>
          <label><div className="ob-lab">Work email</div><div className="ob-inp"><input id="lg-email" type="email" autoComplete="email" value=${email} onInput=${(e) => setEmail(e.target.value)} placeholder="you@clinic.com" /></div></label>
          <label><div className="ob-lab">Password</div><div className="ob-inp"><input id="lg-pw" type=${show ? 'text' : 'password'} autoComplete="current-password" value=${pw} onInput=${(e) => setPw(e.target.value)} placeholder="Your password" /><button type="button" className="eye" aria-label=${show ? 'Hide password' : 'Show password'} onClick=${() => setShow(!show)}>${ic(show ? 'eyeoff' : 'eye', 17)}</button></div></label>
          <div className="lg-row"><span></span><button type="button" className="ob-link" onClick=${forgot}>Forgot password?</button></div>
          ${err && html`<div key=${ek} className="lg-err" role="alert">${err}</div>`}${info && html`<div className="lg-info" role="status">${info}</div>`}
          <button type="submit" className="ob-btn ob-blk" disabled=${!!busy}>${busy === 'pw' ? html`<span className="ob-spin"></span>Signing in…` : html`Sign in<span className="arr">${ic('arrowright', 14)}</span>`}</button>
          ${noAcct ? html`<button type="button" className="ob-btn ob-wht lg-join" onClick=${onJoin}>Set up my account<span className="arr">${ic('arrowright', 14)}</span></button>` : html`<div className="lg-new">New to the clinic? <button type="button" className="ob-link" onClick=${onJoin}>Join with your invite</button></div>`}
        </form></div>
      ${!mobile && html`<div className="lg-art" aria-hidden="true">
        <div className="lg-chip" style=${{ top: '17%', left: '10%' }}><i>${ic('users')}</i><span><b>Today’s queue is ready</b><small>Flow lined it up overnight</small></span></div>
        <div className="lg-chip" style=${{ top: '30%', right: '8%', animationDelay: '1.2s' }}><i>${ic('clock')}</i><span><b>Wait times set</b><small>From each doctor’s pace</small></span></div>
        <div className="lg-chip" style=${{ bottom: '18%', left: '14%', animationDelay: '.6s' }}><i>${ic('sparkles')}</i><span><b>“Fill the 12:30 gap?”</b><small>Flow AI · needs your OK</small></span></div>
        <div className="lg-mid"><span className="lg-orbw"><span className="al-aura"></span><span className="ob-orb"></span></span><h2>Your front desk, calmer.</h2><p>Queue, bookings and billing, with Flow AI beside you.</p></div></div>`}
    </div>`;
  }

  /* ---------- Account settings ---------- */
  function Account({ mobile }) {
    const { s, set } = useStore(); const sh = useShell();
    const [v, setV] = useState({ name: s.user.name, phone: s.user.phone || '' });
    const [n, setN] = useState(s.user.notify || { delay: true, enquiry: true, summary: false });
    const [theme, setTheme] = useState(readTheme()); const photoRef = useRef();
    const pickPhoto = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; if (!/^image\//.test(f.type) || f.size > 5e6) return sh.toast('Pick a JPG or PNG under 5 MB');
      const r = new FileReader(); r.onload = () => { set((x) => ({ ...x, user: { ...x.user, photo: r.result } })); sh.toast('Profile photo updated'); const DBx = window.DFDB && window.DFDB.enabled && window.DFDB; if (DBx) DBx.auth.session().then((ss) => ss && DBx.saveProfile({ name: v.name, phone: v.phone, photo: r.result }).catch(() => {})); }; r.readAsDataURL(f); };
    const dirty = v.name !== s.user.name || v.phone !== (s.user.phone || '') || JSON.stringify(n) !== JSON.stringify(s.user.notify || { delay: true, enquiry: true, summary: false });
    const save = () => { if (v.name.trim().length < 2) return; set((x) => ({ ...x, user: { ...x.user, name: v.name.trim(), phone: v.phone, notify: n } })); sh.toast('Account settings saved'); };
    const pickTheme = (t) => { setTheme(t); applyTheme(t); try { localStorage.setItem('dentflow-theme', t); } catch (e) {} };
    const locked = (icon, label, value) => html`<div className="acct-field"><span>${label}</span><div className="acct-lock" title="Set by your clinic admin"><${Icon} name=${icon} size=${18} /><span className="grow">${value}</span><span className="lock-tag"><${Icon} name="lock" size=${12} />Locked</span></div></div>`;
    return html`<div className="page">
      ${!mobile && html`<div className="page-head"><div className="grow"><h1>Account settings</h1><p>Your profile, notifications and sign-in.</p></div><${Btn} v="primary" icon="check" disabled=${!dirty} onClick=${save}>Save changes</${Btn}></div>`}
      <div className="acct">
        <div className="stack">
          <section className="card"><div className="acct-head"><${Avatar} name=${v.name} photo=${s.user.photo} size=${64} tone="warm" /><div className="left grow"><b className="h3">${v.name}</b><small className="muted">${s.user.role} · ${s.clinic.name}</small></div>
              <input ref=${photoRef} type="file" accept="image/*" hidden onChange=${pickPhoto} /><${Btn} size="sm" icon="camera" onClick=${() => photoRef.current.click()}>${s.user.photo ? 'Change photo' : 'Add photo'}</${Btn}>${s.user.photo && html`<${Btn} size="sm" v="ghost" onClick=${() => { set((x) => ({ ...x, user: { ...x.user, photo: null } })); sh.toast('Photo removed'); }}>Remove</${Btn}>`}</div>
            <label className="acct-field"><span>Full name</span><input id="ac-name" value=${v.name} onInput=${(e) => setV({ ...v, name: e.target.value })} /></label>
            <label className="acct-field"><span>Mobile number</span><input id="ac-phone" inputMode="numeric" value=${v.phone} placeholder="Enter your mobile number" onInput=${(e) => setV({ ...v, phone: e.target.value.replace(/[^\d ]/g, '').slice(0, 11) })} /></label>
            ${locked('userid', 'Role', s.user.role)}${locked('chat', 'Work email', s.user.email)}
            <small className="muted row gap-xs"><${Icon} name="lock" size=${14} />Role and email are set by your clinic manager.<button type="button" className="link-btn" onClick=${() => sh.dialog && sh.dialog('email')}>Request an email change</button></small>
            ${mobile && html`<${Btn} v="primary" icon="check" full disabled=${!dirty} onClick=${save}>Save changes</${Btn}>`}</section>
        </div>
        <div className="stack">
          <section className="card"><header className="card-head"><h3>Notifications</h3></header>
            ${[['delay', 'Doctor running late', 'When a treatment goes over its average time'], ['enquiry', 'New enquiries', 'WhatsApp, Instagram and website leads'], ['summary', 'Daily summary', 'A short recap at closing time']].map(([k, a, b]) => html`<div key=${k} className="kv"><span><b>${a}</b><small className="muted block">${b}</small></span><${Toggle} id=${'nt-' + k} on=${n[k]} label=${a} onChange=${(x) => setN({ ...n, [k]: x })} /></div>`)}</section>
          <section className="card"><header className="card-head"><h3>Appearance</h3></header><${Seg} items=${['System', 'Light', 'Dark']} value=${theme} onChange=${pickTheme} size="sm" className="seg-fill" /></section>
          <section className="card"><header className="card-head"><h3>Sign-in & security</h3></header>
            <div className="kv"><span><b>Password</b><small className="muted block">We email you a secure link to set a new one</small></span><${Btn} size="sm" onClick=${() => { const DBx = window.DFDB && window.DFDB.enabled && window.DFDB; if (!DBx) return sh.toast('Sign in with your clinic account to change your password'); DBx.auth.session().then((ss) => { if (!ss) return sh.toast('Sign in with your clinic account to change your password'); return DBx.auth.reset(ss.user.email || s.user.email).then(() => sh.toast('Password link sent to ' + (ss.user.email || s.user.email))); }).catch((e) => sh.toast(DBx.friendly ? DBx.friendly(e) : 'Couldn’t send the link. Try again.')); }}>Change</${Btn}></div>
            <div className="kv"><span><b>This device</b><small className="muted block">Signed in now</small></span><span className="chip chip-ok"><i className="chip-dot"></i>Active</span></div>
            <${Btn} v="danger" icon="logout" full onClick=${sh.logout}>Log out</${Btn}></section>
          <section className="card acct-del"><header className="row gap-sm"><span className="acct-del-ic"><${Icon} name="trash" size=${18} /></span><div className="grow left"><h3>Delete account</h3><small>Removes your profile, sign-in and your data for good. This can’t be undone.</small></div></header>
            <button type="button" className="btn btn-del-line" onClick=${() => sh.delAcct && sh.delAcct()}><${Icon} name="trash" size=${16} />Delete my account</button></section>
        </div></div></div>`;
  }

  window.DFA = { Login, Account };
})();
