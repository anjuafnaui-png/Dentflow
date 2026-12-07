/* DentFlow receptionist onboarding (approved design): blue side panel with the 3 steps and Flo, the
   Flow AI character, who reacts to what the receptionist enters; the form sits on the right.
   Saves to Supabase when it is connected (window.DFDB). */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, useMemo, fmt, Icon, Avatar, cx, useStore } = D;
  const Flo = D.Flo;

  const css = `
.oc { --c-ink: #0E1A33; --c-ink2: #33415C; --c-muted: #5B6880; --c-faint: #8592AA; --c-line: #E3E8F1; --c-blue: #1A4FDC; --c-blue2: #1641B8; --c-soft: #EAF0FF; --c-lime: #D6FB00; --c-ok: #12733A; --c-err: #B42318;
  height: 100%; display: flex; overflow: hidden; background: #F3F6FB; color: var(--c-ink); font-family: var(--font); -webkit-font-smoothing: antialiased; }
.oc b { font-weight: 700; }
/* side panel */
.oc-rail { position: relative; flex: none; width: 400px; display: flex; flex-direction: column; padding: 40px 40px 28px; color: #fff; overflow: hidden;
  background: radial-gradient(70% 35% at 100% 0%, rgba(255, 255, 255, .14) 0%, transparent 60%), linear-gradient(170deg, #2563F0 0%, #1A4FDC 55%, #1745CC 100%); }
.oc-rail::before { content: ""; position: absolute; left: -180px; bottom: -120px; width: 460px; height: 460px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, .12); pointer-events: none; }
.oc-rail::after { content: ""; position: absolute; right: -90px; top: -90px; width: 260px; height: 260px; border-radius: 50%; background: rgba(255, 255, 255, .05); pointer-events: none; }
.oc-logo { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; font-size: 24px; font-weight: 700; letter-spacing: -.01em; }
.oc-logo i { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: #fff; color: var(--c-blue); }
.oc-steps { position: relative; z-index: 1; list-style: none; margin: 44px 0 0; padding: 0; }
.oc-steps li { position: relative; display: flex; gap: 18px; padding-bottom: 26px; }
.oc-steps li:not(:last-child)::after { content: ""; position: absolute; left: 15px; top: 38px; bottom: 2px; width: 2px; border-radius: 2px; background: rgba(255, 255, 255, .22); }
.oc-steps li.done:not(:last-child)::after { background: var(--c-lime); }
.oc-dot { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, .55); font-size: 13px; font-weight: 700; color: rgba(255, 255, 255, .85); }
.oc-steps .on .oc-dot { background: #fff; color: var(--c-blue); border-color: #fff; box-shadow: 0 0 0 6px rgba(255, 255, 255, .16); }
.oc-steps .done .oc-dot { background: var(--c-lime); border-color: var(--c-lime); color: var(--c-ink); }
.oc-steps small { display: block; font-size: 11px; font-weight: 700; letter-spacing: .1em; color: rgba(255, 255, 255, .65); }
.oc-steps b { display: block; margin-top: 3px; font-size: 17px; color: #fff; }
.oc-steps .d { display: block; margin-top: 3px; font-size: 14px; color: rgba(255, 255, 255, .75); }
.oc-steps li:not(.on):not(.done) b { color: rgba(255, 255, 255, .8); }
.oc-secure { position: relative; z-index: 1; margin-top: auto; padding-top: 16px; display: flex; gap: 10px; font-size: 13px; color: rgba(255, 255, 255, .78); }
/* Flo card */
.oc-flo { position: relative; z-index: 1; padding: 16px; border-radius: 22px; background: rgba(255, 255, 255, .12); border: 1px solid rgba(255, 255, 255, .24); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
.oc-flo-h { display: flex; align-items: center; gap: 12px; }
.oc-flo-h b { display: block; font-size: 15.5px; font-weight: 800; color: #fff; }
.oc-flo-h small { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: rgba(255, 255, 255, .8); }
.oc-flo-h small i { width: 7px; height: 7px; border-radius: 50%; background: var(--c-lime); box-shadow: 0 0 0 3px rgba(214, 251, 0, .25); }
.oc-flo-x { margin-left: auto; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; border: 0; background: rgba(255, 255, 255, .16); color: #fff; }
.oc-msgs { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
.oc-bub { padding: 12px 14px; border-radius: 6px 18px 18px 18px; background: #fff; color: var(--c-ink2); font-size: 14px; line-height: 1.5; box-shadow: 0 10px 24px rgba(10, 30, 120, .25); animation: ocIn .3s ease both; }
.oc-bub b { color: var(--c-ink); }
.oc-bub.me { align-self: flex-end; max-width: 85%; border-radius: 18px 6px 18px 18px; background: var(--c-lime); color: var(--c-ink); font-weight: 700; box-shadow: none; }
.oc-typing { display: inline-flex; gap: 5px; width: max-content; padding: 10px 14px; }
.oc-typing i { width: 7px; height: 7px; border-radius: 50%; background: #9AA8C2; animation: ocDot 1.1s infinite; } .oc-typing i:nth-child(2) { animation-delay: .15s; } .oc-typing i:nth-child(3) { animation-delay: .3s; }
.oc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.oc-chips button { display: inline-flex; align-items: center; gap: 4px; padding: 6px 11px; border-radius: 99px; border: 1px solid rgba(255, 255, 255, .3); background: rgba(255, 255, 255, .14); color: #fff; font: inherit; font-size: 12px; font-weight: 700; }
.oc-chips button:hover { background: rgba(255, 255, 255, .24); }
.oc-chips button.l { background: var(--c-lime); border-color: var(--c-lime); color: var(--c-ink); }
.oc-ask { display: flex; align-items: center; gap: 8px; margin-top: 12px; height: 44px; padding: 0 5px 0 14px; border-radius: 14px; background: rgba(255, 255, 255, .96); }
.oc-ask input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; padding: 0; font: inherit; font-size: 13.5px; color: var(--c-ink); outline: 0; box-shadow: none; }
.oc-ask input::placeholder { color: var(--c-faint); }
.oc-ask button { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; border: 0; background: var(--c-blue); color: var(--c-lime); } .oc-ask button:disabled { opacity: .5; }
/* main */
.oc-main { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden; }
.oc-main::before { content: ""; position: absolute; right: -120px; top: -140px; width: 420px; height: 420px; border-radius: 50%; background: rgba(214, 226, 250, .55); pointer-events: none; }
.oc-main::after { content: ""; position: absolute; right: -40px; top: 120px; width: 240px; height: 240px; border-radius: 50%; background: rgba(225, 233, 250, .6); pointer-events: none; }
.oc-top { position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; padding: 40px 56px 0; }
.oc-bars { display: flex; gap: 6px; } .oc-bars i { width: 40px; height: 4px; border-radius: 9px; background: #D5DCE8; } .oc-bars i.on { background: var(--c-blue); }
.oc.m .oc-help { height: 36px; padding: 0 12px; font-size: 13px; white-space: nowrap; }
.oc-top > span { font-size: 13.5px; font-weight: 600; color: var(--c-muted); white-space: nowrap; }
.oc-help { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 99px; border: 1px solid var(--c-line); background: #fff; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-ink); }
.oc-help:hover { border-color: var(--c-ink); }
.oc-col { position: relative; z-index: 1; width: min(540px, 100%); margin: 22px auto 0; padding: 0 0 32px; }
.oc-col.wide { width: min(820px, 100%); }
.oc-invite { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 99px; background: #EAF8EE; border: 1px solid #BEE6CA; color: var(--c-ok); font-size: 13px; font-weight: 700; }
.oc h1 { margin-top: 16px; display: flex; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 32px; font-weight: 700; letter-spacing: -.02em; line-height: 1.15; }
.oc-sub { margin-top: 8px; font-size: 15.5px; line-height: 1.55; color: var(--c-muted); }
.oc-card { margin-top: 20px; padding: 24px; border-radius: 22px; background: #fff; box-shadow: 0 1px 2px rgba(14, 26, 51, .04), 0 14px 40px rgba(30, 50, 100, .07); }
.oc-photo { display: flex; align-items: center; gap: 14px; padding-bottom: 20px; border-bottom: 1px solid #EDF1F7; }
.oc-photo img, .oc-ph { flex: none; width: 58px; height: 58px; border-radius: 50%; object-fit: cover; }
.oc-ph { display: grid; place-items: center; background: var(--c-soft); color: var(--c-blue); }
.oc-photo .grow b { font-size: 14.5px; } .oc-tag { margin-left: 6px; padding: 2px 8px; border-radius: 99px; background: #F1F4F9; font-size: 11px; font-weight: 700; color: var(--c-muted); }
.oc-photo small { display: block; margin-top: 3px; font-size: 12.5px; color: var(--c-faint); }
.oc-btn-o { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border-radius: 12px; border: 1px solid #DDE3EE; background: #fff; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-ink); white-space: nowrap; }
.oc-btn-o:hover { border-color: var(--c-ink); }
.oc-link { border: 0; background: transparent; padding: 4px 2px; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-blue); }
.oc-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.oc-field { margin-top: 16px; }
.oc-lab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 14px; font-weight: 700; }
.oc-lab em { display: inline-flex; align-items: center; gap: 4px; font-style: normal; font-size: 12.5px; font-weight: 700; color: var(--c-ok); }
.oc-lab em.g { color: var(--c-faint); font-weight: 600; } .oc-lab em.e { color: var(--c-err); }
.oc-in { display: flex; align-items: center; height: 50px; border-radius: 13px; border: 1.5px solid #DFE5EF; background: #fff; transition: border-color .15s, box-shadow .15s; }
.oc-in:focus-within { border-color: var(--c-blue); box-shadow: 0 0 0 4px rgba(26, 79, 220, .13); }
.oc-in.ok { border-color: #8FD1A8; } .oc-in.ok:focus-within { border-color: var(--c-blue); }
.oc-in.bad { border-color: var(--c-err); } .oc-in.bad:focus-within { box-shadow: 0 0 0 4px rgba(180, 35, 24, .12); }
.oc-in input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 14px; font: inherit; font-size: 15px; color: var(--c-ink); outline: 0; box-shadow: none; }
.oc-in input::placeholder { color: #A3ADC0; }
.oc-in .pre { display: flex; align-items: center; gap: 6px; padding: 0 12px 0 14px; border-right: 1px solid var(--c-line); font-weight: 700; }
.oc-sep { margin-top: 18px; padding-top: 18px; border-top: 1px solid #EDF1F7; }
.oc-lock { display: flex; align-items: center; gap: 12px; width: 100%; height: 48px; margin-top: 10px; padding: 0 14px; border-radius: 13px; border: 0; background: #F3F5F9; font: inherit; font-size: 15px; color: var(--c-ink); text-align: left; cursor: help; }
.oc-lock .ic { color: var(--c-muted); } .oc-lock b { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .oc-lock small { font-size: 12px; color: #98A2B3; }
.oc-cta { margin-top: 22px; display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; height: 52px; border-radius: 14px; border: 0; background: var(--c-blue); color: #fff; font: inherit; font-size: 15.5px; font-weight: 700; box-shadow: 0 10px 24px rgba(26, 79, 220, .28); transition: background .15s, transform .15s; }
.oc-cta:hover:not(:disabled), .oc-btn:hover:not(:disabled) { background: var(--c-blue2); transform: translateY(-1px); }
.oc-cta:disabled, .oc-btn:disabled { background: #A9BCEB; box-shadow: none; cursor: not-allowed; }
.oc-arr { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--c-lime); color: var(--c-ink); }
.oc-legal { margin-top: 18px; text-align: center; font-size: 12.5px; color: #98A2B3; }
.oc-acts { display: flex; align-items: center; gap: 12px; margin-top: 22px; }
.oc-skip { margin-right: auto; border: 0; background: transparent; padding: 6px 0; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-muted); }
.oc-skip:hover { color: var(--c-ink); }
.oc-btn { display: inline-flex; align-items: center; gap: 10px; height: 48px; padding: 0 8px 0 20px; border-radius: 14px; border: 0; background: var(--c-blue); color: #fff; font: inherit; font-size: 15px; font-weight: 700; box-shadow: 0 10px 22px rgba(26, 79, 220, .25); transition: background .15s, transform .15s; }
.oc-btn.w { padding: 0 18px; background: #fff; color: var(--c-ink); border: 1px solid #DDE3EE; box-shadow: none; } .oc-btn.w:hover { background: #fff; border-color: var(--c-ink); }
/* import */
.oc-opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 26px; }
.oc-opt { position: relative; display: flex; flex-direction: column; align-items: flex-start; min-height: 228px; padding: 22px; border-radius: 20px; border: 2px solid #fff; background: #fff; box-shadow: 0 14px 34px rgba(30, 50, 100, .06); font: inherit; color: var(--c-ink); text-align: left; transition: border-color .15s, box-shadow .15s, transform .15s; }
.oc-opt:hover { transform: translateY(-2px); border-color: #C9D6F5; }
.oc-opt.on { border-color: var(--c-blue); box-shadow: 0 0 0 5px rgba(26, 79, 220, .1), 0 14px 34px rgba(30, 50, 100, .08); }
.oc-opt .t { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; background: #F1F4F9; color: var(--c-ink2); }
.oc-opt.on .t { background: var(--c-blue); color: #fff; }
.oc-rd { position: absolute; top: 20px; right: 20px; width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid #CBD3E1; } .oc-opt.on .oc-rd { border: 7px solid var(--c-blue); }
.oc-opt b { margin-top: 18px; font-size: 16px; } .oc-opt p { margin-top: 6px; font-size: 13.5px; line-height: 1.5; color: var(--c-muted); }
.oc-opt footer { width: 100%; margin-top: auto; padding-top: 14px; border-top: 1px solid #EDF1F7; display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; font-weight: 600; color: var(--c-faint); }
.oc-pop { padding: 3px 10px; border-radius: 99px; background: var(--c-soft); color: var(--c-blue); font-size: 11.5px; font-weight: 800; }
.oc-strip { margin-top: 16px; display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-radius: 18px; border: 1.5px dashed #B9C8EE; background: #F7F9FF; animation: ocIn .3s ease both; }
.oc-strip.over { border-color: var(--c-blue); background: var(--c-soft); }
.oc-strip.solid { border-style: solid; border-color: #fff; background: #fff; box-shadow: 0 10px 28px rgba(30, 50, 100, .06); }
.oc-strip .ti { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--c-soft); color: var(--c-blue); }
.oc-strip .ti.ok { background: #E3F4E8; color: var(--c-ok); }
.oc-strip .grow { min-width: 0; } .oc-strip .grow > b { font-size: 14.5px; } .oc-strip small { display: block; margin-top: 2px; font-size: 12.5px; color: var(--c-muted); }
.oc-prog { height: 6px; margin-top: 8px; border-radius: 9px; background: #E3E9F5; overflow: hidden; } .oc-prog i { display: block; height: 100%; border-radius: 9px; background: var(--c-blue); transition: width .2s; }
.oc-strip .oc-in { flex: 1; height: 44px; }
.oc-err { display: block; margin-top: 6px; font-size: 13px; font-weight: 700; color: var(--c-err); }
.oc-note { display: flex; align-items: center; gap: 8px; margin-top: 22px; font-size: 13px; color: var(--c-muted); }
/* demo */
.oc-demo { padding: 3px 10px; border-radius: 99px; background: var(--c-lime); color: var(--c-ink); font-size: 12px; font-weight: 800; letter-spacing: .04em; }
.oc-info { display: flex; align-items: center; gap: 10px; margin-top: 20px; min-height: 46px; padding: 10px 16px; border-radius: 14px; background: var(--c-soft); color: #1F3FD0; font-size: 14px; font-weight: 600; }
.oc-sec { padding: 20px 24px; } .oc-sec + .oc-sec { border-top: 1px solid #EDF1F7; }
.oc-sh { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; font-size: 15.5px; font-weight: 700; }
.oc-n { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--c-soft); color: var(--c-blue); font-size: 12px; font-weight: 800; } .oc-n.ok { background: #E3F4E8; color: var(--c-ok); }
.oc-pt { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 16px; border: 1px solid #EDF1F7; }
.oc-pt b { font-size: 15.5px; } .oc-pt small { display: block; font-size: 13px; color: var(--c-muted); } .oc-pt .oc-link { margin-left: auto; }
.oc-docs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.oc-doc { position: relative; display: flex; flex-direction: column; align-items: flex-start; padding: 14px; border-radius: 16px; border: 2px solid #E6EBF3; background: #fff; font: inherit; color: var(--c-ink); text-align: left; transition: border-color .15s; }
.oc-doc:hover { border-color: #B9C8EE; } .oc-doc.on { border-color: var(--c-blue); background: #F5F8FF; }
.oc-doc b { margin-top: 12px; font-size: 14px; } .oc-doc small { font-size: 12.5px; color: var(--c-muted); }
.oc-doc em { display: flex; align-items: center; gap: 5px; margin-top: 8px; font-style: normal; font-size: 12px; font-weight: 700; color: var(--c-ok); } .oc-doc em::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; } .oc-doc em.l { color: #B54708; }
.oc-ck { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--c-blue); color: #fff; }
.oc-day { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--c-line); font-size: 13px; font-weight: 700; }
.oc-slots { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
.oc-slot { position: relative; height: 46px; border-radius: 12px; border: 1.5px solid #E6EBF3; background: #fff; font: inherit; font-size: 14.5px; font-weight: 700; color: var(--c-ink); }
.oc-slot:hover:not(:disabled) { border-color: #B9C8EE; }
.oc-slot:disabled { background: #F3F5F9; border-color: #F3F5F9; color: #A3ADC0; text-decoration: line-through; cursor: not-allowed; }
.oc-slot.on { background: var(--c-blue); border-color: var(--c-blue); color: #fff; }
.oc-pick { position: absolute; top: -10px; right: -6px; padding: 2px 7px; border-radius: 99px; background: var(--c-lime); color: var(--c-ink); font-size: 10.5px; font-weight: 800; text-decoration: none; }
.oc-empty { display: flex; align-items: center; justify-content: center; gap: 8px; height: 46px; border-radius: 12px; border: 1.5px dashed #D5DCE8; font-size: 13.5px; color: var(--c-muted); }
.oc-legend { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 12px; font-size: 12.5px; color: var(--c-muted); }
.oc-legend span { display: flex; align-items: center; gap: 6px; } .oc-legend i { width: 10px; height: 10px; border-radius: 3px; border: 1.5px solid #CBD3E1; } .oc-legend i.s { background: var(--c-blue); border-color: var(--c-blue); } .oc-legend i.b { background: #F3F5F9; border-color: #F3F5F9; } .oc-legend i.f { background: var(--c-lime); border-color: var(--c-lime); }
/* mobile */
.oc.m { flex-direction: column; }
.oc-mhead { flex: none; padding: 16px 16px 14px; color: #fff; background: linear-gradient(170deg, #2563F0 0%, #1A4FDC 60%, #1745CC 100%); }
.oc-mhead .oc-logo { font-size: 19px; } .oc-mhead .oc-logo i { width: 28px; height: 28px; }
.oc-msteps { display: flex; gap: 8px; margin-top: 14px; }
.oc-msteps span { flex: 1; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: rgba(255, 255, 255, .75); }
.oc-msteps .oc-dot { width: 24px; height: 24px; font-size: 11px; } .oc-msteps .on { color: #fff; } .oc-msteps .on .oc-dot { background: #fff; color: var(--c-blue); border-color: #fff; } .oc-msteps .done .oc-dot { background: var(--c-lime); border-color: var(--c-lime); color: var(--c-ink); }
.oc-mflo { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 14px; padding: 10px 12px; border-radius: 16px; border: 1px solid rgba(255, 255, 255, .24); background: rgba(255, 255, 255, .12); color: #fff; font: inherit; font-size: 13.5px; line-height: 1.45; text-align: left; }
.oc-mflo span.t { flex: 1; min-width: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .oc-mflo b { color: #fff; }
.oc.m .oc-top { padding: 16px 16px 0; } .oc.m .oc-col { padding: 0 16px 24px; margin-top: 14px; } .oc.m h1 { font-size: 24px; } .oc.m .oc-sub { font-size: 14.5px; }
.oc.m .oc-card { padding: 18px; } .oc.m .oc-sec { padding: 16px; }
.oc.m .oc-opts { grid-template-columns: minmax(0, 1fr); } .oc.m .oc-opt { min-height: 0; } .oc.m .oc-docs { grid-template-columns: repeat(2, minmax(0, 1fr)); } .oc.m .oc-slots { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.oc.m .oc-strip { flex-wrap: wrap; } .oc.m .oc-acts { flex-wrap: wrap; } .oc.m .oc-acts .oc-btn:last-child { flex: 1; justify-content: space-between; }
.oc-sheet { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; justify-content: flex-end; background: rgba(14, 26, 51, .4); }
.oc-sheet .oc-flo { border-radius: 24px 24px 0 0; padding: 18px 16px 22px; background: linear-gradient(170deg, #2563F0 0%, #1A4FDC 60%, #1745CC 100%); border: 0; animation: ocUp .25s ease both; }
body:has(.oc:not(.m)) .mode-switch { top: 10px; bottom: auto; right: auto; left: calc(200px + 50vw); transform: translateX(-50%); }
@keyframes ocIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes ocUp { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes ocDot { 0%, 60%, 100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
@media (max-width: 1180px) { .oc-rail { width: 330px; padding: 32px 26px 24px; } .oc-top { padding-left: 36px; padding-right: 36px; } .oc-col { padding-left: 36px; padding-right: 36px; } .oc-col.wide { width: 100%; } body:has(.oc:not(.m)) .mode-switch { left: calc(165px + 50vw); } }
@media (max-height: 820px) { .oc-steps { margin-top: 28px; } .oc-steps li { padding-bottom: 18px; } .oc-steps .d { display: none; } .oc-rail { padding-top: 30px; } }
@media (prefers-reduced-motion: reduce) { .oc * { animation: none !important; transition: none !important; } }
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
@keyframes obUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes obCard { from { opacity: 0; transform: translateY(60px) rotate(-6deg) scale(.9); } to { opacity: 1; transform: none; } }
@keyframes obStamp { from { opacity: 0; transform: rotate(-8deg) scale(2); } to { opacity: 1; transform: rotate(-8deg) scale(1); } }
@keyframes obTw { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
@media (max-width: 860px) { .obd { place-items: start center; overflow-y: auto; padding: 24px 16px; } .obd-in { grid-template-columns: 1fr; gap: 24px; } .obd-stage { order: -1; min-height: 0; padding-top: 40px; } .obd h1 { font-size: 34px; } .obd-card { width: min(320px, 100%); } .obd-stamp { right: -6px; } .obd-flo { right: -6px; } }

`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* icons not in the shared set */
  const sv = (d, size = 18, w = 2) => html`<svg className="ic" width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=${w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: d }}></svg>`;
  const IC = {
    help: (s) => sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/>', s),
    info: (s) => sv('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', s),
    mail: (s) => sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', s),
    scan: (s) => sv('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/>', s),
    link: (s) => sv('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', s),
    back: (s) => sv('<path d="M19 12H5M11 6l-6 6 6 6"/>', s),
    down: (s) => sv('<path d="M6 9l6 6 6-6"/>', s),
    user: (s) => sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>', s),
  };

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
    { id: 'scan', icon: 'scan', t: 'Scan & upload', d: 'Scan paper registers or upload files straight from your device.', f: 'PDF, JPG, PNG', accept: '.pdf,image/*' },
    { id: 'app', icon: 'transfer', t: 'Import from another app', d: 'Switching software? Upload an export file, or let our team move it for you.', f: 'CSV, XLSX', pop: true, accept: '.csv,.xlsx,.xls' },
    { id: 'link', icon: 'link', t: 'Paste a link', d: 'Paste a Google Sheets or Drive link. Make sure link sharing is on.', f: 'Google Sheets' },
  ];
  const STEPS = [['Profile setup', 'Tell your team who you are.'], ['Import patients', 'Bring in the patients you already see.'], ['Book a demo', 'Practice booking with a sample patient.']];

  const answerFree = (text) => {
    const t = text.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
    return has('import', 'csv', 'excel', 'xlsx', 'file', 'register', 'sheet', 'format') ? 'You can import a **CSV or Excel** export, **photos or PDFs** of a paper register, or a **Google Sheets link**. I match the columns for you.'
      : has('duplicate') ? 'I check **phone numbers**. Family members who share a number are kept as separate patients and linked together.'
      : has('change', 'later') && !has('skip') ? 'Yes. You can update your name, number and photo any time in **Account settings**. Role and email can only be changed by your clinic admin.'
      : has('email', 'role', 'lock') ? 'Your **role and email** come from your clinic admin, so they are locked here.'
      : has('phone', 'number', 'otp', 'mobile') ? 'Your mobile number is for **OTP login** and **alerts**, like a doctor running late. Patients never see it.'
      : has('skip') ? 'You can skip any step. Come back any time from the sidebar menu → **Replay setup guide**.'
      : has('saved', 'safe', 'secure', 'privacy', 'data') ? 'The practice booking is **never saved**, and patient data is **encrypted** inside your clinic.'
      : has('doctor', 'slot', 'book', 'time', 'cross') ? 'Crossed-out slots are **already booked**. I mark the **earliest free slot** as Flo’s pick.'
      : has('long', 'minute', 'how much') ? 'About **2 minutes**: your profile, a patient import and one practice booking.'
      : has('photo', 'picture', 'image') ? 'A photo is **optional**. Doctors see it next to your bookings.'
      : has('who', 'flo', 'help') ? 'I’m **Flo**, the Flow AI assistant. I watch your setup as you type. After setup you’ll find me under **Ask Flow AI**.'
      : 'I can help with your **profile**, **importing patients** and **booking**. Try “What file formats work?”';
  };
  const CHIPS = { 1: ['Why do you need my number?', 'Can I change this later?'], 2: ['What file formats work?', 'What about duplicates?'], 3: ['Pick for me', 'Is this saved?'] };

  /* Flo's messages are queued and "typed" one after another */
  function useFloChat() {
    const [msgs, setMsgs] = useState([]); const [typing, setTyping] = useState(false); const [mood, setMood] = useState('idle'); const [bump, setBump] = useState(0);
    const q = useRef(Promise.resolve()); const alive = useRef(true); const ids = useRef(0); const seen = useRef({}); const moodT = useRef();
    useEffect(() => () => { alive.current = false; clearTimeout(moodT.current); }, []);
    const say = (text, o = {}) => {
      if (o.key) { if (seen.current[o.key[0]] === o.key[1]) return; seen.current[o.key[0]] = o.key[1]; }
      if (o.me) setMsgs((x) => [...x.slice(-20), { id: ++ids.current, me: true, text: o.me }]);
      q.current = q.current.then(async () => {
        if (!alive.current) return; setTyping(true); setMood('think');
        await wait(o.fast ? 200 : Math.min(700, 250 + String(text).length * 4)); if (!alive.current) return;
        setTyping(false); setMsgs((x) => [...x.slice(-20), { id: ++ids.current, text }]); setMood(o.m || 'idle');
        if (o.m === 'happy') setBump((b) => b + 1);
        clearTimeout(moodT.current); if (o.m) moodT.current = setTimeout(() => alive.current && setMood('idle'), 1800);
      });
    };
    return { msgs, typing, mood, bump, say };
  }

  function FloCard({ chat, step, onAsk, onChip, onClose }) {
    const [q, setQ] = useState('');
    const last = chat.msgs.length - 1; const a = chat.msgs[last]; const b = chat.msgs[last - 1];
    const shown = a ? (b && b.me && !a.me ? [b, a] : [a]) : [];
    const send = (e) => { e.preventDefault(); if (!q.trim()) return; onAsk(q.trim()); setQ(''); };
    return html`<section className="oc-flo" aria-label="Flo, your setup guide">
      <div className="oc-flo-h"><${Flo} size=${50} mood=${chat.mood} float key=${'b' + chat.bump} bounce=${chat.bump > 0} /><div><b>Flo · Flow AI</b><small><i></i>Watching as you type</small></div>
        ${onClose && html`<button type="button" className="oc-flo-x" aria-label="Close" onClick=${onClose}><${Icon} name="x" size=${18} /></button>`}</div>
      <div className="oc-msgs" aria-live="polite">${shown.map((m) => html`<div key=${m.id} className=${cx('oc-bub', m.me && 'me')}>${m.me ? m.text : rich(m.text)}</div>`)}
        ${chat.typing && html`<div className="oc-bub oc-typing" aria-label="Flo is typing"><i></i><i></i><i></i></div>`}</div>
      <div className="oc-chips">${(CHIPS[step] || []).map((c) => html`<button type="button" key=${c} className=${cx(c === 'Pick for me' && 'l')} onClick=${() => onChip(c)}>${c === 'Pick for me' && html`<${Icon} name="sparkles" size=${13} />`}${c}</button>`)}</div>
      <form className="oc-ask" onSubmit=${send}><input id="oc-ask" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flo anything…" aria-label="Ask Flo" autoComplete="off" /><button type="submit" disabled=${!q.trim()} aria-label="Send"><${Icon} name="send" size=${16} /></button></form>
    </section>`;
  }

  function Onboarding({ mobile, onDone, preview }) {
    const { s, set } = useStore();
    const DB = !preview && window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const clinic = s.clinic.name;
    const chat = useFloChat(); const say = chat.say;
    const [step, setStep] = useState(1);
    const [v, setV] = useState(() => ({ name: DB && s.user.name && s.user.name !== (s.user.email || '').split('@')[0] ? s.user.name : '', phone: DB ? digits(s.user.phone || '').slice(-10) : '', photo: DB ? s.user.photo || null : null }));
    const [blur, setBlur] = useState(false);
    const [imp, setImp] = useState({ method: null, status: 'idle' });
    const [demo, setDemo] = useState({ pi: 0, doc: null, time: null });
    const [booked, setBooked] = useState(null);
    const [sheet, setSheet] = useState(false);
    const photoRef = useRef(); const mainRef = useRef(); const alive = useRef(true);
    useEffect(() => () => { alive.current = false; }, []);
    const ask = (t) => say(answerFree(t), { me: t });

    /* step intros */
    useEffect(() => {
      if (mainRef.current) mainRef.current.scrollTop = 0;
      if (step === 1) say(`Hi! I’m **Flo** 👋 You’ve been invited to join **${clinic}**. Start with your **full name**. I’ll watch as you type.`);
      if (step === 2) say(`Nice work, **${first(v.name)}**! 🎉 Now let’s bring in your patients. Most clinics pick **Import from another app**.`, { m: 'happy' });
      if (step === 3) say(`Last step: one practice booking. **${DEMO_PTS[demo.pi].name}** has a **${DEMO_PTS[demo.pi].reason.toLowerCase()}**. Pick a doctor first.`);
      if (DB && step > 1 && step < 4) DB.setStep(step).catch(() => {});
    }, [step]);

    /* reactions while typing */
    useEffect(() => {
      if (step !== 1 || !v.name) return;
      const t = setTimeout(() => { if (nameOk(v.name)) say(`Nice to meet you, **${first(v.name)}**! 😊 Now your **mobile number**. It’s for OTP login and delay alerts.`, { m: 'happy', key: ['name', first(v.name).toLowerCase()] }); }, 900);
      return () => clearTimeout(t);
    }, [v.name]);
    const pd = digits(v.phone);
    useEffect(() => {
      if (step !== 1 || !pd) return;
      const t = setTimeout(() => {
        if (!/^[6-9]/.test(pd)) say(`Hmm, Indian mobile numbers start with **6, 7, 8 or 9**. Could you check the first digit?`, { m: 'oops', key: ['phone', 'start' + pd[0]] });
        else if (pd.length === 10) say(nameOk(v.name) ? `Perfect ✓ Your **role and email** were set by **${clinic}**, so there’s nothing else to fill in. Press **Continue**.` : `Number looks good ✓ Now add your **full name**.`, { m: 'happy', key: ['phone', pd] });
      }, 650);
      return () => clearTimeout(t);
    }, [pd]);
    const onPhoneBlur = () => { setBlur(true); if (pd.length && pd.length < 10) say(`That number has **${pd.length} digits**. It needs **10**.`, { m: 'oops', key: ['phone', 'len' + pd.length] }); };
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
      say({ scan: `Great. Upload clear photos of each **register page**, or PDFs. I’ll read names and phone numbers and flag anything unclear.`, app: `Good choice, most clinics do this. Drop your **CSV or Excel** export. I’ll match the columns and catch duplicates by phone.`, link: `Sure. Paste your **Google Sheets** link. Sharing must be set to **“Anyone with the link can view”**.` }[m.id], { key: ['method', m.id] });
    };
    const run = (label, job) => {
      const stages = ['Reading ' + label, 'Matching columns', 'Checking duplicates by phone'];
      setImp((x) => ({ ...x, status: 'run', pct: 0, label, stage: stages[0] })); say(`Reading **${label}**…`, { fast: true });
      const finish = (r) => {
        if (!alive.current) return; setImp((x) => ({ ...x, status: 'done', pct: 100, label, ...r }));
        if (r.queued) say(`Got it ✓ Files like these are checked by **our team**. Your patients will appear within **1 working day**.`, { m: 'happy' });
        else say(`🎉 Found **${r.n} patients**. ${r.dup} share a phone number, so I kept them as family.${r.check ? ` **${r.check}** need a quick check later.` : ''} Looks clean!`, { m: 'happy' });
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
    const bestOf = (d) => demoSlots(d).find((z) => z.free);
    const changePatient = () => { const np = DEMO_PTS[(demo.pi + 1) % DEMO_PTS.length]; setDemo((x) => ({ ...x, pi: x.pi + 1 })); say(`Switched to **${np.name}** (${np.reason.toLowerCase()}). Normally you’d search by name or phone.`); };
    const pickDoc = (d) => {
      setDemo((x) => ({ ...x, doc: d.id, time: null })); const sl = demoSlots(d); const b = bestOf(d); const busy = sl.filter((z) => !z.free).map((z) => tm(z.t));
      say(d.from > 600 ? `**${d.short}** joins at **${tm(d.from)}**, so these are afternoon slots. I’d pick **${tm(b.t)}** ✨` : `Good pick! **${d.short}** is in today. ${busy.join(' and ')} ${busy.length > 1 ? 'are' : 'is'} booked, so **${tm(b.t)}** is the earliest gap ✨`, { m: 'happy', key: ['doc', d.id] });
    };
    const pickTime = (t) => { setDemo((x) => ({ ...x, time: t })); say(`**${tm(t)}** with ${doc.short}. Press **Book appointment** when you’re ready.`, { key: ['time', doc.id + t], fast: true }); };
    const pickForMe = () => { const d = doc || DEMO_DOCS[0]; const b = bestOf(d); setDemo((x) => ({ ...x, doc: d.id, time: b.t })); say(`Done ✓ I picked **${d.short}** at **${tm(b.t)}**, the earliest free slot. Press **Book appointment** to confirm.`, { me: 'Pick for me', m: 'happy' }); };
    const book = () => { setBooked({ p: p.name, d: doc.name, t: demo.time }); if (DB) DB.saveDemo({ patient: p.name, doctor: doc.name, minutes: demo.time }).catch(() => {}); say(`Booked! 🎉 That’s exactly how you’ll schedule every day.`, { m: 'happy' }); setTimeout(() => alive.current && setStep(4), 900); };
    const onChip = (c) => (c === 'Pick for me' ? (step === 3 ? pickForMe() : null) : ask(c));

    if (step === 4) return html`<${Done} s=${s} v=${v} imp=${imp} booked=${booked} finish=${() => onDone(first(v.name))} />`;

    /* ---------- step bodies ---------- */
    const phoneLab = !pd ? null : !/^[6-9]/.test(pd) ? html`<em className="e">Starts with 6–9</em>` : pd.length === 10 ? html`<em><${Icon} name="check" size=${14} />Valid number</em>` : html`<em className=${cx(blur ? 'e' : 'g')}>${pd.length} of 10 digits</em>`;
    const phoneBad = pd && (!/^[6-9]/.test(pd) || (blur && pd.length < 10));
    const lockTip = () => hint('lock', `Your **role and email** were set by **${clinic}**. Only your clinic admin can change them.`);

    const s1 = html`<div className="oc-col">
      <span className="oc-invite"><${Icon} name="checkcircle" size=${15} />You’ve been invited to join ${clinic}</span>
      <h1>Set up your profile</h1>
      <p className="oc-sub">This takes about a minute. Your team will see this on schedules and patient records.</p>
      <div className="oc-card">
        <div className="oc-photo">${v.photo ? html`<img src=${v.photo} alt="Your profile photo" />` : html`<span className="oc-ph">${IC.user(22)}</span>`}
          <div className="grow"><b>Profile photo</b><span className="oc-tag">Optional</span><small>JPG or PNG, up to 5 MB</small></div>
          <input ref=${photoRef} type="file" accept="image/png,image/jpeg" hidden onChange=${pickPhoto} />
          ${v.photo && html`<button type="button" className="oc-link" onClick=${() => setV((x) => ({ ...x, photo: null }))}>Remove</button>`}
          <button type="button" className="oc-btn-o" onClick=${() => photoRef.current.click()}><${Icon} name="upload" size=${17} />${v.photo ? 'Change' : 'Upload'}</button></div>
        <div className="oc-field"><label className="oc-lab" htmlFor="ob-name">Full name ${nameOk(v.name) && html`<em><${Icon} name="check" size=${14} />Looks good</em>`}</label>
          <div className=${cx('oc-in', nameOk(v.name) && 'ok')}><input id="ob-name" value=${v.name} autoComplete="name" placeholder="e.g. Priya Nair" onFocus=${() => !v.name && hint('name', `Type your **full name**. Doctors see it on every booking you make.`)} onInput=${(e) => setV((x) => ({ ...x, name: e.target.value }))} /></div></div>
        <div className="oc-field"><label className="oc-lab" htmlFor="ob-phone">Mobile number ${phoneLab}</label>
          <div className=${cx('oc-in', phoneBad && 'bad', phoneOk(v.phone) && 'ok')}><span className="pre">+91${IC.down(14)}</span><input id="ob-phone" inputMode="numeric" autoComplete="tel-national" value=${pd.replace(/^(\d{5})(\d)/, '$1 $2')} placeholder="10-digit mobile number" aria-invalid=${!!phoneBad}
            onFocus=${() => { setBlur(false); if (!pd) hint('phone', `Your **mobile number** is for OTP login and delay alerts. Patients never see it.`); }} onBlur=${onPhoneBlur} onInput=${(e) => setV((x) => ({ ...x, phone: digits(e.target.value).slice(0, 10) }))} /></div></div>
        <div className="oc-sep"><div className="oc-lab">Role & email <em className="g"><${Icon} name="lock" size=${13} />Set by your clinic</em></div>
          <button type="button" className="oc-lock" onClick=${lockTip} aria-label=${'Role: ' + s.user.role + ', set by your clinic'}><${Icon} name="userid" size=${18} /><b>${s.user.role}</b><small>Role</small></button>
          <button type="button" className="oc-lock" onClick=${lockTip} aria-label=${'Email: ' + s.user.email + ', set by your clinic'}>${IC.mail(18)}<b>${s.user.email}</b><small>Email</small></button></div>
        <button type="button" className="oc-cta" disabled=${!profileReady} onClick=${saveProfile}>Continue<span className="oc-arr"><${Icon} name="arrowright" size=${15} /></span></button>
      </div>
      <p className="oc-legal">By continuing, you agree to Dentflow’s Terms of Service and Privacy Policy.</p></div>`;

    const m = METHODS.find((x) => x.id === imp.method);
    const s2 = html`<div className="oc-col wide" style=${{ marginTop: mobile ? 14 : 56 }}>
      <h1>Bring in your existing patients</h1>
      <p className="oc-sub">Pick how you’d like to import them. You can always add more patients later.</p>
      <div className="oc-opts" role="radiogroup" aria-label="Import method">${METHODS.map((x) => html`<button type="button" role="radio" aria-checked=${imp.method === x.id} key=${x.id} className=${cx('oc-opt', imp.method === x.id && 'on')} onClick=${() => pickMethod(x)}>
        <span className="oc-rd"></span><span className="t">${x.icon === 'transfer' ? html`<${Icon} name="transfer" size=${20} />` : IC[x.icon](20)}</span><b>${x.t}</b><p>${x.d}</p><footer><span>${x.f}</span>${x.pop && html`<span className="oc-pop">Most popular</span>`}</footer></button>`)}</div>
      ${m && (imp.status === 'run' ? html`<div className="oc-strip solid"><${Flo} size=${40} mood="think" /><div className="grow" style=${{ flex: 1 }}><b>${imp.stage}…</b><div className="oc-prog"><i style=${{ width: imp.pct + '%' }}></i></div></div><b>${imp.pct}%</b></div>`
        : imp.status === 'done' ? html`<div className="oc-strip solid"><span className="ti ok"><${Icon} name="checkcircle" size=${20} /></span><div className="grow" style=${{ flex: 1 }}>${imp.queued ? html`<b>Sent to our team</b><small>Your patients will appear within 1 working day.</small>` : html`<b>${imp.n} patients ready to import</b><small>${imp.dup} shared numbers · ${imp.check} need a check · from ${imp.label}</small>`}</div>${!imp.queued && html`<button type="button" className="oc-link" onClick=${() => setImp({ method: imp.method, status: 'idle' })}>Redo</button>`}</div>`
        : m.id === 'link' ? html`<${LinkStrip} onRun=${(url) => run('your Google Sheet', DB && (() => DB.importLink(url)))} />`
        : html`<${DropStrip} m=${m} onFiles=${files} onSample=${() => run(m.id === 'scan' ? '3 register pages' : 'patients-export.csv')} onTeam=${m.id === 'app' ? team : null} />`)}
      <p className="oc-note"><${Icon} name="lock" size=${14} />Patient data is encrypted and never shared outside your clinic.</p>
      <div className="oc-acts"><button type="button" className="oc-skip" onClick=${() => { say('No problem. You can import any time from **Patients → Import records**.'); setStep(3); }}>Skip for now</button>
        <button type="button" className="oc-btn w" onClick=${() => setStep(1)}>${IC.back(16)}Back</button>
        <button type="button" className="oc-btn" disabled=${imp.status !== 'done'} onClick=${() => setStep(3)}>${imp.status === 'done' && !imp.queued ? `Import ${imp.n} & continue` : 'Continue'}<span className="oc-arr"><${Icon} name="arrowright" size=${15} /></span></button></div></div>`;

    const best = doc && bestOf(doc);
    const s3 = html`<div className="oc-col wide">
      <h1>Book a demo appointment <span className="oc-demo">DEMO</span></h1>
      <p className="oc-sub">Walk through one booking with a sample patient. It’s exactly how you’ll schedule every day.</p>
      <div className="oc-info">${IC.info(17)}This is practice only. Nothing is saved to your clinic’s records.</div>
      <div className="oc-card" style=${{ padding: 0, marginTop: 16 }}>
        <div className="oc-sec"><div className="oc-sh"><span className="oc-n ok"><${Icon} name="check" size=${13} /></span>Patient</div>
          <div className="oc-pt"><${Avatar} name=${p.name} size=${42} tone="warm" /><div><b>${p.name}</b><small>${p.age} yrs · ${p.gender} · ${p.reason}</small></div><button type="button" className="oc-link" onClick=${changePatient}>Change</button></div></div>
        <div className="oc-sec"><div className="oc-sh"><span className=${cx('oc-n', doc && 'ok')}>${doc ? html`<${Icon} name="check" size=${13} />` : 2}</span>Doctor</div>
          <div className="oc-docs" role="radiogroup" aria-label="Doctor">${DEMO_DOCS.map((d) => html`<button type="button" role="radio" aria-checked=${demo.doc === d.id} key=${d.id} className=${cx('oc-doc', demo.doc === d.id && 'on')} onClick=${() => pickDoc(d)}>
            ${demo.doc === d.id && html`<span className="oc-ck"><${Icon} name="check" size=${13} /></span>`}<${Avatar} name=${d.name} size=${38} tone=${d.tone} /><b>${d.name}</b><small>${d.role}</small><em className=${cx(d.from > 600 && 'l')}>${d.from > 600 ? 'From ' + tm(d.from) : 'Available'}</em></button>`)}</div></div>
        <div className="oc-sec"><div className="oc-sh"><span className=${cx('oc-n', demo.time && 'ok')}>${demo.time ? html`<${Icon} name="check" size=${13} />` : 3}</span>Time<span className="oc-day"><${Icon} name="calendar" size=${15} />Today</span></div>
          ${doc ? html`<div className="oc-slots" role="radiogroup" aria-label="Time">${demoSlots(doc).map((z) => html`<button type="button" role="radio" aria-checked=${demo.time === z.t} key=${z.t} disabled=${!z.free} className=${cx('oc-slot', demo.time === z.t && 'on')} onClick=${() => pickTime(z.t)}>${tm(z.t)}${best && best.t === z.t && html`<span className="oc-pick">Flo’s pick</span>`}</button>`)}</div>
            <div className="oc-legend"><span><i></i>Available</span><span><i className="s"></i>Selected</span><span><i className="b"></i>Booked</span><span><i className="f"></i>Flo’s pick</span></div>`
            : html`<div className="oc-empty"><${Icon} name="clock" size=${16} />Choose a doctor to see free times.</div>`}</div>
      </div>
      <div className="oc-acts"><button type="button" className="oc-skip" onClick=${() => { setBooked(null); setStep(4); }}>Skip for now</button>
        <button type="button" className="oc-btn w" onClick=${() => setStep(2)}>${IC.back(16)}Back</button>
        <button type="button" className="oc-btn" disabled=${!(doc && demo.time)} onClick=${book}>Book appointment<span className="oc-arr"><${Icon} name="arrowright" size=${15} /></span></button></div></div>`;

    const card = (close) => html`<${FloCard} chat=${chat} step=${step} onAsk=${ask} onChip=${onChip} onClose=${close} />`;
    const lastAi = [...chat.msgs].reverse().find((x) => !x.me);
    return html`<div className=${cx('oc', mobile && 'm')}>
      ${mobile ? html`<header className="oc-mhead"><div className="oc-logo"><i><${Icon} name="tooth" size=${16} /></i>Dentflow</div>
          <div className="oc-msteps">${STEPS.map(([t], i) => html`<span key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><i className="oc-dot">${step > i + 1 ? html`<${Icon} name="check" size=${12} />` : i + 1}</i>${t}</span>`)}</div>
          <button type="button" className="oc-mflo" onClick=${() => setSheet(true)} aria-label="Open chat with Flo"><${Flo} size=${36} mood=${chat.mood} /><span className="t">${chat.typing ? 'Flo is typing…' : lastAi ? rich(lastAi.text) : 'Hi! I’m Flo.'}</span><${Icon} name="chat" size=${18} /></button></header>`
        : html`<aside className="oc-rail"><div className="oc-logo"><i><${Icon} name="tooth" size=${18} /></i>Dentflow</div>
          <ol className="oc-steps">${STEPS.map(([t, d], i) => html`<li key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><span className="oc-dot">${step > i + 1 ? html`<${Icon} name="check" size=${15} />` : i + 1}</span><div><small>STEP ${i + 1}</small><b>${t}</b><span className="d">${d}</span></div></li>`)}</ol>
          ${card(null)}
          <div className="oc-secure"><${Icon} name="lock" size=${16} />Your clinic’s data is encrypted and stored securely.</div></aside>`}
      <main className="oc-main" ref=${mainRef}>
        <div className="oc-top"><div className="oc-bars">${[1, 2, 3].map((i) => html`<i key=${i} className=${cx(step >= i && 'on')}></i>`)}</div><span>Step ${step} of 3</span>
          <button type="button" className="oc-help" onClick=${() => { if (mobile) setSheet(true); ask('What can you help me with?'); }}>${IC.help(16)}Need help?</button></div>
        ${step === 1 ? s1 : step === 2 ? s2 : s3}
      </main>
      ${mobile && sheet && html`<div className="oc-sheet" onClick=${(e) => e.target === e.currentTarget && setSheet(false)}>${card(() => setSheet(false))}</div>`}
    </div>`;
  }

  function DropStrip({ m, onFiles, onSample, onTeam }) {
    const ref = useRef(); const [over, setOver] = useState(false);
    return html`<div className=${cx('oc-strip', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
      <span className="ti"><${Icon} name="upload" size=${19} /></span>
      <div className="grow" style=${{ flex: 1 }}><b>Drop ${m.id === 'scan' ? 'photos or PDFs of your register' : 'your export file'} here</b><small>${m.f}${onTeam ? html` · or <button type="button" className="oc-link" style=${{ padding: 0, fontSize: 12.5 }} onClick=${onTeam}>let our team move it for free</button>` : ''}</small></div>
      <input ref=${ref} type="file" accept=${m.accept} multiple=${m.id === 'scan'} hidden onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} />
      <button type="button" className="oc-btn-o" onClick=${() => ref.current.click()}>Choose ${m.id === 'scan' ? 'files' : 'file'}</button>
      <button type="button" className="oc-btn-o" onClick=${onSample}><${Icon} name="sparkles" size=${15} />Try a sample</button></div>`;
  }
  function LinkStrip({ onRun }) {
    const [url, setUrl] = useState(''); const [err, setErr] = useState('');
    const go = (e) => { e.preventDefault(); if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(url.trim())) { setErr('Paste a link that starts with https://docs.google.com or https://drive.google.com'); return; } setErr(''); onRun(url.trim()); };
    return html`<form onSubmit=${go}><div className="oc-strip"><span className="ti">${IC.link(19)}</span><div className=${cx('oc-in', err && 'bad')}><input id="ob-url" value=${url} onInput=${(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" aria-label="Google Sheets link" /></div>
      <button type="submit" className="oc-btn-o">Check link</button><button type="button" className="oc-link" onClick=${() => setUrl('https://docs.google.com/spreadsheets/d/smilecare-patients')}>Sample</button></div>
      ${err && html`<span className="oc-err" role="alert">${err}</span>`}</form>`;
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


  window.DFO_DEMO = { DEMO_DOCS, demoSlots, DEMO_NOW: 540 };
  window.DFO = { Onboarding };
})();
