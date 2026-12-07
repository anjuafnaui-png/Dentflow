/* DentFlow receptionist onboarding — a conversation with Flo, the Flow AI guide.
   The receptionist answers Flo's questions (name, mobile, photo), imports patients and practises
   one booking, all inside the chat. Saves to Supabase when it is connected (window.DFDB). */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, useMemo, fmt, Icon, Avatar, cx, useStore } = D;

  /* ---------- styles: blue + lime, scoped to .fo ---------- */
  const css = `
.fo { --fo-ink: #0E1A33; --fo-ink-2: #33415C; --fo-muted: #5B6880; --fo-line: #DDE5F2; --fo-blue: #2B50E8; --fo-blue-2: #1F3FD0; --fo-blue-soft: #EAF0FF; --fo-lime: #D6FB00; --fo-lime-soft: #F3FFC2; --fo-ok: #12733A; --fo-err: #B42318;
  height: 100%; overflow: hidden; display: flex; color: var(--fo-ink); font-family: var(--font);
  background: radial-gradient(60% 55% at 85% 0%, rgba(150, 185, 255, .55) 0%, transparent 70%), radial-gradient(45% 45% at 15% 100%, rgba(214, 251, 0, .14) 0%, transparent 70%), linear-gradient(180deg, #E4ECFA 0%, #F2F6FC 100%); }
.fo b, .fo strong { font-weight: 700; color: var(--fo-ink); }
/* rail */
.fo-rail { flex: none; width: 320px; display: flex; flex-direction: column; gap: 8px; padding: 36px 28px 28px; background: rgba(255, 255, 255, .72); border-right: 1px solid rgba(255, 255, 255, .9); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
.fo-logo { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; letter-spacing: -.02em; margin-bottom: 28px; }
.fo-logo i { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; background: var(--fo-blue); color: #fff; }
.fo-steps { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; }
.fo-steps li { position: relative; display: flex; gap: 14px; padding-bottom: 26px; }
.fo-steps li:not(:last-child)::after { content: ""; position: absolute; left: 15px; top: 36px; bottom: 4px; width: 2px; border-radius: 2px; background: var(--fo-line); }
.fo-steps li.done:not(:last-child)::after { background: var(--fo-blue); }
.fo-dot { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--fo-line); background: #fff; font-weight: 800; font-size: 14px; color: var(--fo-muted); }
.fo-steps li.on .fo-dot { border-color: var(--fo-blue); background: var(--fo-blue); color: #fff; box-shadow: 0 0 0 5px rgba(43, 80, 232, .14); }
.fo-steps li.done .fo-dot { border-color: var(--fo-blue); background: var(--fo-blue-soft); color: var(--fo-blue); }
.fo-steps small { display: block; font-size: 11px; font-weight: 800; letter-spacing: .08em; color: var(--fo-muted); }
.fo-steps b { display: block; font-size: 16px; margin-top: 2px; }
.fo-steps li:not(.on):not(.done) b { color: var(--fo-muted); }
.fo-steps span.d { display: block; font-size: 13.5px; color: var(--fo-muted); margin-top: 2px; }
.fo-got { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.fo-got em { display: inline-flex; align-items: center; gap: 6px; font-style: normal; font-size: 13px; font-weight: 600; color: var(--fo-ink-2); }
.fo-got em .ic { color: var(--fo-ok); }
.fo-secure { margin-top: auto; display: flex; gap: 10px; align-items: flex-start; font-size: 13px; color: var(--fo-muted); }
/* main + chat */
.fo-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.fo-top { display: flex; align-items: center; gap: 14px; padding: 18px 28px; }
.fo-bars { display: flex; gap: 6px; } .fo-bars i { width: 36px; height: 5px; border-radius: 9px; background: rgba(14, 26, 51, .12); } .fo-bars i.on { background: var(--fo-blue); }
.fo-top > span { font-size: 14px; font-weight: 700; color: var(--fo-ink-2); }
.fo-help { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 99px; border: 1px solid rgba(14, 26, 51, .12); background: rgba(255, 255, 255, .85); font-weight: 700; color: var(--fo-ink); }
.fo-help:hover { border-color: var(--fo-ink); }
.fo-chat { flex: 1; min-height: 0; overflow-y: auto; scroll-behavior: smooth; padding: 6px 28px 18px; }
.fo-col { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.fo-hero { display: flex; align-items: center; gap: 16px; padding: 8px 0 10px; }
.fo-hero h1 { font-size: 26px; font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
.fo-hero p { font-size: 14.5px; color: var(--fo-muted); margin-top: 2px; }
.fo-hero p b { color: var(--fo-blue); }
.fo-row { display: flex; align-items: flex-end; gap: 10px; animation: foIn .32s ease both; }
.fo-row.fo-me { justify-content: flex-end; }
.fo-bub { max-width: min(560px, 86%); padding: 12px 16px; border-radius: 20px 20px 20px 6px; background: #fff; border: 1px solid rgba(14, 26, 51, .06); box-shadow: 0 6px 20px rgba(30, 50, 100, .07); font-size: 15.5px; line-height: 1.55; color: var(--fo-ink-2); }
.fo-bub small { display: block; margin-top: 4px; font-size: 13px; color: var(--fo-muted); }
.fo-row.fo-me .fo-bub { background: var(--fo-blue); border-color: transparent; color: #fff; border-radius: 20px 20px 6px 20px; font-weight: 600; box-shadow: 0 8px 22px rgba(43, 80, 232, .25); }
.fo-row.fo-me .fo-bub b { color: #fff; }
.fo-row.fo-me img { width: 120px; height: 120px; object-fit: cover; border-radius: 18px 18px 6px 18px; border: 3px solid var(--fo-blue); }
.fo-gap { width: 34px; flex: none; }
.fo-typing { display: inline-flex; gap: 5px; padding: 16px 18px; }
.fo-typing i { width: 7px; height: 7px; border-radius: 50%; background: #9AA8C2; animation: foDot 1.1s infinite; } .fo-typing i:nth-child(2) { animation-delay: .15s; } .fo-typing i:nth-child(3) { animation-delay: .3s; }
.fo-div { align-self: center; display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 99px; background: var(--fo-blue-soft); color: var(--fo-blue-2); font-size: 13px; font-weight: 700; }
/* the answer widget Flo is waiting for */
.fo-w { margin-left: 44px; padding: 18px; border-radius: 22px; background: rgba(255, 255, 255, .9); border: 1px solid #fff; box-shadow: 0 14px 40px rgba(30, 50, 100, .1); display: flex; flex-direction: column; gap: 14px; animation: foIn .35s ease both; }
.fo-w h3 { font-size: 15px; font-weight: 800; }
.fo-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 22px; border-radius: 14px; border: 0; background: var(--fo-blue); color: #fff; font-size: 15px; font-weight: 700; transition: background .15s, transform .15s; }
.fo-btn:hover:not(:disabled) { background: var(--fo-blue-2); transform: translateY(-1px); } .fo-btn:disabled { opacity: .45; cursor: not-allowed; }
.fo-btn.big { height: 54px; width: 100%; font-size: 16px; }
.fo-btn .arr { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--fo-lime); color: var(--fo-ink); }
.fo-out { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 46px; padding: 0 18px; border-radius: 14px; border: 1px solid rgba(14, 26, 51, .16); background: #fff; font-weight: 700; color: var(--fo-ink); }
.fo-out:hover { border-color: var(--fo-ink); }
.fo-link { border: 0; background: transparent; padding: 6px 4px; font-weight: 700; color: var(--fo-blue-2); text-decoration: underline; text-underline-offset: 3px; }
.fo-acts { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.fo-lock { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; border: 1.5px dashed #C8D3E6; background: #F6F8FC; color: var(--fo-ink); }
.fo-lock .k { font-size: 12.5px; color: var(--fo-muted); width: 48px; } .fo-lock b { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 99px; background: #fff; border: 1px solid var(--fo-line); font-size: 12px; font-weight: 700; color: var(--fo-ink-2); }
.fo-legal { font-size: 12.5px; color: var(--fo-muted); text-align: center; }
.fo-opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.fo-opt { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 16px; border-radius: 18px; border: 1.5px solid var(--fo-line); background: #fff; text-align: left; transition: border-color .15s, transform .15s, box-shadow .15s; }
.fo-opt:hover { border-color: var(--fo-blue); transform: translateY(-2px); box-shadow: 0 10px 24px rgba(43, 80, 232, .12); }
.fo-opt .t { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--fo-blue-soft); color: var(--fo-blue); }
.fo-opt b { font-size: 15px; } .fo-opt span { font-size: 13px; line-height: 1.45; color: var(--fo-muted); } .fo-opt em { font-style: normal; font-size: 12px; font-weight: 700; color: var(--fo-ink-2); margin-top: auto; }
.fo-pop { position: absolute; top: 12px; right: 12px; padding: 3px 9px; border-radius: 99px; background: var(--fo-lime); color: var(--fo-ink); font-size: 11px; font-weight: 800; }
.fo-drop { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px; border-radius: 18px; border: 2px dashed #BFCDE6; background: #F7F9FD; text-align: center; transition: border-color .15s, background .15s; }
.fo-drop.over { border-color: var(--fo-blue); background: var(--fo-blue-soft); }
.fo-drop b { font-size: 15px; } .fo-drop span { font-size: 13px; color: var(--fo-muted); }
.fo-in { width: 100%; height: 48px; padding: 0 14px; border-radius: 14px; border: 1.5px solid var(--fo-line); background: #fff; font: inherit; font-size: 15px; color: var(--fo-ink); }
.fo-in:focus { outline: 0; border-color: var(--fo-blue); box-shadow: 0 0 0 4px rgba(43, 80, 232, .14); }
.fo-err { font-size: 13.5px; font-weight: 700; color: var(--fo-err); }
.fo-prog { height: 8px; border-radius: 9px; background: #E3E9F5; overflow: hidden; } .fo-prog i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, var(--fo-blue), #5C7CFF); transition: width .2s; }
.fo-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .fo-stats div { padding: 12px; border-radius: 14px; background: #F4F7FC; text-align: center; } .fo-stats b { display: block; font-size: 22px; font-weight: 800; } .fo-stats small { font-size: 12.5px; color: var(--fo-muted); }
.fo-pt { display: flex; align-items: center; gap: 12px; } .fo-pt .grow b { display: block; font-size: 16px; } .fo-pt small { font-size: 13.5px; color: var(--fo-muted); }
.fo-docs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.fo-doc { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; border: 1.5px solid var(--fo-line); background: #fff; text-align: left; transition: border-color .15s, transform .15s; }
.fo-doc:hover { border-color: var(--fo-blue); transform: translateY(-1px); }
.fo-doc b { display: block; font-size: 14.5px; } .fo-doc small { display: block; font-size: 12.5px; color: var(--fo-muted); }
.fo-doc em { display: inline-flex; align-items: center; gap: 5px; margin-top: 3px; font-style: normal; font-size: 12.5px; font-weight: 700; color: var(--fo-ok); } .fo-doc em::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; } .fo-doc em.later { color: #B54708; }
.fo-slots { display: flex; flex-wrap: wrap; gap: 8px; }
.fo-slot { position: relative; height: 44px; min-width: 98px; padding: 0 14px; border-radius: 12px; border: 1.5px solid var(--fo-line); background: #fff; font-size: 14.5px; font-weight: 700; color: var(--fo-ink); }
.fo-slot:hover:not(:disabled) { border-color: var(--fo-blue); } .fo-slot:disabled { background: #F1F3F7; color: #98A2B3; text-decoration: line-through; cursor: not-allowed; }
.fo-slot.best { border-color: var(--fo-ink); background: var(--fo-lime-soft); }
.fo-slot.best::after { content: "Flo’s pick"; position: absolute; top: -9px; right: 8px; padding: 1px 7px; border-radius: 99px; background: var(--fo-lime); font-size: 10.5px; font-weight: 800; color: var(--fo-ink); }
.fo-sum { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 16px; background: #F4F7FC; }
.fo-sum div { display: flex; align-items: center; gap: 10px; font-size: 14.5px; } .fo-sum .ic { color: var(--fo-blue); } .fo-sum span { color: var(--fo-muted); width: 64px; }
.fo-note { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--fo-muted); }
/* composer */
.fo-comp { padding: 10px 28px 22px; }
.fo-comp .fo-col { gap: 10px; }
.fo-chips { display: flex; gap: 8px; flex-wrap: wrap; }
.fo-chips button { height: 34px; padding: 0 14px; border-radius: 99px; border: 1px solid rgba(14, 26, 51, .1); background: rgba(255, 255, 255, .88); font-size: 13px; font-weight: 700; color: var(--fo-ink-2); }
.fo-chips button:hover { border-color: var(--fo-blue); color: var(--fo-blue-2); }
.fo-form { display: flex; align-items: center; gap: 10px; height: 60px; padding: 0 8px 0 18px; border-radius: 20px; background: #fff; border: 1.5px solid #fff; box-shadow: 0 12px 34px rgba(30, 50, 100, .12); transition: border-color .15s, box-shadow .15s; }
.fo-form.ask { border-color: var(--fo-blue); box-shadow: 0 0 0 5px rgba(43, 80, 232, .12), 0 12px 34px rgba(30, 50, 100, .12); }
.fo-form.bad { border-color: var(--fo-err); box-shadow: 0 0 0 5px rgba(180, 35, 24, .1); animation: foShake .3s; }
.fo-form .pre { font-weight: 800; color: var(--fo-ink); padding-right: 10px; border-right: 1px solid var(--fo-line); }
.fo-form input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; font: inherit; font-size: 16px; color: var(--fo-ink); outline: 0; box-shadow: none; padding: 0; }
.fo-form input::placeholder { color: #8592AA; }
.fo-send { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; border: 0; background: var(--fo-blue); color: #fff; } .fo-send:disabled { background: #C9D3E6; }
.fo-hint { font-size: 12.5px; color: var(--fo-muted); text-align: center; }
/* Flo, the character */
.flo { position: relative; flex: none; display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #7E9BFF 0%, #3D5FF0 45%, #1F3FD0 100%); box-shadow: 0 8px 22px rgba(43, 80, 232, .35), inset 0 -4px 8px rgba(10, 20, 80, .25); }
.flo::before { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid rgba(214, 251, 0, .85); opacity: 0; }
.flo.talk::before { animation: foRing 1.2s ease-out infinite; }
.flo-face { position: relative; width: 56%; height: 44%; }
.flo-eye { position: absolute; top: 8%; width: 22%; height: 52%; border-radius: 50%; background: #fff; animation: foBlink 4.2s infinite; transition: transform .25s, height .25s, top .25s; }
.flo-eye.l { left: 14%; } .flo-eye.r { right: 14%; }
.flo-mouth { position: absolute; left: 50%; bottom: 0; width: 34%; height: 26%; transform: translateX(-50%); border: 2px solid #fff; border-top: 0; border-radius: 0 0 99px 99px; transition: all .25s; }
.flo.happy .flo-eye { height: 30%; top: 22%; border-radius: 99px 99px 0 0; }
.flo.happy .flo-mouth { height: 40%; width: 44%; background: rgba(255, 255, 255, .95); border: 0; }
.flo.think .flo-eye { transform: translate(18%, -18%); }
.flo.think .flo-mouth { width: 18%; height: 8%; border-radius: 99px; border-bottom-width: 2px; }
.flo.oops .flo-mouth { transform: translateX(-50%) rotate(180deg); bottom: -8%; }
.flo-spark { position: absolute; top: -3px; right: -3px; display: grid; place-items: center; width: 34%; height: 34%; border-radius: 50%; background: var(--fo-lime); color: var(--fo-ink); box-shadow: 0 0 0 2px #fff; }
.flo.bounce { animation: foBounce .6s ease; }
/* done */
.fo-done { flex: 1; display: grid; place-items: center; padding: 24px; position: relative; overflow: hidden; }
.fo-done-card { position: relative; z-index: 1; width: min(560px, 100%); display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 36px 32px; border-radius: 28px; background: rgba(255, 255, 255, .92); box-shadow: 0 30px 80px rgba(30, 50, 100, .16); text-align: center; }
.fo-done-card h1 { font-size: 30px; font-weight: 800; letter-spacing: -.02em; }
.fo-done-card > p { font-size: 15.5px; color: var(--fo-muted); }
.fo-done-list { width: 100%; display: flex; flex-direction: column; gap: 8px; text-align: left; margin: 6px 0; }
.fo-done-list div { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: #F4F7FC; }
.fo-done-list .ic { color: var(--fo-ok); } .fo-done-list small { display: block; color: var(--fo-muted); font-size: 13px; }
.fo-conf { position: absolute; top: -12px; width: 10px; height: 16px; border-radius: 3px; animation: foFall linear forwards; }
@keyframes foIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes foDot { 0%, 60%, 100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
@keyframes foBlink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
@keyframes foRing { from { opacity: .9; transform: scale(.95); } to { opacity: 0; transform: scale(1.25); } }
@keyframes foBounce { 0%, 100% { transform: none; } 40% { transform: translateY(-6px) scale(1.06); } 70% { transform: translateY(1px); } }
@keyframes foShake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
@keyframes foFall { to { transform: translateY(110vh) rotate(540deg); opacity: .7; } }
@media (prefers-reduced-motion: reduce) { .fo *, .fo *::before { animation: none !important; transition: none !important; } .fo-chat { scroll-behavior: auto; } }
/* mobile */
.fo.m { flex-direction: column; }
.fo.m .fo-top { padding: 14px 16px 6px; } .fo.m .fo-chat { padding: 4px 16px 12px; } .fo.m .fo-comp { padding: 8px 16px 16px; }
.fo.m .fo-hero h1 { font-size: 21px; } .fo.m .fo-w { margin-left: 0; padding: 14px; }
.fo.m .fo-opts { grid-template-columns: 1fr; } .fo.m .fo-docs { grid-template-columns: 1fr; }
.fo.m .fo-bub { font-size: 15px; max-width: 88%; } .fo.m .fo-gap { display: none; }
.fo.m .fo-help span { display: none; } .fo.m .fo-help { padding: 0 12px; }
.fo.m .fo-top > span { white-space: nowrap; font-size: 13px; } .fo.m .fo-bars i { width: 20px; } .fo.m .fo-top { gap: 10px; }
.fo.m .fo-opt { display: grid; grid-template-columns: 40px 1fr; column-gap: 12px; row-gap: 2px; padding: 12px 14px; } .fo.m .fo-opt .t { grid-row: span 3; } .fo.m .fo-opt em { margin-top: 0; } .fo.m .fo-pop { top: auto; bottom: 12px; right: 12px; }
.fo-mlogo { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 17px; }
.fo-mlogo i { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: var(--fo-blue); color: #fff; }
@media (max-width: 1100px) { .fo-rail { width: 270px; padding: 28px 20px; } }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const digits = (v) => (v || '').replace(/\D/g, '');
  const first = (n) => (n || '').trim().split(/\s+/)[0] || '';
  const phoneFmt = (p) => { const d = digits(p).slice(-10); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p; };
  /* **bold** markup inside Flo's messages */
  const rich = (t) => String(t).split(/(\*\*[^*]+\*\*)/g).map((x, i) => (/^\*\*/.test(x) ? html`<b key=${i}>${x.slice(2, -2)}</b>` : x));

  /* ---------- Flo, the Flow AI character ---------- */
  function Flo({ size = 34, mood = 'idle', talk, bounce }) {
    return html`<span className=${cx('flo', mood, talk && 'talk', bounce && 'bounce')} style=${{ width: size, height: size }} aria-hidden="true">
      <span className="flo-face"><i className="flo-eye l"></i><i className="flo-eye r"></i><i className="flo-mouth"></i></span>
      ${size >= 44 && html`<span className="flo-spark"><${Icon} name="sparkles" size=${Math.round(size * 0.2)} /></span>`}</span>`;
  }

  /* ---------- practice data from the Figma "Book a demo" design ---------- */
  const DEMO_PTS = [{ name: 'Anjali Menon', age: 34, gender: 'Female', reason: 'toothache' }, { name: 'Rajesh Kumar', age: 45, gender: 'Male', reason: 'filling check' }, { name: 'Soya Manas', age: 28, gender: 'Female', reason: 'sensitivity' }, { name: 'Faizal Rahman', age: 52, gender: 'Male', reason: 'scaling' }];
  const DEMO_DOCS = [
    { id: 'ann', name: 'Dr. Ann Joseph', short: 'Dr. Ann', role: 'General dentist', tone: 'blue', from: 570, booked: [600, 660] },
    { id: 'kuriyan', name: 'Dr. Kuriyan Jacob', short: 'Dr. Kuriyan', role: 'Orthodontist', tone: 'green', from: 570, booked: [570, 630] },
    { id: 'irene', name: 'Dr. Irene Simon', short: 'Dr. Irene', role: 'Root canal', tone: 'warm', from: 570, booked: [630, 690] },
    { id: 'rahulm', name: 'Dr. Rahul Mohan', short: 'Dr. Rahul', role: 'Implants', tone: 'lime', from: 840, booked: [870] },
  ];
  const demoSlots = (d) => Array.from({ length: 6 }, (_, i) => d.from + i * 30).map((t) => ({ t, free: !d.booked.includes(t) }));
  const tm = (t) => fmt(t).toLowerCase();

  const METHODS = [
    { id: 'scan', icon: 'camera', t: 'Scan & upload', d: 'Photos or PDFs of your paper register.', f: 'PDF, JPG, PNG', accept: '.pdf,image/*' },
    { id: 'app', icon: 'transfer', t: 'Import from another app', d: 'An export file from your old software.', f: 'CSV, XLSX', pop: true, accept: '.csv,.xlsx,.xls' },
    { id: 'link', icon: 'globe', t: 'Paste a link', d: 'A Google Sheets or Drive link.', f: 'Google Sheets' },
  ];
  const STEPS = [['Profile setup', 'Tell your team who you are.'], ['Import patients', 'Bring in the patients you already see.'], ['Book a demo', 'Practice booking with a sample patient.']];

  /* free questions the receptionist can ask Flo at any time */
  const answerFree = (text) => {
    const t = text.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
    return has('import', 'csv', 'excel', 'xlsx', 'file', 'register', 'sheet') ? 'You can import a **CSV or Excel** export, **photos or PDFs** of a paper register, or a **Google Sheets link**. I match the columns and flag duplicates by phone number.'
      : has('email', 'role', 'lock') ? 'Your **role and email** come from your clinic admin, so they are locked here. Ask your admin if either is wrong.'
      : has('phone', 'number', 'otp', 'mobile') ? 'Your mobile number is used for **OTP login** and for **alerts**, like a doctor running late. Patients never see it.'
      : has('skip', 'later') ? 'You can skip any step. Come back any time from the sidebar menu → **Replay setup guide**.'
      : has('safe', 'secure', 'privacy', 'data') ? 'Patient data is **encrypted** and stays inside your clinic. Nothing in the practice booking touches real records.'
      : has('doctor', 'slot', 'book', 'time') ? 'Pick a doctor, then a free slot. **Crossed-out** slots are already booked, and I mark the **earliest gap** for you.'
      : has('long', 'minute', 'how much') ? 'About **2 minutes**: your profile, a patient import and one practice booking.'
      : has('photo', 'picture', 'image') ? 'A photo is **optional**. Doctors see it next to your bookings, and you can add it later in Account settings.'
      : has('who are you', 'your name', 'flo') ? 'I’m **Flo**, the Flow AI assistant inside DentFlow. After setup you’ll find me in the top bar under **Ask Flow AI**.'
      : 'I can help with your **profile**, **importing patients** and **booking**. Try “What file formats work?” or “Why is my email locked?”';
  };
  const CHIPS = {
    name: ['Why do you need my name?', 'How long does this take?'], phone: ['Why do you need my number?'], photo: ['Is a photo required?'], locked: ['Why is my email locked?'],
    method: ['What file formats work?', 'Can I skip this?'], upload: ['What about duplicates?'], imported: [], doctor: ['What are crossed-out slots?'], time: ['Is this saved?'], confirm: [],
  };
  const CHIP_ANS = { 'Why do you need my name?': 'Your name shows on **every booking** you make, so doctors know who scheduled it.', 'Is a photo required?': 'No, it’s **optional**. You can add one later in Account settings.', 'What about duplicates?': 'I check **phone numbers**. Family members who share a number are kept as separate patients and linked together.', 'Is this saved?': 'No. It’s a **practice booking**, so your real schedule stays untouched.' };

  function Onboarding({ mobile, onDone }) {
    const { s, set } = useStore();
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const clinic = s.clinic.name;
    const [step, setStep] = useState(1);
    const [phase, setPhase] = useState(null); // what Flo is waiting for
    const [msgs, setMsgs] = useState([]);
    const [typing, setTyping] = useState(false);
    const [mood, setMood] = useState('idle'); const [bounce, setBounce] = useState(0);
    const [v, setV] = useState(() => ({ name: DB && s.user.name && s.user.name !== (s.user.email || '').split('@')[0] ? s.user.name : '', phone: DB ? s.user.phone || '' : '', photo: DB ? s.user.photo || null : null }));
    const [imp, setImp] = useState({ method: null, status: 'idle' });
    const [demo, setDemo] = useState({ pi: 0, doc: null, time: null });
    const [booked, setBooked] = useState(null);
    const [text, setText] = useState(''); const [bad, setBad] = useState(false);
    const chat = useRef(); const input = useRef(); const queue = useRef(Promise.resolve()); const alive = useRef(true); const ids = useRef(0);
    useEffect(() => () => { alive.current = false; }, []);

    const scrollDown = () => requestAnimationFrame(() => { const c = chat.current; if (c) c.scrollTop = c.scrollHeight; });
    useEffect(() => { scrollDown(); }, [msgs.length, typing, phase, imp.status, imp.pct, demo.doc, demo.time]);
    const add = (m) => setMsgs((x) => [...x, { id: ++ids.current, ...m }]);
    const me = (t, extra) => add({ from: 'me', text: t, ...extra });
    const happy = () => { setMood('happy'); setBounce((b) => b + 1); setTimeout(() => alive.current && setMood('idle'), 1600); };
    /* Flo "types" each line, one after another; resolves when all lines are shown */
    const say = (lines, next, m) => {
      const list = Array.isArray(lines) ? lines : [lines];
      queue.current = queue.current.then(async () => {
        for (const line of list) {
          if (!alive.current) return;
          setMood('think'); setTyping(true);
          const plain = String(typeof line === 'string' ? line : line.text);
          await new Promise((r) => setTimeout(r, Math.min(1100, 380 + plain.length * 9)));
          if (!alive.current) return;
          setTyping(false); setMood(m || 'idle');
          add({ from: 'ai', ...(typeof line === 'string' ? { text: line } : line) });
          await new Promise((r) => setTimeout(r, 160));
        }
        if (next !== undefined && alive.current) setPhase(next);
        if (m === 'happy' && alive.current) { setBounce((b) => b + 1); setTimeout(() => alive.current && setMood('idle'), 1600); }
      });
    };

    /* ---------- the script ---------- */
    const startStep = (n) => {
      setPhase(null); setStep(n);
      if (DB && n > 1) DB.setStep(n).catch(() => {});
      if (n === 1) {
        setMsgs([]);
        say([`Hi there 👋 I’m **Flo**, your setup guide.`, `You’ve been invited to join **${clinic}**. Let’s get your profile ready. It takes about a minute.`,
          v.name ? `I already have your name as **${v.name}**. Is that right? You can type a different one.` : `First, what’s your **full name**? Your team sees it on schedules and patient records.`], 'name');
      }
      if (n === 2) { setMsgs([{ id: ++ids.current, from: 'div', text: 'Profile saved' }]); say([`Nice work, **${first(v.name)}**! 🎉 Now let’s bring in the **patients you already see**, so search finds them from day one.`, `How do you keep patient records today?`], 'method', 'happy'); }
      if (n === 3) { const p = DEMO_PTS[0]; setMsgs([{ id: ++ids.current, from: 'div', text: 'Patients done' }]); say([`Last step: let’s practise **one booking**. Nothing here touches your clinic’s real records.`, { text: `**${p.name}** just called. She has a **${p.reason}**.`, card: 'patient' }, `Which **doctor** should see her?`], 'doctor'); }
    };
    useEffect(() => { startStep(1); }, []);
    useEffect(() => { if (phase === 'name' || phase === 'phone') setTimeout(() => input.current && input.current.focus(), 50); }, [phase]);

    const nameOk = (n) => n.trim().length > 1 && /[a-zA-Zഀ-ൿ]/.test(n);
    const phoneOk = (p) => { const d = digits(p).slice(-10); return d.length === 10 && /^[6-9]/.test(d); };
    const shake = () => { setBad(true); setMood('oops'); setTimeout(() => { if (alive.current) { setBad(false); setMood('idle'); } }, 700); };

    const submit = (e) => {
      e && e.preventDefault(); const t = text.trim();
      if (phase === 'name') {
        const n = t || v.name; if (!nameOk(n)) { shake(); if (t) say(`Hmm, that doesn’t look like a name. Could you type your **full name**?`, 'name', 'oops'); return; }
        setText(''); setPhase(null); me(n); setV((x) => ({ ...x, name: n.trim() }));
        say([`Lovely to meet you, **${first(n)}**! 😊`, { text: `What’s your **mobile number**?`, hint: 'I’ll use it for OTP login and delay alerts. Patients never see it.' }], 'phone', 'happy');
        return;
      }
      if (phase === 'phone') {
        const p = t || v.phone; const d = digits(p).slice(-10);
        if (!phoneOk(p)) { shake(); say(d.length === 10 ? `Indian mobile numbers start with **6, 7, 8 or 9**. Could you check it?` : `That number needs **10 digits**. Could you try again?`, 'phone', 'oops'); return; }
        setText(''); setPhase(null); me(phoneFmt(d)); setV((x) => ({ ...x, phone: d }));
        say([`Got it ✓`, `Would you like to add a **profile photo**? Doctors see it next to your bookings.`], 'photo', 'happy');
        return;
      }
      if (!t) return;
      setText(''); me(t); say(answerFree(t));
    };
    const ask = (q) => { me(q); say(CHIP_ANS[q] || answerFree(q)); };

    /* step 1 widgets */
    const photoRef = useRef();
    const pickPhoto = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > 5e6) { say(`That image is over **5 MB**. Could you pick a smaller one?`, 'photo', 'oops'); return; }
      const r = new FileReader(); r.onload = () => { setPhase(null); setV((x) => ({ ...x, photo: r.result })); me('', { img: r.result }); say(`Looking good! 📸`, 'locked-pre', 'happy'); }; r.readAsDataURL(f);
    };
    const skipPhoto = () => { setPhase(null); me('Skip for now'); say(`No problem. You can add one later in **Account settings**.`, 'locked-pre'); };
    useEffect(() => { if (phase === 'locked-pre') { setPhase(null); say(`Last thing: **${clinic}** has already set your **role** and **email**. They’re locked 🔒, so only your clinic admin can change them.`, 'locked'); } }, [phase]);
    const confirmProfile = () => {
      setPhase(null); me('Looks right 👍');
      set((x) => ({ ...x, user: { ...x.user, name: v.name, phone: v.phone, photo: v.photo } }));
      if (DB) DB.saveProfile({ name: v.name, phone: v.phone, photo: v.photo, step: 2 }).then((p) => { if (p && p.avatar_url) set((x) => ({ ...x, user: { ...x.user, photo: p.avatar_url } })); }).catch((e) => say(`I couldn’t save your profile: ${DB.friendly(e)} I’ll keep your details and try again at the end.`));
      say(`Perfect, your profile is ready ✓`, undefined, 'happy');
      setTimeout(() => alive.current && startStep(2), 1500);
    };

    /* step 2 */
    const pickMethod = (m) => {
      setPhase(null); setImp({ method: m.id, status: 'idle' }); me(m.t);
      say({ scan: [`Great. Take clear photos of each **register page**, or upload PDFs. I’ll read names and phone numbers and flag anything I’m unsure of.`],
        app: [`Good choice, most clinics do this. Drop your **CSV or Excel** export below. I’ll match the columns and catch duplicates by phone number.`],
        link: [`Sure. Paste the **Google Sheets** link below. Sharing must be set to **“Anyone with the link can view”**.`] }[m.id], 'upload');
    };
    const run = (label, job) => {
      setPhase('importing'); setImp((x) => ({ ...x, status: 'run', pct: 0, label, stage: 'Reading ' + label }));
      const stages = ['Reading ' + label, 'Matching columns', 'Checking duplicates by phone'];
      const finish = (r) => {
        setImp((x) => ({ ...x, status: 'done', pct: 100, ...r }));
        if (r.queued) say([`Got it ✓ Files like these are checked by **our team**, so your patients will appear within **1 working day**.`, `Let’s carry on while they work on it.`], 'imported', 'happy');
        else say(`Found **${r.n} patients**. ${r.dup} share a phone number, so I kept them as family members.${r.check ? ` **${r.check}** need a quick check later.` : ''} Looks clean!`, 'imported', 'happy');
      };
      let p = 0;
      if (DB && job) {
        const t = setInterval(() => { p = Math.min(90, p + 3); setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 80);
        job().then((r) => { clearInterval(t); finish(r); }).catch((e) => { clearInterval(t); setImp((x) => ({ ...x, status: 'idle' })); say(`That didn’t work: ${DB.friendly(e)} You can try again, or skip this step and import later.`, 'upload', 'oops'); });
        return;
      }
      const t = setInterval(() => { p += 4; if (p >= 100) { clearInterval(t); finish(imp.method === 'scan' ? { n: 61, dup: 2, check: 4 } : imp.method === 'link' ? { n: 132, dup: 3, check: 0 } : { n: 248, dup: 3, check: 1 }); } else setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 60);
    };
    const files = (list) => { if (!list || !list.length) return; const arr = Array.from(list); const label = arr.length > 1 ? `${arr.length} files` : arr[0].name; me(`📎 ${label}`);
      run(label, DB && (async () => { let last; for (const f of arr) last = await DB.importFile(imp.method, f); return arr.length > 1 ? { ...last, n: 0, queued: true } : last; })); };
    const skipImport = () => { setPhase(null); me('Skip for now'); say(`No problem. You can import any time from **Patients → Import records**.`); setTimeout(() => alive.current && startStep(3), 1700); };
    const team = () => { me('Can your team move it for me?'); if (DB) DB.requestTeam().catch(() => {}); say(`Done ✓ Our migration team will contact you within **1 working day**. Let’s carry on meanwhile.`, 'imported', 'happy'); setImp((x) => ({ ...x, status: 'done', queued: true, n: 0, label: 'Migration request' })); };
    const importDone = () => { setPhase(null); me(imp.queued ? 'Continue' : `Import ${imp.n} patients`); setTimeout(() => alive.current && startStep(3), 300); };

    /* step 3 */
    const p = DEMO_PTS[demo.pi % DEMO_PTS.length];
    const changePatient = () => { const np = DEMO_PTS[(demo.pi + 1) % DEMO_PTS.length]; setDemo((x) => ({ ...x, pi: x.pi + 1 })); say(`Switched to **${np.name}** (${np.reason}). In real life, you’d search by name or phone number.`); };
    const pickDoc = (d) => {
      setPhase(null); setDemo((x) => ({ ...x, doc: d.id, time: null })); me(d.name);
      const free = demoSlots(d).filter((z) => z.free);
      say(d.from > 600 ? `${d.short} joins at **${tm(d.from)}**. Here are the afternoon slots. I’d go with **${tm(free[0].t)}** ✨` : `Good pick! **${d.short}** is in today. Crossed-out slots are booked. I’d go with **${tm(free[0].t)}** ✨, the earliest gap.`, 'time', 'happy');
    };
    const pickTime = (t) => { setPhase(null); setDemo((x) => ({ ...x, time: t })); me(tm(t)); say(`Here’s the booking. Look right?`, 'confirm'); };
    const book = () => {
      const d = DEMO_DOCS.find((x) => x.id === demo.doc); setPhase(null); me('Book it ✓');
      setBooked({ p: p.name, d: d.name, t: demo.time }); if (DB) DB.saveDemo({ patient: p.name, doctor: d.name, minutes: demo.time }).catch(() => {});
      say(`Booked! 🎉 That’s exactly how you’ll schedule every day.`, undefined, 'happy'); setTimeout(() => alive.current && setStep(4), 1500);
    };
    const skipDemo = () => { setPhase(null); me('Skip for now'); setBooked(null); say(`Sure. I can walk you through a booking from the dashboard any time.`); setTimeout(() => alive.current && setStep(4), 1500); };

    /* ---------- render pieces ---------- */
    const doc = DEMO_DOCS.find((x) => x.id === demo.doc);
    const widget = (() => {
      if (phase === 'photo') return html`<div className="fo-w"><div className="fo-acts"><input ref=${photoRef} type="file" accept="image/png,image/jpeg" hidden onChange=${pickPhoto} />
        <button type="button" className="fo-btn" onClick=${() => photoRef.current.click()}><${Icon} name="upload" size=${18} />Upload a photo</button><button type="button" className="fo-out" onClick=${skipPhoto}>Skip for now</button></div><span className="fo-note">JPG or PNG, up to 5 MB</span></div>`;
      if (phase === 'locked') return html`<div className="fo-w"><h3>Set by your clinic</h3>
        <div className="fo-lock" aria-label=${'Role: ' + s.user.role + ' (locked)'}><${Icon} name="userid" size=${20} /><span className="k">Role</span><b>${s.user.role}</b><span className="fo-tag"><${Icon} name="lock" size=${12} />Locked</span></div>
        <div className="fo-lock" aria-label=${'Email: ' + s.user.email + ' (locked)'}><${Icon} name="chat" size=${20} /><span className="k">Email</span><b>${s.user.email}</b><span className="fo-tag"><${Icon} name="lock" size=${12} />Locked</span></div>
        <button type="button" className="fo-btn big" onClick=${confirmProfile}>Looks right, continue<span className="arr"><${Icon} name="arrowright" size=${16} /></span></button>
        <p className="fo-legal">By continuing, you agree to Dentflow’s Terms of Service and Privacy Policy.</p></div>`;
      if (phase === 'method') return html`<div className="fo-w"><div className="fo-opts" role="list">${METHODS.map((m) => html`<button type="button" role="listitem" key=${m.id} className="fo-opt" onClick=${() => pickMethod(m)}>${m.pop && html`<span className="fo-pop">Most popular</span>`}<span className="t"><${Icon} name=${m.icon} size=${22} /></span><b>${m.t}</b><span>${m.d}</span><em>${m.f}</em></button>`)}</div>
        <div className="fo-acts"><span className="fo-note"><${Icon} name="lock" size=${15} />Patient data is encrypted and never shared outside your clinic.</span><span style=${{ flex: 1 }}></span><button type="button" className="fo-link" onClick=${skipImport}>Skip for now</button></div></div>`;
      if (phase === 'upload') { const m = METHODS.find((x) => x.id === imp.method) || METHODS[1]; return m.id === 'link' ? html`<${LinkBox} onRun=${(url) => { me(url); run('your Google Sheet', DB && (() => DB.importLink(url))); }} onBack=${() => { setPhase('method'); }} />`
        : html`<${DropBox} m=${m} onFiles=${files} onSample=${() => { me(m.id === 'scan' ? '📎 3 register pages (sample)' : '📎 patients-export.csv (sample)'); run(m.id === 'scan' ? '3 register pages' : 'patients-export.csv'); }} onTeam=${m.id === 'app' ? team : null} onBack=${() => setPhase('method')} />`; }
      if (phase === 'importing') return html`<div className="fo-w"><div className="fo-acts"><${Flo} size=${30} mood="think" /><b style=${{ flex: 1 }}>${imp.stage}…</b><b>${imp.pct}%</b></div><div className="fo-prog"><i style=${{ width: imp.pct + '%' }}></i></div></div>`;
      if (phase === 'imported') return html`<div className="fo-w">${!imp.queued && html`<div className="fo-stats"><div><b>${imp.n}</b><small>Patients</small></div><div><b>${imp.dup}</b><small>Shared numbers</small></div><div><b>${imp.check}</b><small>Need a check</small></div></div>`}
        <div className="fo-acts"><button type="button" className="fo-btn" onClick=${importDone}>${imp.queued ? 'Continue' : `Import ${imp.n} patients`}<span className="arr"><${Icon} name="arrowright" size=${16} /></span></button>${!imp.queued && html`<button type="button" className="fo-out" onClick=${() => { setImp({ method: imp.method, status: 'idle' }); setPhase('upload'); }}>Redo</button>`}</div></div>`;
      if (phase === 'doctor') return html`<div className="fo-w"><div className="fo-docs">${DEMO_DOCS.map((d) => html`<button type="button" key=${d.id} className="fo-doc" onClick=${() => pickDoc(d)}><${Avatar} name=${d.name} size=${42} tone=${d.tone} /><span><b>${d.name}</b><small>${d.role}</small><em className=${cx(d.from > 600 && 'later')}>${d.from > 600 ? `From ${tm(d.from)}` : 'Available'}</em></span></button>`)}</div>
        <div className="fo-acts"><span className="fo-note">Today, practice only</span><span style=${{ flex: 1 }}></span><button type="button" className="fo-link" onClick=${skipDemo}>Skip for now</button></div></div>`;
      if (phase === 'time' && doc) { const sl = demoSlots(doc); const best = sl.find((z) => z.free); return html`<div className="fo-w"><h3>${doc.name} · Today</h3><div className="fo-slots">${sl.map((z) => html`<button type="button" key=${z.t} disabled=${!z.free} className=${cx('fo-slot', best && best.t === z.t && 'best')} onClick=${() => pickTime(z.t)}>${tm(z.t)}</button>`)}</div>
        <div className="fo-acts"><button type="button" className="fo-link" onClick=${() => { me('Pick another doctor'); setDemo((x) => ({ ...x, doc: null })); say('Sure. Which doctor instead?', 'doctor'); setPhase(null); }}>Choose another doctor</button></div></div>`; }
      if (phase === 'confirm' && doc) return html`<div className="fo-w"><div className="fo-sum"><div><${Icon} name="userid" size=${18} /><span>Patient</span><b>${p.name}</b></div><div><${Icon} name="stethoscope" size=${18} /><span>Doctor</span><b>${doc.name}</b></div><div><${Icon} name="clock" size=${18} /><span>Time</span><b>Today, ${tm(demo.time)}</b></div></div>
        <div className="fo-acts"><button type="button" className="fo-btn" onClick=${book}><${Icon} name="check" size=${18} />Book appointment</button><button type="button" className="fo-out" onClick=${() => { me('Change the time'); say('No problem. Pick another slot.', 'time'); setPhase(null); }}>Change time</button></div></div>`;
      return null;
    })();

    const textPhase = phase === 'name' || phase === 'phone';
    const placeholder = phase === 'name' ? (v.name ? `Press Enter to keep “${v.name}”, or type your name` : 'Type your full name, e.g. Priya Nair') : phase === 'phone' ? '10-digit mobile number' : 'Ask Flo anything…';
    const chips = (phase && CHIPS[phase]) || [];

    if (step === 4) return html`<${Done} mobile=${mobile} v=${v} imp=${imp} booked=${booked} finish=${() => onDone(first(v.name))} />`;

    const rail = !mobile && html`<aside className="fo-rail"><div className="fo-logo"><i><${Icon} name="tooth" size=${20} /></i>Dentflow</div>
      <ol className="fo-steps">${STEPS.map(([t, d], i) => html`<li key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><span className="fo-dot">${step > i + 1 ? html`<${Icon} name="check" size=${16} />` : i + 1}</span><div><small>STEP ${i + 1}</small><b>${t}</b><span className="d">${d}</span>
        ${i === 0 && (v.name || v.phone) && step >= 1 && html`<div className="fo-got">${v.name && step > 1 && html`<em><${Icon} name="check" size=${14} />${v.name}</em>`}${v.phone && step > 1 && html`<em><${Icon} name="check" size=${14} />${phoneFmt(v.phone)}</em>`}</div>`}
        ${i === 1 && step > 2 && html`<div className="fo-got"><em><${Icon} name="check" size=${14} />${imp.status === 'done' ? (imp.queued ? 'Sent to our team' : imp.n + ' patients') : 'Import later'}</em></div>`}</div></li>`)}</ol>
      <div className="fo-secure"><${Icon} name="lock" size=${18} />Your clinic’s data is encrypted and stored securely.</div></aside>`;

    return html`<div className=${cx('fo', mobile && 'm')}>
      ${rail}
      <main className="fo-main">
        <div className="fo-top">${mobile && html`<span className="fo-mlogo"><i><${Icon} name="tooth" size=${16} /></i>Dentflow</span>`}<div className="fo-bars">${[1, 2, 3].map((i) => html`<i key=${i} className=${cx(step >= i && 'on')}></i>`)}</div><span>Step ${step} of 3</span>
          <button type="button" className="fo-help" onClick=${() => ask('What can you help me with?')}><${Icon} name="sparkles" size=${16} /><span>Need help?</span></button></div>
        <div className="fo-chat" ref=${chat} aria-live="polite">
          <div className="fo-col">
            <div className="fo-hero"><${Flo} size=${mobile ? 52 : 60} mood=${mood} talk=${typing} bounce=${bounce % 2 === 1} key=${'flo' + bounce} /><div><h1>${STEPS[step - 1][0] === 'Book a demo' ? 'Book a demo appointment' : step === 1 ? 'Set up your profile' : 'Bring in your patients'}</h1><p><b>Flo</b> · Flow AI, your setup guide</p></div></div>
            ${msgs.map((m) => m.from === 'div' ? html`<span key=${m.id} className="fo-div"><${Icon} name="checkcircle" size=${15} />${m.text}</span>`
              : m.from === 'me' ? html`<div key=${m.id} className="fo-row fo-me">${m.img ? html`<img src=${m.img} alt="Your profile photo" />` : html`<div className="fo-bub">${m.text}</div>`}</div>`
              : html`<div key=${m.id} className="fo-row"><${Flo} size=${34} mood="idle" /><div className="fo-bub">${rich(m.text)}${m.hint && html`<small>${m.hint}</small>`}
                  ${m.card === 'patient' && html`<div className="fo-pt" style=${{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #E8EDF6' }}><${Avatar} name=${p.name} size=${40} tone="warm" /><div className="grow"><b>${p.name}</b><small>${p.age} yrs · ${p.gender} · ${p.reason[0].toUpperCase() + p.reason.slice(1)}</small></div>${!demo.time && html`<button type="button" className="fo-link" onClick=${changePatient}>Change</button>`}</div>`}</div></div>`)}
            ${typing && html`<div className="fo-row"><${Flo} size=${34} mood="think" talk=${true} /><div className="fo-bub fo-typing" aria-label="Flo is typing"><i></i><i></i><i></i></div></div>`}
            ${!typing && widget}
          </div>
        </div>
        <div className="fo-comp"><div className="fo-col">
          ${!typing && chips.length > 0 && html`<div className="fo-chips">${chips.map((c) => html`<button type="button" key=${c} onClick=${() => ask(c)}>${c}</button>`)}</div>`}
          <form className=${cx('fo-form', textPhase && 'ask', bad && 'bad')} onSubmit=${submit}>
            ${phase === 'phone' && html`<span className="pre">+91</span>`}
            <input ref=${input} id="fo-input" value=${text} onInput=${(e) => setText(phase === 'phone' ? digits(e.target.value).slice(0, 10).replace(/^(\d{5})(\d)/, '$1 $2') : e.target.value)}
              inputMode=${phase === 'phone' ? 'numeric' : 'text'} autoComplete=${phase === 'name' ? 'name' : phase === 'phone' ? 'tel-national' : 'off'} placeholder=${placeholder} aria-label=${phase === 'name' ? 'Your full name' : phase === 'phone' ? 'Your mobile number' : 'Ask Flo'} />
            <button type="submit" className="fo-send" aria-label="Send" disabled=${!text.trim() && !(phase === 'name' && v.name)}><${Icon} name="send" size=${18} /></button></form>
          ${textPhase && html`<p className="fo-hint">${phase === 'name' ? 'Type your answer and press Enter' : 'Indian mobile number, 10 digits'}</p>`}
        </div></div>
      </main></div>`;
  }

  function DropBox({ m, onFiles, onSample, onTeam, onBack }) {
    const ref = useRef(); const [over, setOver] = useState(false);
    return html`<div className="fo-w"><div className=${cx('fo-drop', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
      <b>Drop ${m.id === 'scan' ? 'photos or PDFs of your register' : 'your export file'} here</b><span>${m.f}</span>
      <div className="fo-acts" style=${{ justifyContent: 'center' }}><input ref=${ref} type="file" accept=${m.accept} multiple=${m.id === 'scan'} hidden onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} />
        <button type="button" className="fo-btn" onClick=${() => ref.current.click()}><${Icon} name="upload" size=${18} />Choose ${m.id === 'scan' ? 'files' : 'file'}</button><button type="button" className="fo-out" onClick=${onSample}><${Icon} name="sparkles" size=${16} />Try a sample</button></div></div>
      <div className="fo-acts"><button type="button" className="fo-link" onClick=${onBack}>Choose another way</button><span style=${{ flex: 1 }}></span>${onTeam && html`<button type="button" className="fo-link" onClick=${onTeam}>Rather not? Our team can move it for free</button>`}</div></div>`;
  }
  function LinkBox({ onRun, onBack }) {
    const [url, setUrl] = useState(''); const [err, setErr] = useState('');
    const go = (e) => { e.preventDefault(); if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(url.trim())) { setErr('Paste a link that starts with https://docs.google.com or https://drive.google.com'); return; } setErr(''); onRun(url.trim()); };
    return html`<form className="fo-w" onSubmit=${go}><div className="fo-acts" style=${{ flexWrap: 'nowrap' }}><input id="fo-url" className="fo-in" value=${url} onInput=${(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" aria-label="Google Sheets link" /><button type="submit" className="fo-btn">Check link</button></div>
      ${err && html`<span className="fo-err" role="alert">${err}</span>`}
      <div className="fo-acts"><button type="button" className="fo-link" onClick=${onBack}>Choose another way</button><span style=${{ flex: 1 }}></span><button type="button" className="fo-link" onClick=${() => setUrl('https://docs.google.com/spreadsheets/d/smilecare-patients')}>Use a sample link</button></div></form>`;
  }

  function Done({ v, imp, booked, finish }) {
    const bits = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.8, dur: 2.4 + Math.random() * 1.8, c: ['#D6FB00', '#2B50E8', '#7E9BFF', '#0E1A33', '#C7D6FF'][i % 5] })), []);
    return html`<div className="fo"><div className="fo-done">${bits.map((b, i) => html`<i key=${i} className="fo-conf" style=${{ left: b.left + '%', background: b.c, animationDelay: b.delay + 's', animationDuration: b.dur + 's' }}></i>`)}
      <div className="fo-done-card"><${Flo} size=${76} mood="happy" bounce=${true} />
        <h1>You’re all set, ${first(v.name) || 'there'}!</h1><p>Your front desk is ready for today’s patients. I’ll be in the top bar under <b>Ask Flow AI</b> whenever you need me.</p>
        <div className="fo-done-list">
          <div><${Icon} name="checkcircle" size=${22} /><span><b>Profile ready</b><small>${v.name}${v.phone ? ' · ' + phoneFmt(v.phone) : ''}</small></span></div>
          <div><${Icon} name=${imp.status === 'done' ? 'checkcircle' : 'clock'} size=${22} /><span><b>${imp.status === 'done' ? (imp.queued ? 'Patients on the way' : imp.n + ' patients imported') : 'Patients: import later'}</b><small>${imp.status === 'done' ? (imp.queued ? 'Our team will add them within 1 working day' : 'Search works from day one') : 'Patients → Import records'}</small></span></div>
          <div><${Icon} name=${booked ? 'checkcircle' : 'clock'} size=${22} /><span><b>${booked ? 'Practice booking done' : 'Practice booking skipped'}</b><small>${booked ? `${booked.p} · ${booked.d} · ${tm(booked.t)}` : 'Ask Flo to walk you through it later'}</small></span></div></div>
        <button type="button" className="fo-btn big" onClick=${finish}>Open my dashboard<span className="arr"><${Icon} name="arrowright" size=${16} /></span></button></div></div></div>`;
  }

  window.DFO = { Onboarding };
})();
