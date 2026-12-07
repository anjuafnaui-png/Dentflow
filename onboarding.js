/* DentFlow receptionist onboarding: normal forms (profile, patient import, practice booking) with Flo, the
   Flow AI character, in a side chat that watches what the receptionist types and reacts. Saves to Supabase
   when it is connected (window.DFDB). */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, useMemo, fmt, Icon, Avatar, cx, useStore } = D;
  const Flo = D.Flo;

  const css = `
.ob2 { --o-ink: #0E1A33; --o-ink-2: #33415C; --o-muted: #5B6880; --o-line: #DDE5F2; --o-blue: #2B50E8; --o-blue-2: #1F3FD0; --o-blue-soft: #EAF0FF; --o-lime: #D6FB00; --o-lime-soft: #F3FFC2; --o-ok: #12733A; --o-err: #B42318;
  height: 100%; overflow: hidden; display: flex; color: var(--o-ink); font-family: var(--font);
  background: radial-gradient(55% 50% at 80% 0%, rgba(150, 175, 255, .5) 0%, transparent 70%), radial-gradient(40% 40% at 10% 100%, rgba(214, 251, 0, .12) 0%, transparent 70%), linear-gradient(180deg, #E4ECFA 0%, #F2F6FC 100%); }
.ob2 b, .ob2 strong { font-weight: 700; }
.ob2 h1 { font-size: 28px; font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
/* rail */
.ob2-rail { flex: none; width: 272px; display: flex; flex-direction: column; padding: 32px 24px 24px; background: rgba(255, 255, 255, .7); border-right: 1px solid rgba(255, 255, 255, .9); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
.ob2-logo { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; letter-spacing: -.02em; margin-bottom: 32px; }
.ob2-logo i { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; background: var(--o-blue); color: #fff; }
.ob2-steps { list-style: none; margin: 0; padding: 0; }
.ob2-steps li { position: relative; display: flex; gap: 14px; padding-bottom: 28px; }
.ob2-steps li:not(:last-child)::after { content: ""; position: absolute; left: 15px; top: 36px; bottom: 4px; width: 2px; border-radius: 2px; background: var(--o-line); }
.ob2-steps li.done:not(:last-child)::after { background: var(--o-blue); }
.ob2-dot { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--o-line); background: #fff; font-weight: 800; font-size: 14px; color: var(--o-muted); }
.ob2-steps li.on .ob2-dot { border-color: var(--o-blue); background: var(--o-blue); color: #fff; box-shadow: 0 0 0 5px rgba(43, 80, 232, .14); }
.ob2-steps li.done .ob2-dot { border-color: var(--o-blue); background: var(--o-blue-soft); color: var(--o-blue); }
.ob2-steps small { display: block; font-size: 11px; font-weight: 800; letter-spacing: .08em; color: var(--o-muted); }
.ob2-steps b { display: block; font-size: 16px; margin-top: 2px; }
.ob2-steps li:not(.on):not(.done) b { color: var(--o-muted); }
.ob2-steps .d { display: block; font-size: 13.5px; color: var(--o-muted); margin-top: 2px; }
.ob2-got { display: flex; flex-direction: column; gap: 3px; margin-top: 8px; }
.ob2-got em { display: flex; align-items: center; gap: 6px; font-style: normal; font-size: 13px; font-weight: 700; color: var(--o-ink-2); } .ob2-got .ic { color: var(--o-ok); }
.ob2-secure { margin-top: auto; display: flex; gap: 10px; font-size: 13px; color: var(--o-muted); }
/* main form column */
.ob2-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.ob2-head { padding: 30px 40px 18px; }
.ob2-kicker { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 13.5px; font-weight: 700; color: var(--o-ink-2); }
.ob2-bars { display: flex; gap: 6px; } .ob2-bars i { width: 34px; height: 5px; border-radius: 9px; background: rgba(14, 26, 51, .12); } .ob2-bars i.on { background: var(--o-blue); }
.ob2-head p { font-size: 15.5px; color: var(--o-muted); margin-top: 6px; }
.ob2-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 40px 20px; }
.ob2-card { max-width: 760px; display: flex; flex-direction: column; gap: 20px; padding: 26px; border-radius: 24px; background: rgba(255, 255, 255, .92); border: 1px solid #fff; box-shadow: 0 14px 40px rgba(30, 50, 100, .08); }
.ob2-sec { font-size: 15px; font-weight: 800; }
.ob2-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.ob2-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.ob2-field > label, .ob2-field > span.l { font-size: 14px; font-weight: 700; color: var(--o-ink); }
.ob2-field > label em { font-style: normal; color: var(--o-err); }
.ob2-input { display: flex; align-items: center; height: 50px; border-radius: 14px; border: 1.5px solid #CFD9EA; background: #fff; transition: border-color .15s, box-shadow .15s; }
.ob2-input:focus-within { border-color: var(--o-blue); box-shadow: 0 0 0 4px rgba(43, 80, 232, .14); }
.ob2-input.bad { border-color: var(--o-err); } .ob2-input.bad:focus-within { box-shadow: 0 0 0 4px rgba(180, 35, 24, .12); }
.ob2-input.good { border-color: #6FBF8E; }
.ob2-input input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 14px; font: inherit; font-size: 15.5px; color: var(--o-ink); outline: 0; box-shadow: none; }
.ob2-input input::placeholder { color: #8592AA; }
.ob2-input .pre { padding: 0 12px 0 14px; font-weight: 800; border-right: 1px solid var(--o-line); }
.ob2-input > .ic { margin-right: 12px; }
.ob2-input .ok { margin-right: 12px; color: var(--o-ok); }
.ob2-msg { font-size: 13px; color: var(--o-muted); } .ob2-msg.err { color: var(--o-err); font-weight: 700; }
.ob2-lock { display: flex; align-items: center; gap: 10px; height: 50px; padding: 0 14px; border-radius: 14px; border: 1.5px dashed #C8D3E6; background: #F5F7FB; color: var(--o-ink-2); cursor: help; text-align: left; font: inherit; }
.ob2-lock b { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; color: var(--o-ink); }
.ob2-photo { display: flex; align-items: center; gap: 18px; }
.ob2-photo img, .ob2-photo .ph { width: 76px; height: 76px; border-radius: 50%; object-fit: cover; flex: none; }
.ob2-photo .ph { display: grid; place-items: center; background: var(--o-blue-soft); color: var(--o-blue); border: 2px dashed #B7C6F5; }
.ob2-photo small { display: block; font-size: 13px; color: var(--o-muted); margin: 2px 0 10px; }
.ob2-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 22px; border-radius: 14px; border: 0; background: var(--o-blue); color: #fff; font-size: 15px; font-weight: 700; transition: background .15s, transform .15s; }
.ob2-btn:hover:not(:disabled) { background: var(--o-blue-2); transform: translateY(-1px); } .ob2-btn:disabled { background: #AFC0EE; cursor: not-allowed; }
.ob2-btn .arr { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--o-lime); color: var(--o-ink); }
.ob2-out { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 42px; padding: 0 16px; border-radius: 12px; border: 1.5px solid #CFD9EA; background: #fff; font-size: 14px; font-weight: 700; color: var(--o-ink); }
.ob2-out:hover { border-color: var(--o-ink); }
.ob2-link { border: 0; background: transparent; padding: 6px 2px; font-size: 14px; font-weight: 700; color: var(--o-blue-2); text-decoration: underline; text-underline-offset: 3px; }
.ob2-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ob2-acts { display: flex; align-items: center; gap: 12px; padding: 16px 40px 22px; border-top: 1px solid rgba(14, 26, 51, .06); background: rgba(255, 255, 255, .5); backdrop-filter: blur(10px); }
.ob2-acts .sum { flex: 1; min-width: 0; font-size: 14px; color: var(--o-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .ob2-acts .sum b { color: var(--o-ink); }
.ob2-legal { font-size: 12.5px; color: var(--o-muted); }
/* import */
.ob2-opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.ob2-opt { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 16px; border-radius: 18px; border: 1.5px solid var(--o-line); background: #fff; text-align: left; transition: border-color .15s, box-shadow .15s, transform .15s; }
.ob2-opt:hover { border-color: #9DB2F2; transform: translateY(-1px); }
.ob2-opt.on { border-color: var(--o-blue); box-shadow: 0 0 0 4px rgba(43, 80, 232, .12); }
.ob2-opt .t { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--o-blue-soft); color: var(--o-blue); }
.ob2-opt.on .t { background: var(--o-blue); color: #fff; }
.ob2-opt b { font-size: 15px; } .ob2-opt span { font-size: 13px; line-height: 1.45; color: var(--o-muted); } .ob2-opt em { font-style: normal; font-size: 12px; font-weight: 700; color: var(--o-ink-2); }
.ob2-pop { position: absolute; top: 12px; right: 12px; padding: 3px 9px; border-radius: 99px; background: var(--o-lime); color: var(--o-ink); font-size: 11px; font-weight: 800; }
.ob2-drop { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 24px; border-radius: 18px; border: 2px dashed #BFCDE6; background: #F7F9FD; text-align: center; transition: border-color .15s, background .15s; }
.ob2-drop.over { border-color: var(--o-blue); background: var(--o-blue-soft); }
.ob2-drop > b { font-size: 15.5px; } .ob2-drop > span { font-size: 13px; color: var(--o-muted); }
.ob2-prog { height: 8px; border-radius: 9px; background: #E3E9F5; overflow: hidden; } .ob2-prog i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, var(--o-blue), #6E8BFF); transition: width .2s; }
.ob2-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .ob2-stats div { padding: 14px; border-radius: 14px; background: #F4F7FC; } .ob2-stats b { display: block; font-size: 24px; font-weight: 800; } .ob2-stats small { font-size: 13px; color: var(--o-muted); }
.ob2-stats div:first-child { background: var(--o-lime-soft); }
.ob2-note { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--o-muted); }
/* demo */
.ob2-pt { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; background: linear-gradient(120deg, #F3FFC2 0%, #FFFFFF 70%); border: 1.5px solid #E5F3A8; }
.ob2-pt .grow b { display: block; font-size: 17px; } .ob2-pt small { font-size: 13.5px; color: var(--o-muted); }
.ob2-tag { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 12px; border-radius: 99px; background: #fff; border: 1px solid var(--o-line); font-size: 12.5px; font-weight: 800; color: var(--o-ink-2); }
.ob2-docs { display: flex; flex-direction: column; gap: 8px; }
.ob2-doc { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px; border: 1.5px solid var(--o-line); background: #fff; text-align: left; transition: border-color .15s; }
.ob2-doc:hover { border-color: #9DB2F2; } .ob2-doc.on { border-color: var(--o-blue); box-shadow: 0 0 0 4px rgba(43, 80, 232, .12); }
.ob2-doc .grow b { display: block; font-size: 14.5px; } .ob2-doc small { font-size: 12.5px; color: var(--o-muted); }
.ob2-doc em { font-style: normal; font-size: 12px; font-weight: 800; color: var(--o-ok); white-space: nowrap; } .ob2-doc em.later { color: #A15C07; }
.ob2-slots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.ob2-slot { position: relative; height: 46px; border-radius: 12px; border: 1.5px solid var(--o-line); background: #fff; font-size: 15px; font-weight: 700; color: var(--o-ink); }
.ob2-slot:hover:not(:disabled) { border-color: #9DB2F2; } .ob2-slot:disabled { background: #F1F3F7; color: #98A2B3; text-decoration: line-through; cursor: not-allowed; }
.ob2-slot.best::after { content: "Flo’s pick"; position: absolute; top: -9px; right: 8px; padding: 1px 7px; border-radius: 99px; background: var(--o-lime); font-size: 10.5px; font-weight: 800; color: var(--o-ink); }
.ob2-slot.on { border-color: var(--o-blue); background: var(--o-blue); color: #fff; }
.ob2-empty { display: grid; place-items: center; gap: 8px; height: 100%; min-height: 160px; padding: 16px; border-radius: 16px; border: 1.5px dashed #CFD9EA; color: var(--o-muted); font-size: 14px; text-align: center; }
/* Flo side chat */
.ob2-flo { flex: none; width: 360px; display: flex; flex-direction: column; min-height: 0; margin: 16px 16px 16px 0; border-radius: 26px; background: rgba(255, 255, 255, .86); border: 1px solid #fff; box-shadow: 0 20px 50px rgba(30, 50, 100, .12); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); overflow: hidden; }
.ob2-flo-h { display: flex; align-items: center; gap: 14px; padding: 20px 20px 16px; background: linear-gradient(180deg, #EEF0FF 0%, rgba(238, 240, 255, 0) 100%); }
.ob2-flo-h b { display: block; font-size: 17px; font-weight: 800; }
.ob2-flo-h small { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--o-muted); } .ob2-flo-h small i { width: 7px; height: 7px; border-radius: 50%; background: #22A559; }
.ob2-thread { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 6px 16px 12px; }
.ob2-b { max-width: 92%; padding: 11px 14px; border-radius: 18px 18px 18px 6px; background: #F1F4FA; font-size: 14.5px; line-height: 1.5; color: var(--o-ink-2); animation: obIn .3s ease both; }
.ob2-b b { color: var(--o-ink); }
.ob2-b.me { align-self: flex-end; border-radius: 18px 18px 6px 18px; background: var(--o-blue); color: #fff; font-weight: 600; } .ob2-b.me b { color: #fff; }
.ob2-typing { display: inline-flex; gap: 5px; padding: 14px 16px; width: max-content; }
.ob2-typing i { width: 7px; height: 7px; border-radius: 50%; background: #9AA8C2; animation: obDot 1.1s infinite; } .ob2-typing i:nth-child(2) { animation-delay: .15s; } .ob2-typing i:nth-child(3) { animation-delay: .3s; }
.ob2-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 16px 10px; }
.ob2-chips button { height: 32px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--o-line); background: #fff; font-size: 12.5px; font-weight: 700; color: var(--o-ink-2); }
.ob2-chips button:hover { border-color: var(--o-blue); color: var(--o-blue-2); }
.ob2-ask { display: flex; align-items: center; gap: 8px; margin: 0 14px 14px; height: 50px; padding: 0 6px 0 14px; border-radius: 16px; background: #fff; border: 1.5px solid var(--o-line); }
.ob2-ask:focus-within { border-color: var(--o-blue); }
.ob2-ask input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; padding: 0; font: inherit; font-size: 14.5px; outline: 0; box-shadow: none; color: var(--o-ink); }
.ob2-ask button { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; border: 0; background: var(--o-blue); color: #fff; } .ob2-ask button:disabled { background: #C9D3E6; }
/* mobile */
.ob2.m { flex-direction: column; }
.ob2.m .ob2-head { padding: 14px 16px 10px; } .ob2.m h1 { font-size: 22px; } .ob2.m .ob2-head p { font-size: 14px; }
.ob2.m .ob2-body { padding: 4px 16px 16px; } .ob2.m .ob2-card { padding: 18px; gap: 16px; border-radius: 20px; }
.ob2.m .ob2-grid, .ob2.m .ob2-opts { grid-template-columns: minmax(0, 1fr); }
.ob2.m .ob2-acts { padding: 12px 16px 16px; } .ob2.m .ob2-acts .sum { display: none; }
.ob2.m .ob2-opt { display: grid; grid-template-columns: 40px 1fr; column-gap: 12px; row-gap: 2px; } .ob2.m .ob2-opt .t { grid-row: span 3; } .ob2.m .ob2-pop { top: auto; bottom: 12px; }
.ob2.m .ob2-pt { flex-wrap: wrap; row-gap: 10px; } .ob2.m .ob2-pt .grow { flex: 1 1 60%; } .ob2.m .ob2-pt .ob2-tag { margin-left: 62px; }
.ob2.m .ob2-acts { gap: 8px; } .ob2.m .ob2-acts .ob2-link { white-space: nowrap; } .ob2.m .ob2-acts .ob2-btn { flex: 1; padding: 0 14px; } .ob2.m .ob2-acts .ob2-out { padding: 0 12px; }
.ob2-mtop { display: flex; align-items: center; gap: 10px; padding: 14px 16px 0; font-weight: 800; }
.ob2-mtop i.lg { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: var(--o-blue); color: #fff; }
.ob2-mtop .ob2-bars { margin-left: auto; } .ob2-mtop .ob2-bars i { width: 20px; }
.ob2-strip { display: flex; align-items: center; gap: 12px; margin: 12px 16px 0; padding: 10px 14px; border-radius: 18px; border: 1px solid #fff; background: rgba(255, 255, 255, .9); box-shadow: 0 8px 24px rgba(30, 50, 100, .08); text-align: left; font-size: 14px; line-height: 1.45; color: var(--o-ink-2); }
.ob2-strip span.t { flex: 1; min-width: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ob2-sheet { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; justify-content: flex-end; background: rgba(14, 26, 51, .35); }
.ob2-sheet .ob2-flo { width: auto; height: 78%; margin: 0; border-radius: 26px 26px 0 0; }
/* done: a different, celebratory mode */
.obd { position: relative; height: 100%; overflow: hidden; display: grid; place-items: center; padding: 32px; color: #fff; font-family: var(--font);
  background: radial-gradient(45% 50% at 78% 30%, rgba(90, 80, 255, .55) 0%, transparent 70%), radial-gradient(35% 40% at 15% 85%, rgba(110, 245, 255, .22) 0%, transparent 70%), radial-gradient(30% 30% at 20% 10%, rgba(214, 251, 0, .12) 0%, transparent 70%), linear-gradient(160deg, #0B1440 0%, #131F63 55%, #1A2C8F 100%); }
.obd::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(255, 255, 255, .09) 1px, transparent 1px); background-size: 26px 26px; mask-image: radial-gradient(70% 70% at 50% 50%, #000 30%, transparent 100%); }
.obd-in { position: relative; z-index: 1; width: min(1060px, 100%); display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 56px; align-items: center; }
.obd-k { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 99px; background: rgba(214, 251, 0, .14); color: var(--o-lime, #D6FB00); font-size: 13px; font-weight: 800; letter-spacing: .02em; }
.obd h1 { margin-top: 16px; font-size: 46px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; color: #fff; }
.obd h1 span { color: #D6FB00; }
.obd-p { margin-top: 14px; font-size: 17px; line-height: 1.55; color: rgba(255, 255, 255, .78); max-width: 460px; }
.obd-p b { color: #fff; }
.obd-list { display: flex; flex-direction: column; gap: 10px; margin: 26px 0 30px; }
.obd-list div { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 16px; background: rgba(255, 255, 255, .07); border: 1px solid rgba(255, 255, 255, .1); animation: obUp .5s ease both; }
.obd-list div:nth-child(2) { animation-delay: .12s; } .obd-list div:nth-child(3) { animation-delay: .24s; }
.obd-list .n { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; background: #D6FB00; color: #0E1A33; flex: none; } .obd-list .n.off { background: rgba(255, 255, 255, .14); color: #fff; }
.obd-list b { display: block; font-size: 15.5px; color: #fff; } .obd-list small { font-size: 13.5px; color: rgba(255, 255, 255, .65); }
.obd-go { display: inline-flex; align-items: center; gap: 12px; height: 58px; padding: 0 12px 0 26px; border-radius: 18px; border: 0; background: #D6FB00; color: #0E1A33; font-size: 17px; font-weight: 800; box-shadow: 0 14px 34px rgba(214, 251, 0, .25); transition: transform .15s, box-shadow .15s; }
.obd-go:hover { transform: translateY(-2px); box-shadow: 0 18px 40px rgba(214, 251, 0, .35); }
.obd-go i { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 12px; background: #0E1A33; color: #D6FB00; }
.obd-stage { position: relative; display: grid; place-items: center; perspective: 1000px; min-height: 460px; }
.obd-card { position: relative; width: 340px; border-radius: 28px; padding: 26px; background: linear-gradient(160deg, #FFFFFF 0%, #EEF2FF 100%); color: #0E1A33; box-shadow: 0 40px 80px rgba(0, 0, 0, .35), 0 0 0 1px rgba(255, 255, 255, .6) inset; transform-style: preserve-3d; transition: transform .2s ease-out; animation: obCard .8s cubic-bezier(.2, .9, .3, 1.2) both; }
.obd-card::before { content: ""; position: absolute; left: 50%; top: -14px; width: 64px; height: 26px; transform: translateX(-50%); border-radius: 10px; background: #1A2C8F; box-shadow: inset 0 0 0 6px #0B1440; }
.obd-ch { display: flex; align-items: center; gap: 8px; padding-right: 58px; font-size: 13px; font-weight: 800; color: #33415C; } .obd-ch i { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; background: #2B50E8; color: #fff; } .obd-ch span { margin-left: auto; font-size: 11px; letter-spacing: .08em; color: #5B6880; }
.obd-ph { margin: 22px auto 14px; width: 112px; height: 112px; border-radius: 50%; padding: 4px; background: conic-gradient(#2B50E8, #6EF5FF, #D6FB00, #2B50E8); }
.obd-ph img, .obd-ph .avatar { width: 104px !important; height: 104px !important; border-radius: 50%; object-fit: cover; border: 4px solid #fff; font-size: 34px !important; }
.obd-card h2 { text-align: center; font-size: 24px; font-weight: 800; letter-spacing: -.02em; }
.obd-role { display: block; text-align: center; margin-top: 2px; font-size: 14.5px; color: #5B6880; }
.obd-meta { display: grid; grid-template-columns: 1.5fr 1fr; gap: 8px; margin-top: 18px; }
.obd-meta div { padding: 10px 12px; border-radius: 14px; background: #fff; border: 1px solid #DDE5F2; } .obd-meta small { display: block; font-size: 11.5px; font-weight: 700; color: #5B6880; } .obd-meta b { font-size: 14px; white-space: nowrap; }
.obd-stamp { position: absolute; right: -18px; bottom: 74px; padding: 8px 14px; border-radius: 12px; background: #D6FB00; color: #0E1A33; font-size: 13px; font-weight: 800; letter-spacing: .04em; transform: rotate(-8deg) translateZ(30px); box-shadow: 0 10px 24px rgba(0, 0, 0, .25); animation: obStamp .5s .7s cubic-bezier(.2, .9, .3, 1.4) both; }
.obd-flo { position: absolute; top: -40px; right: -30px; transform: translateZ(60px); }
.obd-spark { position: absolute; width: 8px; height: 8px; border-radius: 50%; animation: obTw 2.4s ease-in-out infinite; }
@keyframes obIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes obUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes obDot { 0%, 60%, 100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
@keyframes obCard { from { opacity: 0; transform: translateY(60px) rotate(-6deg) scale(.9); } to { opacity: 1; transform: none; } }
@keyframes obStamp { from { opacity: 0; transform: rotate(-8deg) scale(2); } to { opacity: 1; transform: rotate(-8deg) scale(1); } }
@keyframes obTw { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
body:has(.ob2) .mode-switch, body:has(.obd) .mode-switch { top: 14px; bottom: auto; right: 50%; transform: translateX(50%); }
@media (max-width: 1240px) { .ob2-rail { width: 236px; padding: 28px 18px; } .ob2-flo { width: 320px; } .ob2-head, .ob2-body, .ob2-acts { padding-left: 28px; padding-right: 28px; } }
@media (max-width: 860px) { .obd { place-items: start center; overflow-y: auto; padding: 24px 16px; } .obd-in { grid-template-columns: 1fr; gap: 24px; } .obd-stage { order: -1; min-height: 0; padding-top: 40px; } .obd h1 { font-size: 34px; } .obd-card { width: min(320px, 100%); } .obd-stamp { right: -6px; } .obd-flo { right: -6px; } }
@media (prefers-reduced-motion: reduce) { .ob2 *, .obd * { animation: none !important; } }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const digits = (v) => (v || '').replace(/\D/g, '');
  const first = (n) => (n || '').trim().split(/\s+/)[0] || '';
  const phoneFmt = (p) => { const d = digits(p).slice(-10); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p; };
  const rich = (t) => String(t).split(/(\*\*[^*]+\*\*)/g).map((x, i) => (/^\*\*/.test(x) ? html`<b key=${i}>${x.slice(2, -2)}</b>` : x));
  const tm = (t) => fmt(t).toLowerCase();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const nameOk = (n) => (n || '').trim().length > 1 && /[a-zA-Zഀ-ൿ]/.test(n);
  const phoneOk = (p) => { const d = digits(p); return d.length === 10 && /^[6-9]/.test(d); };

  /* practice data from the Figma "Book a demo" design */
  const DEMO_PTS = [{ name: 'Anjali Menon', age: 34, gender: 'Female', reason: 'Toothache' }, { name: 'Rajesh Kumar', age: 45, gender: 'Male', reason: 'Filling check' }, { name: 'Soya Manas', age: 28, gender: 'Female', reason: 'Sensitivity' }, { name: 'Faizal Rahman', age: 52, gender: 'Male', reason: 'Scaling' }];
  const DEMO_DOCS = [
    { id: 'ann', name: 'Dr. Ann Joseph', short: 'Dr. Ann', role: 'General dentist', tone: 'blue', from: 570, booked: [600, 660] },
    { id: 'kuriyan', name: 'Dr. Kuriyan Jacob', short: 'Dr. Kuriyan', role: 'Orthodontist', tone: 'green', from: 570, booked: [570, 630] },
    { id: 'irene', name: 'Dr. Irene Simon', short: 'Dr. Irene', role: 'Root canal', tone: 'warm', from: 570, booked: [630, 690] },
    { id: 'rahulm', name: 'Dr. Rahul Mohan', short: 'Dr. Rahul', role: 'Implants', tone: 'lime', from: 840, booked: [870] },
  ];
  const demoSlots = (d) => Array.from({ length: 6 }, (_, i) => d.from + i * 30).map((t) => ({ t, free: !d.booked.includes(t) }));
  const METHODS = [
    { id: 'scan', icon: 'camera', t: 'Scan & upload', d: 'Photos or PDFs of your paper register.', f: 'PDF, JPG, PNG', accept: '.pdf,image/*' },
    { id: 'app', icon: 'transfer', t: 'Import from another app', d: 'An export file from your old software.', f: 'CSV, XLSX', pop: true, accept: '.csv,.xlsx,.xls' },
    { id: 'link', icon: 'globe', t: 'Paste a link', d: 'A Google Sheets or Drive link.', f: 'Google Sheets' },
  ];
  const STEPS = [['Profile setup', 'Tell your team who you are.', 'Set up your profile', 'Your team sees this on schedules and patient records.'],
    ['Import patients', 'Bring in the patients you already see.', 'Import your patients', 'Bring in your existing records so search works from day one.'],
    ['Book a demo', 'Practice booking with a sample patient.', 'Book a demo appointment', 'Practice once with a sample patient. Nothing here is saved to real records.']];

  const answerFree = (text) => {
    const t = text.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
    return has('import', 'csv', 'excel', 'xlsx', 'file', 'register', 'sheet', 'format') ? 'You can import a **CSV or Excel** export, **photos or PDFs** of a paper register, or a **Google Sheets link**. I match the columns and flag duplicates by phone number.'
      : has('duplicate') ? 'I check **phone numbers**. Family members who share a number are kept as separate patients and linked together.'
      : has('email', 'role', 'lock') ? 'Your **role and email** come from your clinic admin, so they are locked here. Ask your admin if either is wrong.'
      : has('phone', 'number', 'otp', 'mobile') ? 'Your mobile number is used for **OTP login** and **alerts**, like a doctor running late. Patients never see it.'
      : has('skip', 'later') ? 'You can skip any step. Come back any time from the sidebar menu → **Replay setup guide**.'
      : has('safe', 'secure', 'privacy', 'data') ? 'Patient data is **encrypted** and stays inside your clinic. The practice booking never touches real records.'
      : has('doctor', 'slot', 'book', 'time', 'cross') ? 'Pick a doctor, then a free slot. **Crossed-out** slots are already booked, and I mark the **earliest gap** for you.'
      : has('long', 'minute', 'how much') ? 'About **2 minutes**: your profile, a patient import and one practice booking.'
      : has('photo', 'picture', 'image') ? 'A photo is **optional**. Doctors see it next to your bookings, and you can add it later in Account settings.'
      : has('name') ? 'Your name shows on **every booking** you make, so doctors know who scheduled it.'
      : has('who are you', 'flo', 'help') ? 'I’m **Flo**, the Flow AI assistant in DentFlow. I watch your setup and help as you go. After setup, find me under **Ask Flow AI** in the top bar.'
      : 'I can help with your **profile**, **importing patients** and **booking**. Try “What file formats work?”';
  };
  const CHIPS = { 1: ['Why do you need my number?', 'Why is my email locked?'], 2: ['What file formats work?', 'What about duplicates?'], 3: ['What are crossed-out slots?', 'Is this saved?'] };

  /* Flo's chat: lines are queued and "typed" one after another */
  function useFloChat() {
    const [msgs, setMsgs] = useState([]); const [typing, setTyping] = useState(false); const [mood, setMood] = useState('idle'); const [bump, setBump] = useState(0);
    const q = useRef(Promise.resolve()); const alive = useRef(true); const ids = useRef(0); const seen = useRef({});
    useEffect(() => () => { alive.current = false; }, []);
    const say = (text, o = {}) => {
      if (o.key) { if (seen.current[o.key[0]] === o.key[1]) return; seen.current[o.key[0]] = o.key[1]; }
      if (o.me) setMsgs((x) => [...x, { id: ++ids.current, me: true, text: o.me }]);
      q.current = q.current.then(async () => {
        if (!alive.current) return; setTyping(true); setMood('think');
        await wait(o.fast ? 300 : Math.min(950, 320 + String(text).length * 6)); if (!alive.current) return;
        setTyping(false); setMsgs((x) => [...x.slice(-16), { id: ++ids.current, text }]); setMood(o.m || 'idle');
        if (o.m === 'happy') setBump((b) => b + 1);
        if (o.m) setTimeout(() => alive.current && setMood('idle'), 1800);
      });
    };
    return { msgs, typing, mood, bump, say };
  }

  function FloPanel({ chat, step, onAsk, onClose }) {
    const [q, setQ] = useState(''); const end = useRef();
    useEffect(() => { const el = end.current; if (el) el.scrollTop = el.scrollHeight; }, [chat.msgs.length, chat.typing]);
    const send = (e) => { e.preventDefault(); if (!q.trim()) return; onAsk(q.trim()); setQ(''); };
    return html`<aside className="ob2-flo" aria-label="Flo, your setup guide">
      <div className="ob2-flo-h"><${Flo} size=${60} mood=${chat.mood} float key=${'b' + chat.bump} bounce=${chat.bump > 0} /><div className="grow"><b>Flo</b><small><i></i>Flow AI · watching your setup</small></div>
        ${onClose && html`<button type="button" className="ob2-out" style=${{ height: 38, padding: '0 10px' }} aria-label="Close" onClick=${onClose}><${Icon} name="x" size=${18} /></button>`}</div>
      <div className="ob2-thread" ref=${end} aria-live="polite">${chat.msgs.map((m) => html`<div key=${m.id} className=${cx('ob2-b', m.me && 'me')}>${m.me ? m.text : rich(m.text)}</div>`)}
        ${chat.typing && html`<div className="ob2-b ob2-typing" aria-label="Flo is typing"><i></i><i></i><i></i></div>`}</div>
      <div className="ob2-chips">${(CHIPS[step] || []).map((c) => html`<button type="button" key=${c} onClick=${() => onAsk(c)}>${c}</button>`)}</div>
      <form className="ob2-ask" onSubmit=${send}><input id="ob2-ask" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flo anything…" aria-label="Ask Flo" autoComplete="off" /><button type="submit" disabled=${!q.trim()} aria-label="Send"><${Icon} name="send" size=${17} /></button></form></aside>`;
  }

  function Onboarding({ mobile, onDone }) {
    const { s, set } = useStore();
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const clinic = s.clinic.name;
    const chat = useFloChat(); const say = chat.say;
    const [step, setStep] = useState(1);
    const [v, setV] = useState(() => ({ name: DB && s.user.name && s.user.name !== (s.user.email || '').split('@')[0] ? s.user.name : '', phone: DB ? digits(s.user.phone || '').slice(-10) : '', photo: DB ? s.user.photo || null : null }));
    const [blur, setBlur] = useState({});
    const [imp, setImp] = useState({ method: null, status: 'idle' });
    const [demo, setDemo] = useState({ pi: 0, doc: null, time: null });
    const [booked, setBooked] = useState(null);
    const [sheet, setSheet] = useState(false);
    const photoRef = useRef(); const alive = useRef(true);
    useEffect(() => () => { alive.current = false; }, []);
    const ask = (t) => say(answerFree(t), { me: t });

    /* step intros */
    useEffect(() => {
      if (step === 1) { say(`Hi! I’m **Flo** 👋 You’ve been invited to join **${clinic}**.`); say(`Fill in your details on the left. I’ll keep an eye on them as you type.`); }
      if (step === 2) say(`Nice work, **${first(v.name)}**! 🎉 Now let’s bring in your patients. How do you keep records today?`, { m: 'happy' });
      if (step === 3) say(`Last step: a practice booking. **${DEMO_PTS[demo.pi].name}** just called with a **${DEMO_PTS[demo.pi].reason.toLowerCase()}**. Which doctor should see her?`);
      if (DB && step > 1 && step < 4) DB.setStep(step).catch(() => {});
    }, [step]);

    /* react to what is typed (after a short pause) */
    useEffect(() => {
      if (step !== 1 || !v.name) return; const t = setTimeout(() => { if (nameOk(v.name)) say(`Nice to meet you, **${first(v.name)}**! 😊 That’s how your name will appear on bookings.`, { m: 'happy', key: ['name', first(v.name).toLowerCase()] }); }, 900);
      return () => clearTimeout(t);
    }, [v.name]);
    useEffect(() => {
      if (step !== 1) return; const d = digits(v.phone); if (!d) return;
      const t = setTimeout(() => {
        if (d.length === 10 && /^[6-9]/.test(d)) say(`Got it ✓ I’ll use **${phoneFmt(d)}** for OTP login and delay alerts.`, { m: 'happy', key: ['phone', d] });
        else if (!/^[6-9]/.test(d)) say(`Hmm, Indian mobile numbers start with **6, 7, 8 or 9**.`, { m: 'oops', key: ['phone', 'start' + d[0]] });
      }, 650);
      return () => clearTimeout(t);
    }, [v.phone]);
    const onPhoneBlur = () => { setBlur((b) => ({ ...b, phone: true })); const d = digits(v.phone); if (d.length && d.length < 10) say(`That number has **${d.length} digits**. It needs **10**.`, { m: 'oops', key: ['phone', 'len' + d.length] }); };
    const hint = (k, t) => say(t, { key: ['hint', k], fast: true });

    const pickPhoto = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > 5e6) { say(`That image is over **5 MB**. Could you pick a smaller one?`, { m: 'oops' }); return; }
      const r = new FileReader(); r.onload = () => { setV((x) => ({ ...x, photo: r.result })); say(`Looking good! 📸 Doctors will see this next to your bookings.`, { m: 'happy' }); }; r.readAsDataURL(f);
    };
    const profileReady = nameOk(v.name) && phoneOk(v.phone);
    const saveProfile = () => {
      const name = v.name.trim(); setV((x) => ({ ...x, name }));
      set((x) => ({ ...x, user: { ...x.user, name, phone: v.phone, photo: v.photo } }));
      if (DB) DB.saveProfile({ name, phone: v.phone, photo: v.photo, step: 2 }).then((p) => { if (p && p.avatar_url) set((x) => ({ ...x, user: { ...x.user, photo: p.avatar_url } })); }).catch((e) => say(`I couldn’t save your profile: ${DB.friendly(e)} I’ll keep your details for now.`, { m: 'oops' }));
      setStep(2);
    };

    /* import */
    const pickMethod = (m) => {
      if (imp.status === 'run') return; setImp({ method: m.id, status: 'idle' });
      say({ scan: `Great. Upload clear photos of each **register page**, or PDFs. I’ll read names and phone numbers and flag anything unclear.`, app: `Good choice, most clinics do this. Drop your **CSV or Excel** export. I’ll match the columns for you.`, link: `Sure. Paste your **Google Sheets** link. Sharing must be set to **“Anyone with the link can view”**.` }[m.id], { key: ['method', m.id] });
    };
    const run = (label, job) => {
      const stages = ['Reading ' + label, 'Matching columns', 'Checking duplicates by phone'];
      setImp((x) => ({ ...x, status: 'run', pct: 0, label, stage: stages[0] })); say(`Reading **${label}**…`, { fast: true });
      const finish = (r) => {
        if (!alive.current) return; setImp((x) => ({ ...x, status: 'done', pct: 100, ...r }));
        if (r.queued) say(`Got it ✓ Files like these are checked by **our team**. Your patients will appear within **1 working day**.`, { m: 'happy' });
        else say(`Found **${r.n} patients**. ${r.dup} share a phone number, so I kept them as family.${r.check ? ` **${r.check}** need a quick check later.` : ''} Looks clean!`, { m: 'happy' });
      };
      let p = 0;
      if (DB && job) {
        const t = setInterval(() => { p = Math.min(90, p + 3); setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 80);
        job().then((r) => { clearInterval(t); finish(r); }).catch((e) => { clearInterval(t); setImp((x) => ({ ...x, status: 'idle' })); say(`That didn’t work: ${DB.friendly(e)} Try again, or skip and import later.`, { m: 'oops' }); });
        return;
      }
      const m = imp.method;
      const t = setInterval(() => { p += 4; if (p >= 100) { clearInterval(t); finish(m === 'scan' ? { n: 61, dup: 2, check: 4 } : m === 'link' ? { n: 132, dup: 3, check: 0 } : { n: 248, dup: 3, check: 1 }); } else setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 60);
    };
    const files = (list) => { if (!list || !list.length) return; const arr = Array.from(list); const label = arr.length > 1 ? `${arr.length} files` : arr[0].name;
      run(label, DB && (async () => { let last; for (const f of arr) last = await DB.importFile(imp.method, f); return arr.length > 1 ? { ...last, n: 0, queued: true } : last; })); };
    const team = () => { if (DB) DB.requestTeam().catch(() => {}); setImp((x) => ({ ...x, status: 'done', queued: true, n: 0, label: 'Migration request' })); say(`Done ✓ Our migration team will contact you within **1 working day**. Let’s carry on.`, { m: 'happy', me: 'Can your team move it for me?' }); };

    /* demo */
    const p = DEMO_PTS[demo.pi % DEMO_PTS.length];
    const doc = DEMO_DOCS.find((x) => x.id === demo.doc);
    const changePatient = () => { const np = DEMO_PTS[(demo.pi + 1) % DEMO_PTS.length]; setDemo((x) => ({ ...x, pi: x.pi + 1 })); say(`Switched to **${np.name}** (${np.reason.toLowerCase()}). Normally you’d search by name or phone.`); };
    const pickDoc = (d) => {
      setDemo((x) => ({ ...x, doc: d.id, time: null })); const free = demoSlots(d).filter((z) => z.free);
      say(d.from > 600 ? `**${d.short}** joins at **${tm(d.from)}**, so these are afternoon slots. I’d pick **${tm(free[0].t)}** ✨` : `Good pick! **${d.short}** is in today. Crossed-out slots are booked. I’d go with **${tm(free[0].t)}** ✨`, { key: ['doc', d.id] });
    };
    const pickTime = (t) => { setDemo((x) => ({ ...x, time: t })); say(`**${tm(t)}** with ${doc.short}. Press **Book appointment** when you’re ready.`, { key: ['time', doc.id + t], fast: true }); };
    const book = () => { setBooked({ p: p.name, d: doc.name, t: demo.time }); if (DB) DB.saveDemo({ patient: p.name, doctor: doc.name, minutes: demo.time }).catch(() => {}); say(`Booked! 🎉 That’s exactly how you’ll schedule every day.`, { m: 'happy' }); setTimeout(() => alive.current && setStep(4), 1200); };

    if (step === 4) return html`<${Done} s=${s} v=${v} imp=${imp} booked=${booked} finish=${() => onDone(first(v.name))} />`;

    /* ---------- step bodies ---------- */
    const d = digits(v.phone); const phoneErr = (blur.phone && d.length > 0 && d.length < 10) ? 'Enter all 10 digits.' : d.length && !/^[6-9]/.test(d) ? 'Indian mobile numbers start with 6, 7, 8 or 9.' : '';
    const body = step === 1 ? html`<div className="ob2-card">
        <div className="ob2-photo">${v.photo ? html`<img src=${v.photo} alt="Your profile photo" />` : html`<span className="ph"><${Icon} name="camera" size=${26} /></span>`}
          <div><b>Profile photo</b><small>Optional · JPG or PNG, up to 5 MB</small><input ref=${photoRef} type="file" accept="image/png,image/jpeg" hidden onChange=${pickPhoto} />
            <div className="ob2-row"><button type="button" className="ob2-out" onClick=${() => photoRef.current.click()}><${Icon} name="upload" size=${17} />${v.photo ? 'Change photo' : 'Upload photo'}</button>${v.photo && html`<button type="button" className="ob2-link" onClick=${() => setV((x) => ({ ...x, photo: null }))}>Remove</button>`}</div></div></div>
        <div className="ob2-grid">
          <div className="ob2-field"><label htmlFor="ob-name">Full name <em>*</em></label><div className=${cx('ob2-input', nameOk(v.name) && 'good')}><input id="ob-name" value=${v.name} autoComplete="name" placeholder="e.g. Priya Nair" onFocus=${() => hint('name', `Type your **full name**. Doctors see it on every booking you make.`)} onInput=${(e) => setV((x) => ({ ...x, name: e.target.value }))} />${nameOk(v.name) && html`<span className="ok"><${Icon} name="checkcircle" size=${18} /></span>`}</div></div>
          <div className="ob2-field"><label htmlFor="ob-phone">Mobile number <em>*</em></label><div className=${cx('ob2-input', phoneErr && 'bad', phoneOk(v.phone) && 'good')}><span className="pre">+91</span><input id="ob-phone" inputMode="numeric" autoComplete="tel-national" value=${d.replace(/^(\d{5})(\d)/, '$1 $2')} placeholder="98470 12345" aria-invalid=${!!phoneErr} aria-describedby="ob-phone-m"
            onFocus=${() => hint('phone', `Your **mobile number** is for OTP login and alerts. Patients never see it.`)} onBlur=${onPhoneBlur} onInput=${(e) => setV((x) => ({ ...x, phone: digits(e.target.value).slice(0, 10) }))} />${phoneOk(v.phone) && html`<span className="ok"><${Icon} name="checkcircle" size=${18} /></span>`}</div>
            <span id="ob-phone-m" className=${cx('ob2-msg', phoneErr && 'err')}>${phoneErr || 'Used for OTP login and alerts.'}</span></div></div>
        <div className="ob2-grid">
          <div className="ob2-field"><span className="l">Role</span><button type="button" className="ob2-lock" onClick=${() => hint('lock', `Your **role and email** were set by **${clinic}**. Only your clinic admin can change them.`)} aria-label=${'Role: ' + s.user.role + ', locked'}><${Icon} name="userid" size=${18} /><b>${s.user.role}</b><${Icon} name="lock" size=${16} /></button></div>
          <div className="ob2-field"><span className="l">Email</span><button type="button" className="ob2-lock" onClick=${() => hint('lock', `Your **role and email** were set by **${clinic}**. Only your clinic admin can change them.`)} aria-label=${'Email: ' + s.user.email + ', locked'}><${Icon} name="chat" size=${18} /><b>${s.user.email}</b><${Icon} name="lock" size=${16} /></button></div></div>
        <p className="ob2-legal">By continuing, you agree to Dentflow’s Terms of Service and Privacy Policy.</p></div>`
      : step === 2 ? html`<div className="ob2-card">
        <div className="ob2-sec">How do you keep patient records today?</div>
        <div className="ob2-opts" role="radiogroup" aria-label="Import method">${METHODS.map((m) => html`<button type="button" role="radio" aria-checked=${imp.method === m.id} key=${m.id} className=${cx('ob2-opt', imp.method === m.id && 'on')} onClick=${() => pickMethod(m)}>${m.pop && html`<span className="ob2-pop">Most popular</span>`}<span className="t"><${Icon} name=${m.icon} size=${21} /></span><b>${m.t}</b><span>${m.d}</span><em>${m.f}</em></button>`)}</div>
        ${imp.method && (imp.status === 'run' ? html`<div className="ob2-field"><div className="ob2-row" style=${{ justifyContent: 'space-between' }}><b>${imp.stage}…</b><b>${imp.pct}%</b></div><div className="ob2-prog"><i style=${{ width: imp.pct + '%' }}></i></div></div>`
          : imp.status === 'done' ? (imp.queued ? html`<div className="ob2-pt"><${Icon} name="checkcircle" size=${24} /><div className="grow"><b>Sent to our team</b><small>Your patients will appear within 1 working day.</small></div></div>`
            : html`<div className="ob2-stats"><div><b>${imp.n}</b><small>Patients found</small></div><div><b>${imp.dup}</b><small>Shared numbers</small></div><div><b>${imp.check}</b><small>Need a check</small></div></div>`)
          : imp.method === 'link' ? html`<${LinkBox} onRun=${(url) => run('your Google Sheet', DB && (() => DB.importLink(url)))} />`
          : html`<${DropBox} m=${METHODS.find((x) => x.id === imp.method)} onFiles=${files} onSample=${() => run(imp.method === 'scan' ? '3 register pages' : 'patients-export.csv')} onTeam=${imp.method === 'app' ? team : null} />`)}
        <span className="ob2-note"><${Icon} name="lock" size=${15} />Patient data is encrypted and never shared outside your clinic.</span></div>`
      : html`<div className="ob2-card">
        <div className="ob2-pt"><${Avatar} name=${p.name} size=${48} tone="warm" /><div className="grow"><b>${p.name}</b><small>${p.age} yrs · ${p.gender}</small></div><span className="ob2-tag"><${Icon} name="tooth" size=${14} />${p.reason}</span><button type="button" className="ob2-link" onClick=${changePatient}>Change</button></div>
        <div className="ob2-grid">
          <div className="ob2-field"><span className="l">1. Choose a doctor</span><div className="ob2-docs" role="radiogroup" aria-label="Doctor">${DEMO_DOCS.map((x) => html`<button type="button" role="radio" aria-checked=${demo.doc === x.id} key=${x.id} className=${cx('ob2-doc', demo.doc === x.id && 'on')} onClick=${() => pickDoc(x)}><${Avatar} name=${x.name} size=${38} tone=${x.tone} /><span className="grow"><b>${x.name}</b><small>${x.role}</small></span><em className=${cx(x.from > 600 && 'later')}>${x.from > 600 ? 'From ' + tm(x.from) : 'Available'}</em></button>`)}</div></div>
          <div className="ob2-field"><span className="l">2. Pick a time · Today</span>${doc ? html`<div className="ob2-slots" role="radiogroup" aria-label="Time">${(() => { const sl = demoSlots(doc); const best = sl.find((z) => z.free); return sl.map((z) => html`<button type="button" role="radio" aria-checked=${demo.time === z.t} key=${z.t} disabled=${!z.free} className=${cx('ob2-slot', best.t === z.t && demo.time !== z.t && 'best', demo.time === z.t && 'on')} onClick=${() => pickTime(z.t)}>${tm(z.t)}</button>`); })()}</div>`
            : html`<div className="ob2-empty"><${Icon} name="clock" size=${24} />Choose a doctor to see their free times.</div>`}</div></div></div>`;

    const acts = step === 1 ? html`<span className="sum">${profileReady ? html`<b>Looks good!</b> Continue to import patients.` : 'Fill in your name and mobile number.'}</span><button type="button" className="ob2-btn" disabled=${!profileReady} onClick=${saveProfile}>Continue<span className="arr"><${Icon} name="arrowright" size=${15} /></span></button>`
      : step === 2 ? html`<button type="button" className="ob2-out" onClick=${() => setStep(1)}>Back</button><span className="sum">${imp.status === 'done' ? html`<b>${imp.queued ? 'Request sent' : imp.n + ' patients'}</b> ready` : ''}</span><button type="button" className="ob2-link" onClick=${() => { say('No problem. You can import any time from **Patients → Import records**.'); setStep(3); }}>Skip for now</button>
          <button type="button" className="ob2-btn" disabled=${imp.status !== 'done'} onClick=${() => setStep(3)}>${imp.status === 'done' && !imp.queued ? `Import ${imp.n} patients` : 'Continue'}<span className="arr"><${Icon} name="arrowright" size=${15} /></span></button>`
      : html`<button type="button" className="ob2-out" onClick=${() => setStep(2)}>Back</button><span className="sum">${doc && demo.time ? html`<b>${p.name}</b> · ${doc.name} · <b>${tm(demo.time)}</b>` : ''}</span><button type="button" className="ob2-link" onClick=${() => { setBooked(null); setStep(4); }}>Skip for now</button>
          <button type="button" className="ob2-btn" disabled=${!(doc && demo.time)} onClick=${book}><${Icon} name="check" size=${18} />Book appointment</button>`;

    const last = [...chat.msgs].reverse().find((m) => !m.me);
    return html`<div className=${cx('ob2', mobile && 'm')}>
      ${!mobile && html`<aside className="ob2-rail"><div className="ob2-logo"><i><${Icon} name="tooth" size=${20} /></i>Dentflow</div>
        <ol className="ob2-steps">${STEPS.map(([t, dd], i) => html`<li key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><span className="ob2-dot">${step > i + 1 ? html`<${Icon} name="check" size=${16} />` : i + 1}</span><div><small>STEP ${i + 1}</small><b>${t}</b><span className="d">${dd}</span>
          ${i === 0 && step > 1 && html`<div className="ob2-got"><em><${Icon} name="check" size=${14} />${v.name}</em><em><${Icon} name="check" size=${14} />${phoneFmt(v.phone)}</em></div>`}
          ${i === 1 && step > 2 && html`<div className="ob2-got"><em><${Icon} name="check" size=${14} />${imp.status === 'done' ? (imp.queued ? 'Sent to our team' : imp.n + ' patients') : 'Import later'}</em></div>`}</div></li>`)}</ol>
        <div className="ob2-secure"><${Icon} name="lock" size=${18} />Your clinic’s data is encrypted and stored securely.</div></aside>`}
      <main className="ob2-main">
        ${mobile && html`<div className="ob2-mtop"><i className="lg"><${Icon} name="tooth" size=${16} /></i>Dentflow<div className="ob2-bars">${[1, 2, 3].map((i) => html`<i key=${i} className=${cx(step >= i && 'on')}></i>`)}</div></div>`}
        ${mobile && html`<button type="button" className="ob2-strip" onClick=${() => setSheet(true)} aria-label="Open chat with Flo"><${Flo} size=${38} mood=${chat.mood} /><span className="t">${chat.typing ? 'Flo is typing…' : last ? rich(last.text) : 'Hi! I’m Flo.'}</span><${Icon} name="chat" size=${18} /></button>`}
        <div className="ob2-head">${!mobile && html`<div className="ob2-kicker"><div className="ob2-bars">${[1, 2, 3].map((i) => html`<i key=${i} className=${cx(step >= i && 'on')}></i>`)}</div>Step ${step} of 3</div>`}<h1>${STEPS[step - 1][2]}</h1><p>${STEPS[step - 1][3]}</p></div>
        <div className="ob2-body">${body}</div>
        <div className="ob2-acts">${acts}</div>
      </main>
      ${!mobile && html`<${FloPanel} chat=${chat} step=${step} onAsk=${ask} />`}
      ${mobile && sheet && html`<div className="ob2-sheet" onClick=${(e) => e.target === e.currentTarget && setSheet(false)}><${FloPanel} chat=${chat} step=${step} onAsk=${ask} onClose=${() => setSheet(false)} /></div>`}
    </div>`;
  }

  function DropBox({ m, onFiles, onSample, onTeam }) {
    const ref = useRef(); const [over, setOver] = useState(false);
    return html`<div className="ob2-field"><div className=${cx('ob2-drop', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
      <b>Drop ${m.id === 'scan' ? 'photos or PDFs of your register' : 'your export file'} here</b><span>${m.f}</span>
      <div className="ob2-row" style=${{ justifyContent: 'center' }}><input ref=${ref} type="file" accept=${m.accept} multiple=${m.id === 'scan'} hidden onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} />
        <button type="button" className="ob2-out" onClick=${() => ref.current.click()}><${Icon} name="upload" size=${17} />Choose ${m.id === 'scan' ? 'files' : 'file'}</button><button type="button" className="ob2-out" onClick=${onSample}><${Icon} name="sparkles" size=${16} />Try a sample</button></div></div>
      ${onTeam && html`<button type="button" className="ob2-link" style=${{ alignSelf: 'flex-start' }} onClick=${onTeam}>Rather not? Our team can move it for free</button>`}</div>`;
  }
  function LinkBox({ onRun }) {
    const [url, setUrl] = useState(''); const [err, setErr] = useState('');
    const go = (e) => { e.preventDefault(); if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(url.trim())) { setErr('Paste a link that starts with https://docs.google.com or https://drive.google.com'); return; } setErr(''); onRun(url.trim()); };
    return html`<form className="ob2-field" onSubmit=${go}><label htmlFor="ob-url">Google Sheets link</label><div className="ob2-row" style=${{ flexWrap: 'nowrap' }}><div className=${cx('ob2-input', err && 'bad')} style=${{ flex: 1 }}><input id="ob-url" value=${url} onInput=${(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" /></div><button type="submit" className="ob2-btn">Check link</button></div>
      ${err ? html`<span className="ob2-msg err" role="alert">${err}</span>` : html`<button type="button" className="ob2-link" style=${{ alignSelf: 'flex-start' }} onClick=${() => setUrl('https://docs.google.com/spreadsheets/d/smilecare-patients')}>Use a sample link</button>`}</form>`;
  }

  /* success: a dark "you're in" moment with a staff ID card that tilts with the mouse */
  function Done({ s, v, imp, booked, finish }) {
    const card = useRef();
    const sparks = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ l: Math.random() * 100, t: Math.random() * 100, d: Math.random() * 2.4, c: ['#D6FB00', '#6EF5FF', '#8C84FF'][i % 3] })), []);
    const tilt = (e) => { const el = card.current; if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = el.getBoundingClientRect(); const x = (e.clientX - (r.left + r.width / 2)) / r.width; const y = (e.clientY - (r.top + r.height / 2)) / r.height; el.style.transform = `rotateY(${Math.max(-14, Math.min(14, x * 16))}deg) rotateX(${Math.max(-12, Math.min(12, -y * 14))}deg)`; };
    const reset = () => { if (card.current) card.current.style.transform = ''; };
    const nm = v.name || s.user.name;
    return html`<div className="obd" onMouseMove=${tilt} onMouseLeave=${reset}>
      ${sparks.map((x, i) => html`<i key=${i} className="obd-spark" style=${{ left: x.l + '%', top: x.t + '%', background: x.c, animationDelay: x.d + 's' }}></i>`)}
      <div className="obd-in">
        <div>
          <span className="obd-k"><${Icon} name="sparkles" size=${15} />SETUP COMPLETE</span>
          <h1>You’re in, <span>${first(nm) || 'there'}</span>.<br />The front desk is yours.</h1>
          <p className="obd-p">Your staff card is ready for <b>${s.clinic.name}</b>. I’ll be in the top bar under <b>Ask Flow AI</b> whenever you need me.</p>
          <div className="obd-list">
            <div><span className="n"><${Icon} name="userid" size=${18} /></span><span><b>Profile ready</b><small>${nm}${v.phone ? ' · ' + phoneFmt(v.phone) : ''}</small></span></div>
            <div><span className=${cx('n', imp.status !== 'done' && 'off')}><${Icon} name="users" size=${18} /></span><span><b>${imp.status === 'done' ? (imp.queued ? 'Patients on the way' : imp.n + ' patients imported') : 'Patients: import later'}</b><small>${imp.status === 'done' ? (imp.queued ? 'Our team adds them within 1 working day' : 'Search works from day one') : 'Patients → Import records'}</small></span></div>
            <div><span className=${cx('n', !booked && 'off')}><${Icon} name="calendar" size=${18} /></span><span><b>${booked ? 'First booking practised' : 'Practice booking skipped'}</b><small>${booked ? `${booked.p} · ${booked.d} · ${tm(booked.t)}` : 'Ask Flo to walk you through it later'}</small></span></div></div>
          <button type="button" className="obd-go" onClick=${finish}>Open my dashboard<i><${Icon} name="arrowright" size=${18} /></i></button>
        </div>
        <div className="obd-stage"><div className="obd-card" ref=${card}>
          <div className="obd-ch"><i><${Icon} name="tooth" size=${15} /></i>${s.clinic.name}<span>STAFF</span></div>
          <div className="obd-ph">${v.photo ? html`<img src=${v.photo} alt="" />` : html`<${Avatar} name=${nm} size=${104} tone="blue" />`}</div>
          <h2>${nm}</h2><span className="obd-role">${s.user.role} · Front desk</span>
          <div className="obd-meta"><div><small>Mobile</small><b>${v.phone ? phoneFmt(v.phone) : '—'}</b></div><div><small>Patients</small><b>${imp.status === 'done' && !imp.queued ? imp.n : '—'}</b></div></div>
          <span className="obd-stamp">READY ✓</span>
          <span className="obd-flo"><${Flo} size=${84} mood="happy" float /></span></div></div>
      </div></div>`;
  }

  window.DFO = { Onboarding };
})();
