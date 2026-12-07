/* DentFlow receptionist onboarding (approved design): blue side panel with the 3 steps and Flow AI,
   the clinic assistant, who reacts to what the receptionist enters; the form sits on the right.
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
.oc-rail { position: relative; flex: none; width: 400px; display: flex; flex-direction: column; padding: 36px 36px 24px; color: #fff; overflow: hidden;
  background: radial-gradient(70% 35% at 100% 0%, rgba(255, 255, 255, .14) 0%, transparent 60%), linear-gradient(170deg, #2563F0 0%, #1A4FDC 55%, #1745CC 100%); }
.oc-rail::before { content: ""; position: absolute; left: -180px; bottom: -120px; width: 460px; height: 460px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, .12); pointer-events: none; }
.oc-rail::after { content: ""; position: absolute; right: -90px; top: -90px; width: 260px; height: 260px; border-radius: 50%; background: rgba(255, 255, 255, .05); pointer-events: none; }
.oc-logo { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; font-size: 24px; font-weight: 700; letter-spacing: -.01em; }
.oc-logo i { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: #fff; color: var(--c-blue); }
.oc-steps { position: relative; z-index: 1; list-style: none; margin: 34px 0 26px; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.oc-steps li { position: relative; display: flex; align-items: center; gap: 14px; padding: 8px 14px 8px 8px; border-radius: 14px; font-size: 16px; font-weight: 700; color: rgba(255, 255, 255, .72); transition: background .2s; }
.oc-steps li.on { background: rgba(255, 255, 255, .13); color: #fff; }
.oc-steps li.done { color: #fff; }
.oc-steps li:not(:last-child)::after { content: ""; position: absolute; left: 23px; top: 42px; height: 18px; width: 2px; border-radius: 2px; background: rgba(255, 255, 255, .22); }
.oc-steps li.done:not(:last-child)::after { background: var(--c-lime); }
.oc-dot { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, .55); font-size: 13px; font-weight: 700; color: rgba(255, 255, 255, .85); }
.oc-steps .on .oc-dot { background: #fff; color: var(--c-blue); border-color: #fff; }
.oc-steps .done .oc-dot { background: var(--c-lime); border-color: var(--c-lime); color: var(--c-ink); }
.oc-secure { position: relative; z-index: 1; margin-top: auto; padding-top: 16px; display: flex; gap: 10px; font-size: 13px; color: rgba(255, 255, 255, .78); }
/* Flo card */
.oc-flo { position: relative; z-index: 1; display: flex; flex-direction: column; min-height: 0; padding: 16px; border-radius: 22px; background: rgba(255, 255, 255, .12); border: 1px solid rgba(255, 255, 255, .24); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
.oc-flo-h { display: flex; align-items: center; gap: 12px; }
.oc-flo-h b { display: block; font-size: 15.5px; font-weight: 800; color: #fff; }
.oc-flo-h small { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: rgba(255, 255, 255, .8); }
.oc-flo-h small i { width: 7px; height: 7px; border-radius: 50%; background: var(--c-lime); box-shadow: 0 0 0 3px rgba(214, 251, 0, .25); }
.oc-flo-x { margin-left: auto; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; border: 0; background: rgba(255, 255, 255, .16); color: #fff; }
.oc-msgs { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; min-height: 0; overflow-y: auto; scrollbar-width: none; }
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
.oc-top { position: relative; z-index: 1; flex: none; display: flex; align-items: center; gap: 14px; padding: 28px 48px 0; }
.oc-bars { display: flex; gap: 6px; } .oc-bars i { width: 40px; height: 4px; border-radius: 9px; background: #D5DCE8; } .oc-bars i.on { background: var(--c-blue); }
.oc.m .oc-help { height: 36px; padding: 0 12px; font-size: 13px; white-space: nowrap; }
.oc-top > span { font-size: 13.5px; font-weight: 600; color: var(--c-muted); white-space: nowrap; }
.oc-help { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 99px; border: 1px solid var(--c-line); background: #fff; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-ink); }
.oc-help:hover { border-color: var(--c-ink); }
.oc-col { position: relative; z-index: 1; width: min(560px, 100%); margin: auto; padding: 18px 0 24px; }
.oc-col.wide { width: min(820px, 100%); }
.oc-invite { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 99px; background: #EAF8EE; border: 1px solid #BEE6CA; color: var(--c-ok); font-size: 13px; font-weight: 700; }
.oc h1 { margin-top: 12px; display: flex; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 30px; font-weight: 700; letter-spacing: -.02em; line-height: 1.15; }
.oc-sub { margin-top: 6px; font-size: 15px; line-height: 1.55; color: var(--c-muted); }
.oc-card { margin-top: 18px; padding: 22px; border-radius: 22px; background: #fff; box-shadow: 0 1px 2px rgba(14, 26, 51, .04), 0 14px 40px rgba(30, 50, 100, .07); }
.oc-photo { display: flex; align-items: center; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid #EDF1F7; }
.oc-photo img, .oc-ph { flex: none; width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
.oc-ph { display: grid; place-items: center; background: var(--c-soft); color: var(--c-blue); }
.oc-photo .grow b { font-size: 14.5px; } .oc-tag { margin-left: 6px; padding: 2px 8px; border-radius: 99px; background: #F1F4F9; font-size: 11px; font-weight: 700; color: var(--c-muted); }
.oc-photo small { display: block; margin-top: 3px; font-size: 12.5px; color: var(--c-faint); }
.oc-btn-o { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border-radius: 12px; border: 1px solid #DDE3EE; background: #fff; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-ink); white-space: nowrap; }
.oc-btn-o:hover { border-color: var(--c-ink); }
.oc-link { border: 0; background: transparent; padding: 4px 2px; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-blue); }
.oc-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.oc-field { margin-top: 14px; min-width: 0; }
@media (max-height: 820px) { .oc:not(.m) .oc-fields { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; } }
.oc-lab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 14px; font-weight: 700; }
.oc-lab em { display: inline-flex; align-items: center; gap: 4px; font-style: normal; font-size: 12.5px; font-weight: 700; color: var(--c-ok); }
.oc-lab em.g { color: var(--c-faint); font-weight: 600; } .oc-lab em.e { color: var(--c-err); }
.oc-in { display: flex; align-items: center; height: 48px; border-radius: 13px; border: 1.5px solid #DFE5EF; background: #fff; transition: border-color .15s, box-shadow .15s; }
.oc-in:focus-within { border-color: var(--c-blue); box-shadow: 0 0 0 4px rgba(26, 79, 220, .13); }
.oc-in.ok { border-color: #8FD1A8; } .oc-in.ok:focus-within { border-color: var(--c-blue); }
.oc-in.bad { border-color: var(--c-err); } .oc-in.bad:focus-within { box-shadow: 0 0 0 4px rgba(180, 35, 24, .12); }
.oc-in input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 14px; font: inherit; font-size: 15px; color: var(--c-ink); outline: 0; box-shadow: none; }
.oc-in input::placeholder { color: #A3ADC0; }
.oc-in .pre { display: flex; align-items: center; gap: 6px; padding: 0 12px 0 14px; border-right: 1px solid var(--c-line); font-weight: 700; }
.oc-sep { margin-top: 16px; padding-top: 16px; border-top: 1px solid #EDF1F7; }
.oc-locks { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 10px; }
.oc.m .oc-locks { grid-template-columns: minmax(0, 1fr); }
.oc-lock { display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; height: 46px; padding: 0 14px; border-radius: 13px; border: 0; background: #F3F5F9; font: inherit; font-size: 15px; color: var(--c-ink); text-align: left; cursor: help; }
.oc-lock .ic { color: var(--c-muted); } .oc-lock b { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .oc-lock small { font-size: 12px; color: #98A2B3; }
.oc-cta { margin-top: 18px; display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; height: 50px; border-radius: 14px; border: 0; background: var(--c-blue); color: #fff; font: inherit; font-size: 15.5px; font-weight: 700; box-shadow: 0 10px 24px rgba(26, 79, 220, .28); transition: background .15s, transform .15s; }
.oc-cta:hover:not(:disabled), .oc-btn:hover:not(:disabled) { background: var(--c-blue2); transform: translateY(-1px); }
.oc-cta:disabled, .oc-btn:disabled { background: #A9BCEB; box-shadow: none; cursor: not-allowed; }
.oc-arr { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--c-lime); color: var(--c-ink); }
.oc-legal { margin-top: 12px; text-align: center; font-size: 12.5px; color: #98A2B3; }
.oc-acts { display: flex; align-items: center; gap: 12px; margin-top: 18px; }
.oc-skip { margin-right: auto; border: 0; background: transparent; padding: 6px 0; font: inherit; font-size: 14px; font-weight: 700; color: var(--c-muted); }
.oc-skip:hover { color: var(--c-ink); }
.oc-btn { display: inline-flex; align-items: center; gap: 10px; height: 48px; padding: 0 8px 0 20px; border-radius: 14px; border: 0; background: var(--c-blue); color: #fff; font: inherit; font-size: 15px; font-weight: 700; box-shadow: 0 10px 22px rgba(26, 79, 220, .25); transition: background .15s, transform .15s; }
.oc-btn.w { padding: 0 18px; background: #fff; color: var(--c-ink); border: 1px solid #DDE3EE; box-shadow: none; } .oc-btn.w:hover { background: #fff; border-color: var(--c-ink); }
/* import */
.oc-opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 22px; }
.oc-opt { position: relative; display: flex; flex-direction: column; align-items: flex-start; min-height: 212px; padding: 20px; border-radius: 20px; border: 2px solid #fff; background: #fff; box-shadow: 0 14px 34px rgba(30, 50, 100, .06); font: inherit; color: var(--c-ink); text-align: left; transition: border-color .15s, box-shadow .15s, transform .15s; }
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
.oc-sec { padding: 14px 22px; } .oc-sec + .oc-sec { border-top: 1px solid #EDF1F7; }
.oc-sh { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 15px; font-weight: 700; }
.oc-sec.row { display: flex; align-items: center; gap: 16px; } .oc-sec.row .oc-sh { flex: none; width: 104px; margin: 0; }
.oc-n { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--c-soft); color: var(--c-blue); font-size: 12px; font-weight: 800; } .oc-n.ok { background: #E3F4E8; color: var(--c-ok); }
.oc-pt { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 10px; border-radius: 14px; background: #F6F8FC; }
.oc-pt b { font-size: 15px; } .oc-pt small { display: block; font-size: 12.5px; color: var(--c-muted); } .oc-pt .oc-link { margin-left: auto; padding: 6px 10px; }
.oc-docs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.oc-doc { position: relative; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 10px; border-radius: 14px; border: 2px solid #E6EBF3; background: #fff; font: inherit; color: var(--c-ink); text-align: left; transition: border-color .15s; }
.oc-doc:hover { border-color: #B9C8EE; } .oc-doc.on { border-color: var(--c-blue); background: #F5F8FF; }
.oc-doc .tx { min-width: 0; display: flex; flex-direction: column; }
.oc-doc b { font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .oc-doc small { font-size: 12px; color: var(--c-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.oc-doc em { display: flex; align-items: center; gap: 5px; margin-top: 2px; font-style: normal; font-size: 11.5px; font-weight: 700; color: var(--c-ok); white-space: nowrap; } .oc-doc em::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; } .oc-doc em.l { color: #B54708; }
.oc-ck { position: absolute; top: -7px; right: -7px; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--c-blue); color: #fff; box-shadow: 0 0 0 2px #fff; }
.oc-date { position: relative; margin-left: auto; }
.oc-day { display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 10px 0 12px; border-radius: 10px; border: 1px solid #DDE3EE; background: #fff; font: inherit; font-size: 13px; font-weight: 700; color: var(--c-ink); }
.oc-day:hover, .oc-day[aria-expanded="true"] { border-color: var(--c-blue); color: var(--c-blue); }
.oc-cal { position: absolute; right: 0; bottom: calc(100% + 8px); z-index: 5; width: 340px; padding: 14px; border-radius: 18px; background: #fff; border: 1px solid var(--c-line); box-shadow: 0 24px 60px rgba(14, 26, 51, .18); animation: ocIn .18s ease both; }
.oc-cal header { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13px; font-weight: 700; color: var(--c-muted); } .oc-cal header b { color: var(--c-ink); }
.oc-cal-g { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.oc-cal-g button { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 8px 0; border-radius: 12px; border: 1.5px solid #E6EBF3; background: #fff; font: inherit; color: var(--c-ink); }
.oc-cal-g button:hover:not(.on) { border-color: #B9C8EE; }
.oc-cal-g small { font-size: 11px; font-weight: 700; color: var(--c-muted); text-transform: uppercase; letter-spacing: .04em; } .oc-cal-g b { font-size: 17px; } .oc-cal-g i { font-style: normal; font-size: 11px; color: var(--c-faint); }
.oc-cal-g .on { background: var(--c-blue); border-color: var(--c-blue); color: #fff; } .oc-cal-g .on small, .oc-cal-g .on i { color: rgba(255, 255, 255, .85); }
.oc-slots { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
.oc-slot { position: relative; height: 44px; border-radius: 12px; border: 1.5px solid #E6EBF3; background: #fff; font: inherit; font-size: 14.5px; font-weight: 700; color: var(--c-ink); }
.oc-slot:hover:not(:disabled) { border-color: #B9C8EE; }
.oc-slot:disabled { background: #F3F5F9; border-color: #F3F5F9; color: #A3ADC0; text-decoration: line-through; cursor: not-allowed; }
.oc-slot.on { background: var(--c-blue); border-color: var(--c-blue); color: #fff; }
.oc-pick { position: absolute; top: -10px; right: -6px; padding: 2px 7px; border-radius: 99px; background: var(--c-lime); color: var(--c-ink); font-size: 10.5px; font-weight: 800; text-decoration: none; }
.oc-empty { display: flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px dashed #D5DCE8; font-size: 13.5px; color: var(--c-muted); }
.oc-legend { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 10px; font-size: 12.5px; color: var(--c-muted); }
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
.oc.m .oc-top { padding: 16px 16px 0; } .oc.m .oc-col { width: 100%; padding: 0 16px 24px; margin: 14px 0 0; } .oc.m h1 { font-size: 24px; } .oc.m .oc-sub { font-size: 14.5px; }
.oc.m .oc-card { padding: 18px; } .oc.m .oc-sec { padding: 16px; }
.oc.m .oc-opts { grid-template-columns: minmax(0, 1fr); } .oc.m .oc-opt { min-height: 0; } .oc.m .oc-docs { grid-template-columns: repeat(2, minmax(0, 1fr)); } .oc.m .oc-doc .avatar { display: none; } .oc.m .oc-sec.row { flex-direction: column; align-items: stretch; gap: 10px; } .oc.m .oc-sec { padding: 14px 16px; } .oc.m .oc-cal { width: min(320px, calc(100vw - 48px)); } .oc.m .oc-slots { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.oc.m .oc-strip { flex-wrap: wrap; } .oc.m .oc-acts { flex-wrap: wrap; } .oc.m .oc-acts .oc-btn:last-child { flex: 1; justify-content: space-between; }
.oc-sheet { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; justify-content: flex-end; background: rgba(14, 26, 51, .4); }
.oc-sheet .oc-flo { border-radius: 24px 24px 0 0; padding: 18px 16px 22px; background: linear-gradient(170deg, #2563F0 0%, #1A4FDC 60%, #1745CC 100%); border: 0; animation: ocUp .25s ease both; }
@keyframes ocIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes ocUp { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes ocDot { 0%, 60%, 100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
@media (max-width: 1180px) { .oc-rail { width: 330px; padding: 32px 26px 24px; } .oc-top { padding-left: 36px; padding-right: 36px; } .oc-col { padding-left: 36px; padding-right: 36px; } .oc-col.wide { width: 100%; } }
@media (max-height: 760px) { .oc-steps { margin: 24px 0 18px; } .oc-rail { padding-top: 28px; } .oc-top { padding-top: 22px; } }
@media (prefers-reduced-motion: reduce) { .oc * { animation: none !important; transition: none !important; } }
/* done: a different, celebratory mode */
.obd { --c-blue: #1A4FDC; height: 100%; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 46%); background: #F3F6FB; color: #0E1A33; font-family: var(--font); overflow: hidden; -webkit-font-smoothing: antialiased; }
.obd-l { position: relative; display: flex; flex-direction: column; justify-content: center; padding: 40px clamp(32px, 6vw, 96px); overflow: hidden; }
.obd-l::before { content: ""; position: absolute; left: -140px; top: -160px; width: 420px; height: 420px; border-radius: 50%; background: rgba(214, 226, 250, .55); pointer-events: none; }
.obd-l > * { position: relative; }
.obd-k { align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 99px; background: #EAF8EE; border: 1px solid #BEE6CA; color: #12733A; font-size: 13px; font-weight: 700; animation: obUp .5s ease both; }
.obd h1 { margin-top: 16px; font-size: clamp(32px, 3.3vw, 46px); font-weight: 800; letter-spacing: -.03em; line-height: 1.08; animation: obUp .5s .06s ease both; }
.obd h1 span { color: var(--c-blue); background: linear-gradient(transparent 66%, #D6FB00 66%, #D6FB00 90%, transparent 90%); }
.obd-p { margin-top: 14px; max-width: 520px; font-size: 16.5px; line-height: 1.6; color: #5B6880; animation: obUp .5s .1s ease both; } .obd-p b { color: #0E1A33; }
.obd-list { display: flex; flex-direction: column; gap: 10px; margin: 24px 0 28px; max-width: 520px; }
.obd-list > div { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 16px; background: #fff; box-shadow: 0 1px 2px rgba(14, 26, 51, .04), 0 10px 28px rgba(30, 50, 100, .06); animation: obUp .5s ease both; }
.obd-list > div:nth-child(1) { animation-delay: .16s; } .obd-list > div:nth-child(2) { animation-delay: .26s; } .obd-list > div:nth-child(3) { animation-delay: .36s; }
.obd-list .n { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; background: #EAF0FF; color: var(--c-blue); } .obd-list .n.off { background: #F1F4F9; color: #8592AA; }
.obd-list .grow { min-width: 0; } .obd-list b { display: block; font-size: 15px; } .obd-list small { font-size: 13px; color: #5B6880; }
.obd-list .ok { margin-left: auto; color: #12733A; } .obd-list .later { margin-left: auto; padding: 3px 9px; border-radius: 99px; background: #F1F4F9; font-size: 11.5px; font-weight: 700; color: #5B6880; }
.obd-go { align-self: flex-start; display: inline-flex; align-items: center; gap: 12px; height: 54px; padding: 0 10px 0 24px; border-radius: 16px; border: 0; background: var(--c-blue); color: #fff; font: inherit; font-size: 16px; font-weight: 700; box-shadow: 0 14px 30px rgba(26, 79, 220, .3); transition: transform .15s, background .15s; animation: obUp .5s .44s ease both; }
.obd-go:hover { transform: translateY(-2px); background: #1641B8; }
.obd-go i { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #D6FB00; color: #0E1A33; }
/* right: same blue as the onboarding side panel */
.obd-r { --mx: 0; --my: 0; --R: min(560px, 78vh, 40vw); position: relative; display: grid; place-items: center; overflow: hidden; perspective: 1200px; color: #fff;
  background: radial-gradient(70% 35% at 100% 0%, rgba(255, 255, 255, .14) 0%, transparent 60%), linear-gradient(170deg, #2563F0 0%, #1A4FDC 55%, #1745CC 100%); }
.obd-r::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(255, 255, 255, .12) 1px, transparent 1px); background-size: 24px 24px; mask-image: radial-gradient(60% 60% at 50% 50%, #000 20%, transparent 100%); -webkit-mask-image: radial-gradient(60% 60% at 50% 50%, #000 20%, transparent 100%); }
.obd-orbit { position: absolute; left: 50%; top: 50%; width: var(--R); height: var(--R); margin: calc(var(--R) / -2) 0 0 calc(var(--R) / -2); border-radius: 50%; border: 1.5px dashed rgba(255, 255, 255, .24); translate: calc(var(--mx) * -12px) calc(var(--my) * -12px); transition: translate .4s ease-out; animation: obSpin 70s linear infinite; }
.obd-orbit.b { --R2: calc(var(--R) * .72); width: var(--R2); height: var(--R2); margin: calc(var(--R2) / -2) 0 0 calc(var(--R2) / -2); border: 1px solid rgba(255, 255, 255, .12); animation-duration: 50s; animation-direction: reverse; }
.obd-sat { position: absolute; display: grid; place-items: center; width: 46px; height: 46px; margin: -23px; border-radius: 14px; background: rgba(255, 255, 255, .16); border: 1px solid rgba(255, 255, 255, .3); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); color: #fff; animation: obSpin 70s linear infinite reverse; }
.obd-sat.l { background: #D6FB00; border-color: #D6FB00; color: #0E1A33; box-shadow: 0 10px 24px rgba(214, 251, 0, .3); }
.obd-sat:nth-child(1) { left: 50%; top: 0; } .obd-sat:nth-child(2) { left: 100%; top: 50%; } .obd-sat:nth-child(3) { left: 50%; top: 100%; } .obd-sat:nth-child(4) { left: 0; top: 50%; }
.obd-fl { position: absolute; z-index: 1; padding: 0; border: 0; background: none; color: #fff; cursor: pointer; translate: calc(var(--mx) * var(--d) * 1px) calc(var(--my) * var(--d) * 1px); transition: translate .35s ease-out; }
.obd-fl > span { display: grid; place-items: center; animation: obBob 6s ease-in-out infinite; }
.obd-fl.pop > span { animation: obPop .6s cubic-bezier(.2, .9, .3, 1.4); }
.obd-fl.pop::after { content: ""; position: absolute; inset: -10px; border-radius: 50%; border: 2px solid #D6FB00; animation: obRing .6s ease-out forwards; pointer-events: none; }
.obd-fl.sp { color: #D6FB00; }
.obd-spark { position: absolute; width: 6px; height: 6px; border-radius: 50%; animation: obTw 2.6s ease-in-out infinite; }
.obd-stage { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.obd-enter { position: relative; animation: obCard .8s cubic-bezier(.2, .9, .3, 1.2) both; }
.obd-card { --fl: 0deg; position: relative; display: block; width: 300px; height: 410px; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; transform-style: preserve-3d;
  transform: rotateY(calc(var(--mx) * 18deg + var(--fl))) rotateX(calc(var(--my) * -14deg)); transition: transform .6s cubic-bezier(.2, .8, .2, 1); }
.obd-card.flip { --fl: 180deg; }
.obd-card:focus-visible { outline: 3px solid #D6FB00; outline-offset: 6px; border-radius: 28px; }
.obd-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: stretch; padding: 24px; border-radius: 28px; background: linear-gradient(160deg, #FFFFFF 0%, #EEF2FF 100%); color: #0E1A33; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 40px 80px rgba(8, 20, 90, .45), 0 0 0 1px rgba(255, 255, 255, .6) inset; }
.obd-face.back { transform: rotateY(180deg); }
.obd-face.front::before { content: ""; position: absolute; left: 50%; top: -14px; width: 64px; height: 26px; transform: translateX(-50%); border-radius: 10px; background: #1745CC; box-shadow: inset 0 0 0 6px #0E2A8F; }
.obd-ch { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #33415C; } .obd-ch i { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; background: #1A4FDC; color: #fff; } .obd-ch span { margin-left: auto; font-size: 11px; letter-spacing: .08em; color: #5B6880; }
.obd-ph { margin: 22px auto 14px; width: 108px; height: 108px; border-radius: 50%; padding: 4px; background: conic-gradient(#1A4FDC, #6EA8FF, #D6FB00, #1A4FDC); }
.obd-ph img, .obd-ph .avatar { width: 100px !important; height: 100px !important; border-radius: 50%; object-fit: cover; border: 4px solid #fff; font-size: 32px !important; }
.obd-face h2 { text-align: center; font-size: 23px; font-weight: 800; letter-spacing: -.02em; }
.obd-role { display: block; text-align: center; margin-top: 2px; font-size: 14px; color: #5B6880; }
.obd-meta { display: grid; grid-template-columns: 1.5fr 1fr; gap: 8px; margin-top: auto; }
.obd-meta div { padding: 10px 12px; border-radius: 14px; background: #fff; border: 1px solid #DDE5F2; } .obd-meta small { display: block; font-size: 11.5px; font-weight: 700; color: #5B6880; } .obd-meta b { font-size: 14px; white-space: nowrap; }
.obd-stamp { position: absolute; right: -18px; bottom: 82px; padding: 8px 14px; border-radius: 12px; background: #D6FB00; color: #0E1A33; font-size: 13px; font-weight: 800; letter-spacing: .04em; transform: rotate(-8deg) translateZ(30px); box-shadow: 0 10px 24px rgba(0, 0, 0, .25); animation: obStamp .5s .8s cubic-bezier(.2, .9, .3, 1.4) both; }
.obd-face.back h3 { margin-top: 18px; font-size: 20px; font-weight: 800; letter-spacing: -.02em; } .obd-face.back > p { margin-top: 2px; font-size: 13px; color: #5B6880; }
.obd-row { width: 100%; display: flex; align-items: center; gap: 10px; margin-top: 10px; padding: 10px 12px; border-radius: 14px; background: #fff; border: 1px solid #DDE5F2; }
.obd-row .ic { flex: none; color: #1A4FDC; } .obd-row span { min-width: 0; } .obd-row small { display: block; font-size: 11.5px; font-weight: 700; color: #5B6880; } .obd-row b { display: block; font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.obd-bar { width: 100%; height: 34px; margin-top: auto; border-radius: 6px; background: repeating-linear-gradient(90deg, #0E1A33 0 2px, transparent 2px 5px, #0E1A33 5px 6px, transparent 6px 9px, #0E1A33 9px 12px, transparent 12px 14px); opacity: .85; }
.obd-id { margin-top: 6px; text-align: center; font-size: 11px; font-weight: 700; letter-spacing: .12em; color: #5B6880; }
.obd-flo { position: absolute; top: -42px; right: -40px; z-index: 3; pointer-events: none; }
.obd-tip { display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 14px; border-radius: 99px; background: rgba(255, 255, 255, .14); border: 1px solid rgba(255, 255, 255, .24); font-size: 13px; font-weight: 600; color: #fff; animation: obUp .5s 1.1s ease both; }
.obd.m { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto; overflow-y: auto; }
.obd.m .obd-r { order: -1; min-height: 500px; padding: 72px 0 28px; --R: 380px; } .obd.m .obd-fl:nth-of-type(n+5) { display: none; }
.obd.m .obd-stage { zoom: .82; }
.obd.m .obd-l { padding: 26px 16px 32px; overflow: visible; } .obd.m .obd-l::before { display: none; } .obd.m h1 { font-size: 30px; } .obd.m .obd-p { font-size: 15px; } .obd.m .obd-go { align-self: stretch; justify-content: space-between; }
@keyframes obUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes obCard { from { opacity: 0; transform: translateY(60px) rotate(-6deg) scale(.9); } to { opacity: 1; transform: none; } }
@keyframes obStamp { from { opacity: 0; transform: rotate(-8deg) scale(2); } to { opacity: 1; transform: rotate(-8deg) scale(1); } }
@keyframes obTw { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes obSpin { to { transform: rotate(360deg); } }
@keyframes obBob { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-12px) rotate(5deg); } }
@keyframes obPop { 0% { transform: scale(1); } 40% { transform: scale(1.4) rotate(-12deg); } 100% { transform: scale(1); } }
@keyframes obRing { from { opacity: 1; transform: scale(.5); } to { opacity: 0; transform: scale(1.6); } }
@media (prefers-reduced-motion: reduce) { .obd *, .obd *::before, .obd *::after { animation: none !important; transition: none !important; } }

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
  /* the practice day can be today or one of the next open days (clinic is closed on Sundays) */
  const demoSlots = (d, k = 0) => Array.from({ length: 6 }, (_, i) => d.from + i * 30).map((t, i) => ({ t, free: k === 0 ? !d.booked.includes(t) : (i + k * 2 + d.id.length) % 4 !== 0 }));
  const openDays = () => { const out = []; const d = new Date(); d.setHours(0, 0, 0, 0); while (out.length < 8) { if (d.getDay() !== 0) out.push(new Date(d)); d.setDate(d.getDate() + 1); } return out; };
  const relName = (d) => { const t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((d - t) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : ''; };
  const dayName = (d) => { const r = relName(d); const f = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); return r ? `${r}, ${f}` : f; };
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
      : has('phone', 'number', 'otp', 'mobile', 'whatsapp') ? 'We use your number to send you **WhatsApp notifications** (new bookings, doctor delays, reminders) and to help you **manage patient enquiries** in one place.'
      : has('change', 'later') && !has('skip') ? 'Yes. You can update your name, number and photo any time in **Account settings**. Role and email can only be changed by your clinic admin.'
      : has('email', 'role', 'lock') ? 'Your **role and email** come from your clinic admin, so they are locked here.'
      : has('skip') ? 'You can skip any step. Come back any time from the sidebar menu → **Replay setup guide**.'
      : has('saved', 'safe', 'secure', 'privacy', 'data') ? 'The practice booking is **never saved**, and patient data is **encrypted** inside your clinic.'
      : has('doctor', 'slot', 'book', 'time', 'cross') ? 'Crossed-out slots are **already booked**. I mark the **earliest free slot** as the **AI pick**. Use the date button to try another day.'
      : has('long', 'minute', 'how much') ? 'About **2 minutes**: your profile, a patient import and one practice booking.'
      : has('photo', 'picture', 'image') ? 'A photo is **optional**. Doctors see it next to your bookings.'
      : has('who', 'flo', 'help', 'ai') ? 'I’m **Flow AI**, your clinic assistant. I’m helping with setup now, and after that with the queue, bookings and billing. Just tap **Ask Flow AI** in the top bar.'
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
    return html`<section className="oc-flo" aria-label="Flow AI, your clinic assistant">
      <div className="oc-flo-h"><${Flo} size=${50} mood=${chat.mood} float key=${'b' + chat.bump} bounce=${chat.bump > 0} /><div><b>Flow AI</b><small><i></i>Your clinic assistant</small></div>
        ${onClose && html`<button type="button" className="oc-flo-x" aria-label="Close" onClick=${onClose}><${Icon} name="x" size=${18} /></button>`}</div>
      <div className="oc-msgs" aria-live="polite">${shown.map((m) => html`<div key=${m.id} className=${cx('oc-bub', m.me && 'me')}>${m.me ? m.text : rich(m.text)}</div>`)}
        ${chat.typing && html`<div className="oc-bub oc-typing" aria-label="Flow AI is typing"><i></i><i></i><i></i></div>`}</div>
      <div className="oc-chips">${(CHIPS[step] || []).map((c) => html`<button type="button" key=${c} className=${cx(c === 'Pick for me' && 'l')} onClick=${() => onChip(c)}>${c === 'Pick for me' && html`<${Icon} name="sparkles" size=${13} />`}${c}</button>`)}</div>
      <form className="oc-ask" onSubmit=${send}><input id="oc-ask" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flow AI anything…" aria-label="Ask Flow AI" autoComplete="off" /><button type="submit" disabled=${!q.trim()} aria-label="Send"><${Icon} name="send" size=${16} /></button></form>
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
    const [demo, setDemo] = useState({ pi: 0, doc: null, time: null, day: 0 });
    const days = useMemo(openDays, []); const [cal, setCal] = useState(false); const calRef = useRef();
    useEffect(() => { if (!cal) return; const f = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : calRef.current && !calRef.current.contains(e.target)) setCal(false); }; document.addEventListener('mousedown', f); document.addEventListener('keydown', f); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', f); }; }, [cal]);
    const [booked, setBooked] = useState(null);
    const [sheet, setSheet] = useState(false);
    const photoRef = useRef(); const mainRef = useRef(); const alive = useRef(true);
    useEffect(() => () => { alive.current = false; }, []);
    const ask = (t) => say(answerFree(t), { me: t });

    /* step intros */
    useEffect(() => {
      if (mainRef.current) mainRef.current.scrollTop = 0;
      if (step === 1) say(`Hi, I’m **Flow AI**, your clinic assistant 👋 You’ve been invited to join **${clinic}**. Start with your **full name** and I’ll check things as you type.`);
      if (step === 2) say(`Nice work, **${first(v.name)}**! 🎉 Now let’s bring in your patients. Most clinics pick **Import from another app**.`, { m: 'happy' });
      if (step === 3) say(`Last step: one practice booking. **${DEMO_PTS[demo.pi].name}** has a **${DEMO_PTS[demo.pi].reason.toLowerCase()}**. Pick a doctor first.`);
      if (DB && step > 1 && step < 4) DB.setStep(step).catch(() => {});
    }, [step]);

    /* reactions while typing */
    useEffect(() => {
      if (step !== 1 || !v.name) return;
      const t = setTimeout(() => { if (nameOk(v.name)) say(`Nice to meet you, **${first(v.name)}**! 😊 Next, your **mobile number**. We’ll use it for **WhatsApp notifications** and **patient enquiries**.`, { m: 'happy', key: ['name', first(v.name).toLowerCase()] }); }, 900);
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
    const bestOf = (d, k = demo.day) => demoSlots(d, k).find((z) => z.free);
    const pickDay = (k) => { setCal(false); setDemo((x) => ({ ...x, day: k, time: null })); const d = DEMO_DOCS.find((x) => x.id === demo.doc); const b = d && bestOf(d, k); say(`**${dayName(days[k])}** it is.${b ? ` The earliest free slot${d ? ' with ' + d.short : ''} is **${tm(b.t)}**, marked as **AI pick**.` : ' Now pick a doctor.'}`, { key: ['day', k + (demo.doc || '')] }); };
    const changePatient = () => { const np = DEMO_PTS[(demo.pi + 1) % DEMO_PTS.length]; setDemo((x) => ({ ...x, pi: x.pi + 1 })); say(`Switched to **${np.name}** (${np.reason.toLowerCase()}). Normally you’d search by name or phone.`); };
    const pickDoc = (d) => {
      setDemo((x) => ({ ...x, doc: d.id, time: null })); const sl = demoSlots(d, demo.day); const b = bestOf(d); const busy = sl.filter((z) => !z.free).map((z) => tm(z.t));
      say(d.from > 600 ? `**${d.short}** joins at **${tm(d.from)}**, so these are afternoon slots. I’d pick **${tm(b.t)}** ✨` : `Good pick! ${busy.length ? `${busy.join(' and ')} ${busy.length > 1 ? 'are' : 'is'} already booked, so ` : ''}**${tm(b.t)}** is the earliest gap with **${d.short}** ✨`, { m: 'happy', key: ['doc', d.id + demo.day] });
    };
    const pickTime = (t) => { setDemo((x) => ({ ...x, time: t })); say(`**${tm(t)}** with ${doc.short}. Press **Book appointment** when you’re ready.`, { key: ['time', doc.id + t], fast: true }); };
    const pickForMe = () => { const d = doc || DEMO_DOCS[0]; const b = bestOf(d); setDemo((x) => ({ ...x, doc: d.id, time: b.t })); say(`Done ✓ I picked **${d.short}** at **${tm(b.t)}**, the earliest free slot. Press **Book appointment** to confirm.`, { me: 'Pick for me', m: 'happy' }); };
    const book = () => { setBooked({ p: p.name, d: doc.name, t: demo.time, day: dayName(days[demo.day]) }); if (DB) DB.saveDemo({ patient: p.name, doctor: doc.name, minutes: demo.time }).catch(() => {}); say(`Booked! 🎉 That’s exactly how you’ll schedule every day.`, { m: 'happy' }); setTimeout(() => alive.current && setStep(4), 900); };
    const onChip = (c) => (c === 'Pick for me' ? (step === 3 ? pickForMe() : null) : ask(c));

    if (step === 4) return html`<${Done} s=${s} v=${v} imp=${imp} booked=${booked} finish=${() => onDone(first(v.name))} mobile=${mobile} />`;

    /* ---------- step bodies ---------- */
    const phoneLab = !pd ? null : !/^[6-9]/.test(pd) ? html`<em className="e">Starts with 6–9</em>` : pd.length === 10 ? html`<em><${Icon} name="check" size=${14} />Valid number</em>` : html`<em className=${cx(blur ? 'e' : 'g')}>${pd.length} of 10 digits</em>`;
    const phoneBad = pd && (!/^[6-9]/.test(pd) || (blur && pd.length < 10));
    const lockTip = () => hint('lock', `Your **role and email** were set by **${clinic}**. Only your clinic admin can change them.`);

    const s1 = html`<div className="oc-col">
      <span className="oc-invite"><${Icon} name="checkcircle" size=${15} />You’ve been invited to join ${clinic}</span>
      <h1>Set up your profile</h1>
      <p className="oc-sub">It takes a minute. Your team sees this on schedules and patient records.</p>
      <div className="oc-card">
        <div className="oc-photo">${v.photo ? html`<img src=${v.photo} alt="Your profile photo" />` : html`<span className="oc-ph">${IC.user(22)}</span>`}
          <div className="grow"><b>Profile photo</b><span className="oc-tag">Optional</span><small>JPG or PNG, up to 5 MB</small></div>
          <input ref=${photoRef} type="file" accept="image/png,image/jpeg" hidden onChange=${pickPhoto} />
          ${v.photo && html`<button type="button" className="oc-link" onClick=${() => setV((x) => ({ ...x, photo: null }))}>Remove</button>`}
          <button type="button" className="oc-btn-o" onClick=${() => photoRef.current.click()}><${Icon} name="upload" size=${17} />${v.photo ? 'Change' : 'Upload'}</button></div>
        <div className="oc-fields"><div className="oc-field"><label className="oc-lab" htmlFor="ob-name">Full name ${nameOk(v.name) && html`<em><${Icon} name="check" size=${14} />Looks good</em>`}</label>
          <div className=${cx('oc-in', nameOk(v.name) && 'ok')}><input id="ob-name" value=${v.name} autoComplete="name" placeholder="e.g. Priya Nair" onFocus=${() => !v.name && hint('name', `Type your **full name**. Doctors see it on every booking you make.`)} onInput=${(e) => setV((x) => ({ ...x, name: e.target.value }))} /></div></div>
        <div className="oc-field"><label className="oc-lab" htmlFor="ob-phone">Mobile number ${phoneLab}</label>
          <div className=${cx('oc-in', phoneBad && 'bad', phoneOk(v.phone) && 'ok')}><span className="pre">+91${IC.down(14)}</span><input id="ob-phone" inputMode="numeric" autoComplete="tel-national" value=${pd.replace(/^(\d{5})(\d)/, '$1 $2')} placeholder="10-digit mobile number" aria-invalid=${!!phoneBad}
            onFocus=${() => { setBlur(false); if (!pd) hint('phone', `We use your number for **WhatsApp notifications** like new bookings and doctor delays, and to help you **manage patient enquiries**.`); }} onBlur=${onPhoneBlur} onInput=${(e) => setV((x) => ({ ...x, phone: digits(e.target.value).slice(0, 10) }))} /></div></div></div>
        <div className="oc-sep"><div className="oc-lab">Role & email <em className="g"><${Icon} name="lock" size=${13} />Set by your clinic</em></div>
          <div className="oc-locks"><button type="button" className="oc-lock" onClick=${lockTip} title="Role, set by your clinic" aria-label=${'Role: ' + s.user.role + ', set by your clinic'}><${Icon} name="userid" size=${18} /><b>${s.user.role}</b></button>
          <button type="button" className="oc-lock" onClick=${lockTip} title=${s.user.email} aria-label=${'Email: ' + s.user.email + ', set by your clinic'}>${IC.mail(18)}<b>${s.user.email}</b></button></div></div>
        <button type="button" className="oc-cta" disabled=${!profileReady} onClick=${saveProfile}>Continue<span className="oc-arr"><${Icon} name="arrowright" size=${15} /></span></button>
      </div>
      <p className="oc-legal">By continuing, you agree to Dentflow’s Terms of Service and Privacy Policy.</p></div>`;

    const m = METHODS.find((x) => x.id === imp.method);
    const s2 = html`<div className="oc-col wide">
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
      <p className="oc-sub">Practice one booking with a sample patient. It’s only practice, so nothing is saved to your clinic’s records.</p>
      <div className="oc-card" style=${{ padding: 0 }}>
        <div className="oc-sec row"><div className="oc-sh"><span className="oc-n ok"><${Icon} name="check" size=${13} /></span>Patient</div>
          <div className="oc-pt"><${Avatar} name=${p.name} size=${36} tone="warm" /><div><b>${p.name}</b><small>${p.age} yrs · ${p.gender} · ${p.reason}</small></div><button type="button" className="oc-link" onClick=${changePatient}>Change</button></div></div>
        <div className="oc-sec"><div className="oc-sh"><span className=${cx('oc-n', doc && 'ok')}>${doc ? html`<${Icon} name="check" size=${13} />` : 2}</span>Doctor</div>
          <div className="oc-docs" role="radiogroup" aria-label="Doctor">${DEMO_DOCS.map((d) => html`<button type="button" role="radio" aria-checked=${demo.doc === d.id} key=${d.id} className=${cx('oc-doc', demo.doc === d.id && 'on')} onClick=${() => pickDoc(d)}>
            ${demo.doc === d.id && html`<span className="oc-ck"><${Icon} name="check" size=${12} /></span>`}<${Avatar} name=${d.name} size=${32} tone=${d.tone} /><span className="tx"><b title=${d.name}>${d.name}</b><small>${d.role}</small><em className=${cx(d.from > 600 && 'l')}>${d.from > 600 ? 'From ' + tm(d.from) : 'Available'}</em></span></button>`)}</div></div>
        <div className="oc-sec"><div className="oc-sh"><span className=${cx('oc-n', demo.time && 'ok')}>${demo.time ? html`<${Icon} name="check" size=${13} />` : 3}</span>Time
            <div className="oc-date" ref=${calRef}><button type="button" className="oc-day" aria-haspopup="dialog" aria-expanded=${cal} onClick=${() => setCal((o) => !o)}><${Icon} name="calendar" size=${15} />${dayName(days[demo.day])}${IC.down(14)}</button>
              ${cal && html`<div className="oc-cal" role="dialog" aria-label="Choose a date"><header><b>Choose a date</b><span>Closed on Sundays</span></header>
                <div className="oc-cal-g">${days.map((d, k) => html`<button type="button" key=${k} className=${cx(demo.day === k && 'on')} aria-pressed=${demo.day === k} onClick=${() => pickDay(k)}><small>${d.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>${d.getDate()}</b><i>${relName(d) || d.toLocaleDateString('en-IN', { month: 'short' })}</i></button>`)}</div></div>`}</div></div>
          ${doc ? html`<div className="oc-slots" role="radiogroup" aria-label="Time">${demoSlots(doc, demo.day).map((z) => html`<button type="button" role="radio" aria-checked=${demo.time === z.t} key=${z.t} disabled=${!z.free} className=${cx('oc-slot', demo.time === z.t && 'on')} onClick=${() => pickTime(z.t)}>${tm(z.t)}${best && best.t === z.t && html`<span className="oc-pick">AI pick</span>`}</button>`)}</div>
            <div className="oc-legend"><span><i></i>Available</span><span><i className="s"></i>Selected</span><span><i className="b"></i>Booked</span><span><i className="f"></i>AI pick</span></div>`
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
          <button type="button" className="oc-mflo" onClick=${() => setSheet(true)} aria-label="Open chat with Flow AI"><${Flo} size=${36} mood=${chat.mood} /><span className="t">${chat.typing ? 'Flow AI is typing…' : lastAi ? rich(lastAi.text) : 'Hi, I’m Flow AI.'}</span><${Icon} name="chat" size=${18} /></button></header>`
        : html`<aside className="oc-rail"><div className="oc-logo"><i><${Icon} name="tooth" size=${18} /></i>Dentflow</div>
          <ol className="oc-steps">${STEPS.map(([t, d], i) => html`<li key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')} aria-current=${step === i + 1 ? 'step' : undefined}><span className="oc-dot">${step > i + 1 ? html`<${Icon} name="check" size=${15} />` : i + 1}</span>${t}</li>`)}</ol>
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
  /* success: the staff ID card on the same blue as the onboarding panel, with floating teeth, an orbit of
     clinic icons, mouse parallax and a card that flips on click */
  const TOOTH = '<path d="M7 3c-2.5 0-4 2-4 4.6 0 2.2.8 3.6 1.4 5.4.6 1.8.8 4.2 1.3 6 .4 1.5 1 2 1.7 2 1.2 0 1.3-1.6 1.6-3.4.3-1.6.7-3.1 2-3.1s1.7 1.5 2 3.1c.3 1.8.4 3.4 1.6 3.4.7 0 1.3-.5 1.7-2 .5-1.8.7-4.2 1.3-6 .6-1.8 1.4-3.2 1.4-5.4C21 5 19.5 3 17 3c-1.8 0-2.7 1-5 1S8.8 3 7 3z"/>';
  const toothSvg = (size) => html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="rgba(255,255,255,.16)" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: TOOTH }}></svg>`;
  const FLOATERS = [{ x: 12, y: 14, s: 64, d: 26 }, { x: 80, y: 80, s: 50, d: -20 }, { x: 8, y: 70, s: 40, d: -28 }, { x: 84, y: 12, s: 30, d: 16, sp: true }, { x: 24, y: 88, s: 24, d: 22, sp: true }, { x: 90, y: 46, s: 34, d: 30 }];
  function Done({ s, v, imp, booked, finish, mobile }) {
    const panel = useRef(); const [flip, setFlip] = useState(false); const [pops, setPops] = useState({});
    const sparks = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ l: 5 + Math.random() * 90, t: 5 + Math.random() * 90, d: Math.random() * 2.6, c: i % 2 ? '#D6FB00' : '#fff' })), []);
    const move = (e) => { const el = panel.current; if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = el.getBoundingClientRect(); const c = (n) => Math.max(-1, Math.min(1, n)).toFixed(3); el.style.setProperty('--mx', c((e.clientX - (r.left + r.width / 2)) / (r.width * .6))); el.style.setProperty('--my', c((e.clientY - (r.top + r.height / 2)) / (r.height * .6))); };
    const reset = () => { const el = panel.current; if (el) { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); } };
    const nm = v.name || s.user.name; const done = imp.status === 'done';
    const items = [
      { ic: 'userid', ok: true, t: 'Profile ready', d: `${nm}${v.phone ? ' · ' + phoneFmt(v.phone) : ''}` },
      { ic: 'users', ok: done, t: done ? (imp.queued ? 'Patients on the way' : `${imp.n} patients imported`) : 'Import patients later', d: done ? (imp.queued ? 'Our team adds them within 1 working day' : 'Find anyone by name or phone from day one') : 'Any time from Patients → Import records' },
      { ic: 'calendar', ok: !!booked, t: booked ? 'First booking practised' : 'Practice booking skipped', d: booked ? `${booked.p} · ${booked.day}, ${tm(booked.t)}` : 'Flow AI can walk you through it any time' },
    ];
    return html`<div className=${cx('obd', mobile && 'm')} onMouseMove=${move} onMouseLeave=${reset}>
      <div className="obd-l">
        <span className="obd-k"><${Icon} name="checkcircle" size=${15} />Setup complete</span>
        <h1>You’re in, <span>${first(nm) || 'there'}</span>.<br />The front desk is yours.</h1>
        <p className="obd-p">Your staff card is ready for <b>${s.clinic.name}</b>. You can now manage the queue, book appointments and handle billing from one place, with <b>Flow AI</b> ready to help whenever you need it.</p>
        <div className="obd-list">${items.map((x) => html`<div key=${x.t}><span className=${cx('n', !x.ok && 'off')}><${Icon} name=${x.ic} size=${18} /></span><span className="grow"><b>${x.t}</b><small>${x.d}</small></span>${x.ok ? html`<span className="ok"><${Icon} name="checkcircle" size=${20} /></span>` : html`<span className="later">Later</span>`}</div>`)}</div>
        <button type="button" className="obd-go" onClick=${finish}>Open my dashboard<i><${Icon} name="arrowright" size=${17} /></i></button>
      </div>
      <div className="obd-r" ref=${panel}>
        <div className="obd-orbit"><span className="obd-sat l"><${Icon} name="calendar" size=${20} /></span><span className="obd-sat"><${Icon} name="users" size=${20} /></span><span className="obd-sat">${toothSvg(22)}</span><span className="obd-sat"><${Icon} name="sparkles" size=${20} /></span></div>
        <div className="obd-orbit b"></div>
        ${sparks.map((x, i) => html`<i key=${i} className="obd-spark" style=${{ left: x.l + '%', top: x.t + '%', background: x.c, animationDelay: x.d + 's' }}></i>`)}
        ${FLOATERS.map((f, i) => html`<button type="button" key=${i + '-' + (pops[i] || 0)} className=${cx('obd-fl', f.sp && 'sp', pops[i] && 'pop')} style=${{ left: f.x + '%', top: f.y + '%', '--d': f.d }} aria-label="Sparkle" onClick=${() => setPops((p) => ({ ...p, [i]: (p[i] || 0) + 1 }))}>
          <span style=${{ animationDelay: (i * -1.3) + 's' }}>${f.sp ? html`<${Icon} name="sparkles" size=${f.s} />` : toothSvg(f.s)}</span></button>`)}
        <div className="obd-stage">
          <div className="obd-enter">
            <button type="button" className=${cx('obd-card', flip && 'flip')} onClick=${() => setFlip((f) => !f)} aria-label=${flip ? 'Staff card, back. Click to see the front' : 'Staff card. Click to flip'}>
              <div className="obd-face front">
                <div className="obd-ch"><i><${Icon} name="tooth" size=${15} /></i>${s.clinic.name}<span>STAFF</span></div>
                <div className="obd-ph">${v.photo ? html`<img src=${v.photo} alt="" />` : html`<${Avatar} name=${nm} size=${100} tone="blue" />`}</div>
                <h2>${nm}</h2><span className="obd-role">${s.user.role} · Front desk</span>
                <div className="obd-meta"><div><small>Mobile</small><b>${v.phone ? phoneFmt(v.phone) : '—'}</b></div><div><small>Patients</small><b>${done && !imp.queued ? imp.n : '—'}</b></div></div>
                <span className="obd-stamp">READY ✓</span>
              </div>
              <div className="obd-face back">
                <div className="obd-ch"><i><${Icon} name="tooth" size=${15} /></i>${s.clinic.name}<span>STAFF</span></div>
                <h3>Ready for your first day</h3><p>Everything you need is unlocked.</p>
                <div className="obd-row"><${Icon} name="calendar" size=${18} /><span><small>First booking</small><b>${booked ? `${booked.day || 'Today'}, ${tm(booked.t)}` : 'Not booked yet'}</b></span></div>
                <div className="obd-row"><${Icon} name="users" size=${18} /><span><small>Patients</small><b>${done ? (imp.queued ? 'Arriving within 1 day' : imp.n + ' ready to search') : 'Import any time'}</b></span></div>
                <div className="obd-row"><${Icon} name="sparkles" size=${18} /><span><small>Flow AI</small><b>Ready to help</b></span></div>
                <div className="obd-bar"></div><div className="obd-id">STAFF ID · DF-${digits(v.phone).slice(-4) || '0001'}</div>
              </div>
            </button>
            <span className="obd-flo"><${Flo} size=${84} mood="happy" float /></span>
          </div>
          <span className="obd-tip"><${Icon} name="sparkles" size=${14} />${flip ? 'Click to flip back' : 'Click the card to flip it'}</span>
        </div>
      </div>
    </div>`;
  }

  window.DFO_DEMO = { DEMO_DOCS, demoSlots, DEMO_NOW: 540 };
  window.DFO = { Onboarding };
})();
