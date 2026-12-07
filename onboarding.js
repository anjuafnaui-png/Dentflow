/* DentFlow receptionist onboarding: profile, patient import, practice booking, with a Flow AI guide. */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, useMemo, fmt, pat, Icon, Avatar, cx, useStore } = D;

  /* ---------- styles (kept here so the page shell stays unchanged) ---------- */
  const css = `
.ob { height: 100%; display: flex; background: var(--bg); }
.ob-side { position: relative; overflow: hidden; flex: none; width: clamp(300px, 28vw, 420px); display: flex; flex-direction: column; padding: 48px 40px 32px; color: #fff;
  background: radial-gradient(90% 45% at 100% 0%, rgba(43, 80, 232, .45) 0%, transparent 65%), radial-gradient(70% 40% at 0% 100%, rgba(255, 170, 120, .22) 0%, transparent 65%), linear-gradient(180deg, #1C1C20 0%, #121214 100%); }
.ob-side::before { content: ""; position: absolute; width: 360px; height: 360px; border-radius: 50%; right: -150px; top: -190px; background: rgba(255,255,255,.07); }
.ob-side::after { content: ""; position: absolute; width: 420px; height: 420px; border-radius: 50%; left: -150px; bottom: -260px; border: 1px solid rgba(255,255,255,.14); }
.ob-logo { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 700; letter-spacing: -.01em; }
.ob-logo i { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 11px; background: #fff; color: #141416; }
.ob-steps { position: relative; z-index: 1; list-style: none; margin: 52px 0 0; padding: 0; display: flex; flex-direction: column; }
.ob-steps li { position: relative; display: flex; gap: 20px; padding-bottom: 28px; }
.ob-steps li:not(:last-child)::before { content: ""; position: absolute; left: 21px; top: 50px; bottom: 6px; width: 2px; background: rgba(255,255,255,.28); }
.ob-steps li.done:not(:last-child)::before { background: var(--lime); }
.ob-dot { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 99px; border: 1.5px solid rgba(255,255,255,.5); font-weight: 700; color: rgba(255,255,255,.75); background: transparent; transition: all .25s; }
.ob-steps .on .ob-dot { background: #fff; color: #141416; border-color: #fff; box-shadow: 0 0 0 6px rgba(255,255,255,.15); }
.ob-steps .done .ob-dot { background: var(--lime); color: var(--on-lime); border-color: var(--lime); }
.ob-steps small { display: block; font-size: 12px; font-weight: 700; letter-spacing: .06em; opacity: .7; margin-top: 2px; }
.ob-steps b { display: block; font-size: 20px; margin-top: 4px; }
.ob-steps li > div > span { display: block; margin-top: 4px; font-size: 15px; opacity: .85; }
.ob-steps li:not(.on):not(.done) b, .ob-steps li:not(.on):not(.done) div > span { opacity: .6; }
.ob-secure { position: relative; z-index: 1; margin-top: 20px; display: flex; gap: 12px; align-items: center; font-size: 14px; opacity: .9; }
.ob-main { flex: 1; min-width: 0; overflow-y: auto; position: relative; }
.ob-main::before { content: ""; position: absolute; right: -120px; top: -160px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(circle, #FFE3D3 0%, transparent 70%); opacity: .9; pointer-events: none; }
.ob-top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 16px; padding: 28px 40px 16px; background: linear-gradient(var(--bg) 70%, transparent); }
.ob-bars { display: flex; gap: 6px; } .ob-bars i { width: 32px; height: 4px; border-radius: 9px; background: var(--border); transition: all .3s; } .ob-bars i.on { width: 52px; background: var(--blue); }
.ob-top > span { color: var(--muted); font-weight: 600; }
.ob-help { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 99px; border: 1px solid var(--line); background: var(--surface); font-weight: 600; }
.ob-help:hover { border-color: var(--blue); color: var(--blue); }
.ob-body { position: relative; max-width: 880px; margin: 0 auto; padding: 8px 40px 160px; display: flex; flex-direction: column; gap: 22px; animation: obIn .35s ease; }
.ob-body.narrow { max-width: 640px; }
@keyframes obIn { from { opacity: 0; transform: translateY(12px); } }
.ob-h1 { font-size: 38px; line-height: 1.12; font-weight: 700; letter-spacing: -.02em; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.ob-sub { font-size: 17px; color: var(--muted); margin-top: -10px; }
.ob-invite { align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 99px; background: var(--ok-bg); color: var(--ok); border: 1px solid color-mix(in srgb, var(--ok) 25%, transparent); font-weight: 600; font-size: 14px; }
.ob-card { background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: 28px; box-shadow: 0 12px 40px rgba(18, 18, 20, .06); display: flex; flex-direction: column; gap: 20px; }
.ob-photo { display: flex; align-items: center; gap: 18px; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
.ob-ava { flex: none; display: grid; place-items: center; width: 72px; height: 72px; border-radius: 99px; background: var(--soft-blue); color: var(--blue); border: 1px solid var(--card-border); overflow: hidden; font-size: 24px; font-weight: 700; }
.ob-ava img { width: 100%; height: 100%; object-fit: cover; }
.ob-opt { padding: 2px 9px; border-radius: 99px; background: var(--surface-2); color: var(--muted); font-size: 12px; font-weight: 600; margin-left: 8px; }
.ob-out { display: inline-flex; align-items: center; gap: 8px; padding: 11px 18px; border-radius: 14px; border: 1px solid var(--border); background: var(--surface); font-weight: 600; }
.ob-out:hover { border-color: var(--blue); color: var(--blue); }
.ob-label { font-weight: 700; display: flex; align-items: center; gap: 8px; }
.ob-label small { margin-left: auto; font-weight: 500; color: var(--muted); display: inline-flex; gap: 6px; align-items: center; }
.ob-in { width: 100%; height: 56px; border-radius: 14px !important; font-size: 16px; }
.ob-phone { display: flex; align-items: center; height: 56px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); }
.ob-phone:focus-within { border-color: var(--blue); box-shadow: 0 0 0 3px var(--soft-blue); }
.ob-phone b { padding: 0 14px 0 18px; border-right: 1px solid var(--line); font-weight: 600; display: inline-flex; gap: 6px; align-items: center; }
.ob-phone input { border: 0 !important; box-shadow: none !important; height: 100%; font-size: 16px; background: transparent; }
.ob-ok { color: var(--ok); font-size: 13px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; }
.ob-err { color: var(--err); font-size: 13px; font-weight: 600; }
.ob-locked { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-radius: 14px; background: var(--surface-2); font-size: 16px; }
.ob-locked small { margin-left: auto; color: var(--muted); }
.ob-cta { display: inline-flex; align-items: center; justify-content: center; gap: 14px; height: 60px; padding: 0 10px 0 28px; border: 0; border-radius: 16px; background: var(--blue); color: #fff; font-size: 17px; font-weight: 700; transition: transform .1s, box-shadow .2s, background .15s; }
.ob-cta i { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 99px; background: var(--accent-grad); color: #fff; transition: transform .2s; }
.ob-cta:hover:not(:disabled) { background: var(--blue-2); } .ob-cta:hover:not(:disabled) i { transform: translateX(3px); }
.ob-cta:disabled { background: var(--muted-2); opacity: 1; } .ob-cta:disabled i { background: rgba(255,255,255,.35); color: #fff; }
.ob-cta.full { width: 100%; padding-left: 10px; }
.ob-cta.ready { animation: obGlow 2s ease-in-out infinite; }
@keyframes obGlow { 50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--lime) 55%, transparent); } }
.ob-legal { text-align: center; color: var(--muted-2); font-size: 13px; }
.ob-actions { display: flex; align-items: center; gap: 12px; }
.ob-skip { border: 0; background: transparent; color: var(--muted); font-size: 16px; font-weight: 600; padding: 12px; }
.ob-skip:hover { color: var(--blue); }
.ob-back { display: inline-flex; align-items: center; gap: 10px; height: 60px; padding: 0 24px; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); font-size: 16px; font-weight: 600; }
.ob-methods { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.ob-method { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 26px 24px 20px; border-radius: 22px; border: 1.5px solid var(--line); background: var(--surface); text-align: left; transition: border-color .15s, box-shadow .2s, transform .15s; }
.ob-method:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(18, 18, 20, .08); }
.ob-method.on { border-color: var(--blue); box-shadow: 0 0 0 5px var(--soft-blue); }
.ob-method .tile { width: 54px; height: 54px; border-radius: 14px; margin-bottom: 8px; }
.ob-method.on .tile { background: var(--blue); color: #fff; }
.ob-method b { font-size: 19px; } .ob-method p { color: var(--muted); font-size: 15px; flex: 1; }
.ob-method footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 14px; border-top: 1px solid var(--line); color: var(--muted-2); font-size: 14px; font-weight: 600; }
.ob-radio { position: absolute; top: 22px; right: 22px; width: 26px; height: 26px; border-radius: 99px; border: 1.5px solid var(--border); }
.ob-method.on .ob-radio { border: 8px solid var(--blue); }
.ob-pop { padding: 4px 10px; border-radius: 99px; background: var(--soft-blue); color: var(--blue); font-size: 13px; }
.ob-drop { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 28px; border: 2px dashed var(--border); border-radius: 20px; background: var(--surface); text-align: center; color: var(--muted); transition: all .15s; }
.ob-drop.over { border-color: var(--blue); background: var(--soft-blue); color: var(--blue); }
.ob-drop b { color: var(--text); font-size: 16px; }
.ob-link { display: flex; gap: 10px; }
.ob-prog { display: flex; flex-direction: column; gap: 10px; padding: 20px; border-radius: 20px; background: var(--surface); border: 1px solid var(--line); }
.ob-prog .progress { height: 8px; } .ob-prog .progress i { transition: width .2s linear; }
.ob-result { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.ob-result > div { padding: 14px; border-radius: 16px; background: var(--bg); display: flex; flex-direction: column; gap: 2px; }
.ob-result b { font-size: 26px; font-weight: 700; } .ob-result small { color: var(--muted); }
.ob-note { display: flex; gap: 10px; align-items: center; color: var(--muted); font-size: 15px; }
.ob-info { display: flex; gap: 12px; align-items: center; padding: 16px 20px; border-radius: 16px; background: var(--soft-blue); border: 1px solid var(--card-border); color: var(--blue-ink); font-size: 16px; }
.ob-demo { padding: 4px 12px; border-radius: 99px; background: var(--lime); color: var(--on-lime); font-size: 12px; font-weight: 800; letter-spacing: .04em; }
.ob-book { padding: 0; gap: 0; }
.ob-sec { position: relative; padding: 26px 28px; display: flex; flex-direction: column; gap: 18px; border-bottom: 1px solid var(--line); transition: background .3s; }
.ob-sec:last-child { border-bottom: 0; }
.ob-sec.focus { background: color-mix(in srgb, var(--lime) 9%, var(--surface)); }
.ob-sec.focus::before { content: ""; position: absolute; left: 0; top: 18px; bottom: 18px; width: 4px; border-radius: 0 4px 4px 0; background: var(--lime); }
.ob-sec-h { display: flex; align-items: center; gap: 12px; font-size: 19px; font-weight: 700; }
.ob-n { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 99px; background: var(--soft-blue); color: var(--blue); font-size: 15px; }
.ob-n.done { background: var(--ok-bg); color: var(--ok); }
.ob-coach { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 99px; background: var(--lime); color: var(--on-lime); font-size: 13px; font-weight: 700; animation: obBob 1.6s ease-in-out infinite; }
@keyframes obBob { 50% { transform: translateY(-3px); } }
.ob-pt { display: flex; align-items: center; gap: 16px; padding: 18px 20px; border-radius: 18px; border: 1px solid var(--line); }
.ob-pt small { color: var(--muted); font-size: 15px; }
.ob-change { margin-left: auto; border: 0; background: transparent; color: var(--blue); font-weight: 700; font-size: 16px; }
.ob-docs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.ob-doc { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 20px 18px; border-radius: 18px; border: 1.5px solid var(--line); background: var(--surface); text-align: left; transition: all .15s; }
.ob-doc:hover:not(:disabled) { border-color: var(--blue-3); }
.ob-doc.on { border-color: var(--blue); background: var(--soft-blue); box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 12%, transparent); }
.ob-doc .avatar { margin-bottom: 10px; }
.ob-doc b { font-size: 16px; } .ob-doc small { color: var(--muted); font-size: 14px; }
.ob-doc em { font-style: normal; margin-top: 10px; display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: var(--ok); }
.ob-doc em::before { content: ""; width: 7px; height: 7px; border-radius: 9px; background: currentColor; }
.ob-doc em.later { color: #C2410C; } .ob-doc em.off { color: var(--muted); }
.ob-doc .ob-tick { position: absolute; top: 16px; right: 16px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 99px; background: var(--blue); color: #fff; }
.ob-date { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 99px; border: 1px solid var(--border); font-size: 15px; font-weight: 600; }
.ob-slots { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
.ob-slot { position: relative; height: 58px; border-radius: 14px; border: 1px solid var(--border); background: var(--surface); font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ob-slot:disabled { background: var(--surface-2); border-color: transparent; color: var(--muted-2); text-decoration: line-through; opacity: 1; }
.ob-slot.on { background: var(--blue); border-color: var(--blue); color: #fff; }
.ob-slot.best:not(.on) { border-color: var(--lime); box-shadow: inset 0 0 0 1.5px var(--lime); }
.ob-slot .ob-spark { position: absolute; top: -9px; right: -6px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 99px; background: var(--lime); color: var(--on-lime); }
.ob-legend { display: flex; gap: 22px; color: var(--muted); font-size: 14px; flex-wrap: wrap; }
.ob-legend span { display: inline-flex; gap: 8px; align-items: center; } .ob-legend i { width: 14px; height: 14px; border-radius: 4px; border: 1px solid var(--border); }
.ob-legend .l-on { background: var(--blue); border-color: var(--blue); } .ob-legend .l-bk { background: var(--surface-2); border-color: transparent; } .ob-legend .l-ai { border: 1.5px solid var(--lime); }
.nav-guide { width: 100%; border: 0; background: transparent; text-align: left; }
.nav-guide .ic { color: var(--blue); }
/* Flow AI guide */
.ob-guide { position: fixed; z-index: 30; right: 28px; bottom: 28px; width: 360px; max-width: calc(100% - 32px); border-radius: 24px; background: var(--surface); border: 1px solid var(--card-border); box-shadow: 0 24px 60px rgba(11, 30, 70, .18); overflow: hidden; animation: obIn .4s ease; }
.ob-guide-h { display: flex; align-items: center; gap: 12px; padding: 14px 14px 14px 16px; background: linear-gradient(135deg, #1C1C20, #2E2E35); color: #fff; }
.ob-orb { position: relative; flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 99px; background: var(--accent-grad); color: #fff; }
.ob-orb::after { content: ""; position: absolute; inset: -4px; border-radius: 99px; border: 2px solid var(--lime); opacity: .6; animation: obPing 2.2s ease-out infinite; }
@keyframes obPing { to { inset: -12px; opacity: 0; } }
.ob-guide-h small { display: block; opacity: .85; font-size: 12px; }
.ob-x { margin-left: auto; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 99px; border: 0; background: rgba(255,255,255,.16); color: #fff; }
.ob-thread { display: flex; flex-direction: column; gap: 10px; padding: 16px; max-height: 300px; overflow-y: auto; }
.ob-msg { align-self: flex-start; max-width: 92%; padding: 11px 14px; border-radius: 4px 18px 18px 18px; background: var(--bg); font-size: 14px; line-height: 1.5; animation: obMsg .3s ease; }
.ob-msg.me { align-self: flex-end; border-radius: 18px 4px 18px 18px; background: var(--blue); color: #fff; }
@keyframes obMsg { from { opacity: 0; transform: translateY(6px) scale(.98); } }
.ob-typing { align-self: flex-start; display: inline-flex; gap: 4px; padding: 14px 16px; border-radius: 4px 18px 18px 18px; background: var(--bg); }
.ob-typing i { width: 7px; height: 7px; border-radius: 9px; background: var(--muted-2); animation: obDot 1s infinite; }
.ob-typing i:nth-child(2) { animation-delay: .15s; } .ob-typing i:nth-child(3) { animation-delay: .3s; }
@keyframes obDot { 30% { transform: translateY(-4px); background: var(--blue); } }
.ob-chips { display: flex; gap: 8px; flex-wrap: wrap; padding: 0 16px 16px; }
.ob-chips button { padding: 7px 12px; border-radius: 99px; border: 1px solid var(--border); background: var(--surface); font-size: 13px; font-weight: 600; color: var(--text-2); }
.ob-chips button:hover { border-color: var(--blue); color: var(--blue); }
.ob-chips button.act { background: var(--lime-soft); border-color: var(--lime); color: var(--on-lime); }
.ob-pill { position: fixed; z-index: 30; right: 28px; bottom: 28px; display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px 8px 8px; border-radius: 99px; border: 0; background: #0D1526; color: #fff; font-weight: 700; box-shadow: var(--shadow-lg); }
.ob-pill .ob-orb { width: 34px; height: 34px; }
.ob-pill em { font-style: normal; display: grid; place-items: center; min-width: 20px; height: 20px; border-radius: 99px; background: #FF6B6B; font-size: 11px; }
/* guide docked in the blue rail (desktop) */
.ob-side .ob-guide { position: relative; z-index: 1; right: auto; bottom: auto; width: auto; max-width: none; flex: 1 1 auto; min-height: 0; margin-top: 8px; display: flex; flex-direction: column;
  background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.22); box-shadow: none; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); color: #fff; }
.ob-side .ob-guide-h { background: transparent; border-bottom: 1px solid rgba(255,255,255,.14); }
.ob-side .ob-thread { flex: 1 1 auto; min-height: 60px; max-height: none; }
.ob-side .ob-msg, .ob-side .ob-typing { background: rgba(255,255,255,.15); color: #fff; }
.ob-side .ob-msg.me { background: var(--lime); color: var(--on-lime); }
.ob-side .ob-typing i { background: rgba(255,255,255,.7); }
.ob-side .ob-chips button { background: rgba(255,255,255,.08); border-color: rgba(255,255,255,.3); color: #fff; }
.ob-side .ob-chips button:hover { background: rgba(255,255,255,.18); border-color: #fff; color: #fff; }
.ob-side .ob-chips button.act { background: var(--lime); border-color: var(--lime); color: var(--on-lime); }
.ob-side .ob-pill { position: relative; right: auto; bottom: auto; z-index: 1; align-self: flex-start; margin-top: 8px; background: rgba(255,255,255,.14); }
@media (max-height: 940px) { .ob:not(.m) .ob-steps li > div > span { display: none; } .ob:not(.m) .ob-steps li { padding-bottom: 18px; } .ob:not(.m) .ob-steps { margin-top: 32px; } .ob:not(.m) .ob-side { padding-top: 32px; } }
/* success */
.ob-done { position: relative; min-height: 100%; display: grid; place-items: center; padding: 40px 24px; overflow: hidden; }
.ob-done-card { position: relative; z-index: 1; width: min(560px, 100%); text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; animation: obIn .5s ease; }
.ob-burst { position: relative; display: grid; place-items: center; width: 116px; height: 116px; border-radius: 99px; background: var(--lime); color: var(--on-lime); box-shadow: 0 0 0 14px color-mix(in srgb, var(--lime) 30%, transparent), 0 0 0 30px color-mix(in srgb, var(--lime) 12%, transparent); animation: obPop .6s cubic-bezier(.2, 1.6, .4, 1); }
@keyframes obPop { from { transform: scale(.3); opacity: 0; } }
.ob-conf { position: absolute; top: -20px; width: 10px; height: 16px; border-radius: 3px; animation: obFall linear forwards; }
@keyframes obFall { to { transform: translateY(110vh) rotate(720deg); opacity: .2; } }
.ob-sum { width: 100%; display: flex; flex-direction: column; gap: 2px; padding: 8px; border-radius: 22px; background: var(--surface); border: 1px solid var(--line); text-align: left; }
.ob-sum div { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 14px; }
.ob-sum div + div { border-top: 1px solid var(--line); border-radius: 0; }
.ob-sum small { color: var(--muted); display: block; }
.ob-tip { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: 14px; }
/* mobile */
.ob.m { flex-direction: column; }
.ob.m .ob-side { width: auto; padding: 18px 18px 22px; border-radius: 0 0 28px 28px; flex-direction: column; gap: 18px; }
.ob.m .ob-logo { font-size: 22px; } .ob.m .ob-logo i { width: 34px; height: 34px; }
.ob.m .ob-steps { margin: 0; flex-direction: row; gap: 8px; }
.ob.m .ob-steps li { flex: 1; flex-direction: column; gap: 8px; padding: 0; }
.ob.m .ob-steps li::before { display: none; }
.ob.m .ob-dot { width: 32px; height: 32px; font-size: 13px; }
.ob.m .ob-steps b { font-size: 13px; margin: 0; } .ob.m .ob-steps small, .ob.m .ob-steps li > div > span, .ob.m .ob-secure { display: none; }
.ob.m .ob-main::before { display: none; }
.ob.m .ob-top { padding: 14px 16px 8px; }
.ob.m .ob-body { padding: 4px 16px 40px; gap: 18px; }
.ob.m .ob-h1 { font-size: 28px; } .ob.m .ob-sub { font-size: 15px; }
.ob.m .ob-card { padding: 18px; border-radius: 20px; }
.ob.m .ob-methods, .ob.m .ob-docs { grid-template-columns: 1fr; }
.ob.m .ob-docs { grid-template-columns: 1fr 1fr; }
.ob.m .ob-slots { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.ob.m .ob-result { grid-template-columns: 1fr 1fr 1fr; } .ob.m .ob-result b { font-size: 20px; }
.ob.m .ob-sec { padding: 18px; }
.ob.m .ob-actions { flex-wrap: wrap; } .ob.m .ob-actions .ob-cta { flex: 1; }
.ob.m .ob-cta { height: 54px; font-size: 15px; padding-left: 18px; white-space: nowrap; gap: 10px; } .ob.m .ob-cta i { width: 34px; height: 34px; } .ob.m .ob-back { height: 54px; padding: 0 16px; }
.ob.m .ob-actions .ob-skip { order: 3; width: 100%; }
.ob-dock { position: sticky; bottom: 12px; z-index: 6; padding: 0 12px 12px; display: flex; flex-direction: column; }
.ob.m .ob-body { padding-bottom: 24px; }
.ob.m .ob-guide { position: relative; right: auto; bottom: auto; width: auto; max-width: none; box-shadow: 0 14px 40px rgba(11, 30, 70, .22); }
.ob.m .ob-guide-h { padding: 10px 10px 10px 12px; } .ob.m .ob-guide-h .ob-orb { width: 34px; height: 34px; }
.ob.m .ob-thread { max-height: 200px; padding: 12px; }
.ob.m .ob-pill { position: relative; right: auto; bottom: auto; align-self: flex-end; }
.ob.m .ob-pt { padding: 12px; gap: 12px; } .ob.m .ob-pt .avatar { width: 44px !important; height: 44px !important; }
.ob.m .ob-sec-h { flex-wrap: wrap; } .ob.m .ob-date { margin-left: 0; width: 100%; justify-content: center; }
.ob.m .ob-help span { display: none; }
.ob:not(.m) .ob-main { overflow: hidden; display: flex; flex-direction: column; }
.ob:not(.m) .ob-top { position: relative; flex: none; padding-top: 22px; padding-bottom: 10px; }
.ob-fit { flex: 1 1 auto; min-height: 0; overflow: hidden; }
.ob-fit-in { transform-origin: top center; }
.ob:not(.m) .ob-body { padding-bottom: 28px; gap: 18px; }
.ob:not(.m) .ob-done { min-height: 0; height: 100%; }
.ob:not(.m) .ob-sec { padding: 20px 26px; gap: 14px; }
.ob:not(.m) .ob-doc { padding: 16px; } .ob:not(.m) .ob-doc .avatar { width: 42px !important; height: 42px !important; margin-bottom: 6px; } .ob:not(.m) .ob-doc em { margin-top: 6px; }
.ob:not(.m) .ob-pt { padding: 14px 18px; } .ob:not(.m) .ob-slot { height: 52px; } .ob:not(.m) .ob-info { padding: 12px 18px; }
.ob-locked { border: 1px dashed var(--border); cursor: not-allowed; color: var(--text-2); }
.ob-locked .lk { display: inline-flex; align-items: center; gap: 5px; margin-left: 10px; padding: 4px 10px; border-radius: 99px; background: var(--surface); border: 1px solid var(--border); font-size: 12px; font-weight: 700; color: var(--muted); }
.ob-lock-note { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 13px; }
.ob-hint { min-height: 18px; }
.ob-stage { min-height: 268px; display: flex; flex-direction: column; gap: 10px; }
.ob-slot-area { min-height: 52px; }
.ob-aichip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 99px; border: 0; background: var(--lime-soft); color: #B8420F; font-weight: 700; font-size: 13px; }
.ob-aichip:hover { filter: brightness(.97); }
.ob-guide-h .ob-status { display: flex; align-items: center; gap: 6px; font-size: 12px; opacity: .85; } .ob-status i { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 9px; background: #4ADE80; box-shadow: 0 0 0 3px rgba(74, 222, 128, .25); }
.ob-ask { display: flex; align-items: center; gap: 8px; margin: 0 16px 16px; padding: 6px 6px 6px 14px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border); }
.ob-ask input { border: 0 !important; box-shadow: none !important; padding: 8px 0; background: transparent; font-size: 14px; }
.ob-ask button { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; border: 0; background: var(--accent-grad); color: #fff; }
.ob-side .ob-ask { background: rgba(255, 255, 255, .1); border-color: rgba(255, 255, 255, .3); } .ob-side .ob-ask input { color: #fff; } .ob-side .ob-ask input::placeholder { color: rgba(255, 255, 255, .6); }
.ob-ask.flash { animation: obFlash 1s ease 2; } @keyframes obFlash { 50% { box-shadow: 0 0 0 4px rgba(43, 80, 232, .45); } }
@media (max-width: 1180px) { .ob:not(.m) .ob-slot-area { min-height: 114px; } }
@media (max-width: 1180px) { .ob:not(.m) .ob-docs { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ob:not(.m) .ob-slots { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ob:not(.m) .ob-methods { grid-template-columns: 1fr; } }
@media (max-width: 1100px) { .ob:not(.m) .ob-guide { width: 320px; } }
/* ---------- theme v3: light glass rail, ink + lime accents ---------- */
.ob { background: transparent; }
.ob-side { color: var(--text); background: linear-gradient(180deg, rgba(255, 255, 255, .78) 0%, rgba(255, 255, 255, .5) 100%); border-right: 1px solid rgba(255, 255, 255, .95); box-shadow: 8px 0 40px rgba(20, 22, 30, .04); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); }
.ob-side::before { background: radial-gradient(circle, rgba(232, 245, 190, .9) 0%, transparent 70%); }
.ob-side::after { border-color: rgba(14, 26, 51, .06); }
.ob-logo i { background: var(--blue); color: var(--lime); }
.ob-dot { border-color: rgba(14, 26, 51, .18); color: var(--muted); background: rgba(255, 255, 255, .7); }
.ob-steps .on .ob-dot { background: var(--blue); color: #fff; border-color: #0E1A33; box-shadow: 0 0 0 6px rgba(14, 26, 51, .07); }
.ob-steps .done .ob-dot { background: var(--lime); color: #0E1A33; border-color: var(--lime); }
.ob-steps li:not(:last-child)::before { background: rgba(14, 26, 51, .1); } .ob-steps li.done:not(:last-child)::before { background: #2B50E8; }
.ob-steps small { color: var(--muted); opacity: 1; } .ob-steps li > div > span { color: var(--muted); opacity: 1; }
.ob-secure { color: var(--muted); }
.ob-main::before { background: radial-gradient(circle, rgba(232, 245, 190, .75) 0%, transparent 70%); }
.ob-top { background: linear-gradient(rgba(236, 237, 239, .9) 70%, transparent); }
.ob:not(.m) .ob-top { background: transparent; }
.ob-bars i { background: rgba(14, 26, 51, .1); } .ob-bars i.on { background: var(--blue); }
.ob-help { background: var(--glass-strong); border-color: rgba(255, 255, 255, .95); box-shadow: var(--shadow); }
.ob-aichip { background: var(--blue); color: #fff; }
.ob-invite { background: var(--glass-strong); color: var(--ok); border-color: rgba(34, 102, 58, .18); }
.ob-card, .ob-method, .ob-drop, .ob-prog, .ob-doc, .ob-pt, .ob-slot, .ob-sum, .ob-back, .ob-out { background: var(--glass-strong); border-color: rgba(255, 255, 255, .95); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }
.ob-card { box-shadow: var(--shadow); }
.ob-method { border-color: rgba(255, 255, 255, .95); box-shadow: var(--shadow); } .ob-method.on { border-color: #0E1A33; box-shadow: 0 0 0 4px rgba(14, 26, 51, .06), var(--shadow); }
.ob-method .tile { background: rgba(14, 26, 51, .05); color: var(--text); } .ob-method.on .tile { background: var(--blue); color: var(--lime); } .ob-method.on .ob-radio { border-color: var(--blue); }
.ob-pop { background: var(--lime); color: #0E1A33; }
.ob-sec.focus { background: linear-gradient(90deg, rgba(239, 248, 207, .7), rgba(255, 255, 255, 0)); } .ob-sec.focus::before { background: var(--blue); }
.ob-coach, .ob-demo { background: var(--lime); color: #0E1A33; }
.ob-doc.on { background: rgba(255, 255, 255, .95); border-color: #0E1A33; box-shadow: 0 0 0 4px rgba(14, 26, 51, .06); }
.ob-slot.on { background: var(--blue); border-color: #0E1A33; color: #fff; } .ob-slot.best:not(.on) { border-color: #9DB800; box-shadow: inset 0 0 0 1.5px #C5E000; background: #F7FFD6; }
.ob-slot .ob-spark { background: var(--lime); color: #0E1A33; }
.ob-info { background: var(--glass-strong); border-color: rgba(255, 255, 255, .95); color: var(--text-2); }
.ob-locked { background: rgba(14, 26, 51, .04); }
.ob-cta { background: var(--blue); box-shadow: 0 10px 24px rgba(43, 80, 232, .3); } .ob-cta i { background: var(--lime); color: #0E1A33; } .ob-cta:hover:not(:disabled) { background: #1F3FD0; }
.ob-cta:disabled { background: #C9CBD0; } .ob-cta.ready { animation: obGlow3 2s ease-in-out infinite; } @keyframes obGlow3 { 50% { box-shadow: 0 0 0 7px rgba(212, 238, 94, .55); } }
.ob-orb { background: var(--blue); color: var(--lime); } .ob-orb::after { border-color: var(--lime); }
.ob-burst { background: var(--lime); color: #0E1A33; box-shadow: 0 0 0 14px rgba(212, 238, 94, .3), 0 0 0 30px rgba(212, 238, 94, .12); }
/* Flow AI guide inside the light rail */
.ob-side .ob-guide { background: rgba(255, 255, 255, .72); border: 1px solid rgba(255, 255, 255, .95); color: var(--text); box-shadow: 0 14px 40px rgba(20, 22, 30, .08); }
.ob-side .ob-guide-h { border-bottom-color: rgba(14, 26, 51, .06); }
.ob-guide-h { background: linear-gradient(135deg, #FFFFFF, #F1F4F7); color: var(--text); }
.ob-x { background: rgba(14, 26, 51, .06); color: var(--text); }
.ob-side .ob-msg, .ob-side .ob-typing, .ob-msg, .ob-typing { background: rgba(14, 26, 51, .05); color: var(--text); }
.ob-side .ob-msg.me, .ob-msg.me { background: var(--blue); color: #fff; }
.ob-side .ob-typing i, .ob-typing i { background: rgba(14, 26, 51, .35); }
.ob-side .ob-chips button, .ob-chips button { background: rgba(255, 255, 255, .9); border-color: rgba(14, 26, 51, .1); color: var(--text-2); }
.ob-side .ob-chips button:hover { background: #fff; border-color: #0E1A33; color: var(--text); }
.ob-side .ob-chips button.act, .ob-chips button.act { background: var(--lime); border-color: var(--lime); color: #0E1A33; }
.ob-side .ob-ask, .ob-ask { background: #fff; border-color: rgba(14, 26, 51, .1); } .ob-side .ob-ask input { color: var(--text); } .ob-side .ob-ask input::placeholder { color: var(--muted-2); }
.ob-ask button { background: var(--blue); color: var(--lime); }
.ob-ask.flash { animation: obFlash3 1s ease 2; } @keyframes obFlash3 { 50% { box-shadow: 0 0 0 4px rgba(212, 238, 94, .8); } }
.ob-pill, .ob-side .ob-pill { background: var(--blue); color: #fff; }
.ob.m .ob-side { border-radius: 0 0 28px 28px; }
.ob-guide-h .flo2 { margin: -2px 0; }
.ob-guide-h b { font-size: 16px; font-weight: 800; }
.ob-pill .flo2 { margin-left: -4px; }
.ob-side { background-image: radial-gradient(80% 40% at 100% 0%, rgba(150, 175, 255, .35) 0%, transparent 70%) !important; }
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

.ob.m .ob-top { background: #EDF2FA; gap: 12px; } .ob.m .ob-top > span { white-space: nowrap; } .ob.m .ob-aichip { display: none; } .ob.m .ob-help { margin-left: auto; }

`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const digits = (v) => (v || '').replace(/\D/g, '');
  const first = (n) => (n || '').trim().split(/\s+/)[0] || '';
  const phoneFmt = (p) => { const d = digits(p).slice(-10); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p; };
  const tm = (t) => fmt(t).toLowerCase();
  const Flo = D.Flo;

  /* ---------- Flow AI guide ---------- */
  function Guide({ say, chips, onChip, onAsk, mobile, open, setOpen, unread, flash }) {
    const [thread, setThread] = useState([]); const [typing, setTyping] = useState(false); const [mood, setMood] = useState('idle'); const [bump, setBump] = useState(0); const [exp, setExp] = useState(false); const compact = mobile && !exp; const end = useRef(); const last = useRef(''); const [q, setQ] = useState('');
    useEffect(() => {
      if (!say || say.key === last.current) return; last.current = say.key; setTyping(true); setMood('think');
      let t2; const t = setTimeout(() => { setTyping(false); setThread((th) => [...th, ...(say.me ? [{ me: true, text: say.me }] : []), { text: say.text }].slice(-6)); setMood(say.mood || 'idle'); if (say.mood === 'happy') setBump((b) => b + 1); if (say.mood) t2 = setTimeout(() => setMood('idle'), 1800); }, say.fast ? 350 : 750);
      return () => { clearTimeout(t); clearTimeout(t2); };
    }, [say && say.key]);
    useEffect(() => { if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [thread.length, typing]);
    if (!open) return html`<button type="button" className="ob-pill" onClick=${() => setOpen(true)}><${D.Flo} size=${34} mood=${mood} />Flow AI guide${unread ? html`<em>${unread}</em>` : null}</button>`;
    return html`<aside className="ob-guide" aria-live="polite" aria-label="Flow AI guide">
      <div className="ob-guide-h"><${D.Flo} size=${mobile ? 38 : 48} mood=${mood} float key=${'f' + bump} bounce=${bump > 0} /><div><b>Flo · Flow AI</b><small className="ob-status"><i></i>Online · your setup guide</small></div>
        ${mobile && html`<button type="button" className="ob-x" style=${{ marginLeft: 'auto' }} aria-label=${exp ? 'Show less' : 'Show more'} onClick=${() => setExp(!exp)}><${Icon} name="chevronleft" size=${18} style=${{ transform: exp ? 'rotate(-90deg)' : 'rotate(90deg)' }} /></button>`}
        <button type="button" className="ob-x" style=${mobile ? { marginLeft: 0 } : null} aria-label="Minimise guide" onClick=${() => setOpen(false)}><${Icon} name="x" size=${18} /></button></div>
      <div className="ob-thread" ref=${end}>${(compact ? thread.slice(-1) : thread).map((m, i) => html`<div key=${i} className=${cx('ob-msg', m.me && 'me')}>${m.text}</div>`)}${typing && html`<div className="ob-typing"><i></i><i></i><i></i></div>`}</div>
      ${chips && chips.length > 0 && !compact && html`<div className="ob-chips">${chips.map((c) => html`<button type="button" key=${c.q} className=${cx(c.act && 'act')} onClick=${() => onChip(c)}>${c.act && html`<${Icon} name="sparkles" size=${12} />`} ${c.q}</button>`)}</div>`}
      ${!compact && html`<form className=${cx('ob-ask', flash && 'flash')} onSubmit=${(e) => { e.preventDefault(); if (q.trim()) { onAsk(q.trim()); setQ(''); } }}><input id="ob-ask" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flow AI anything…" aria-label="Ask Flow AI" /><button type="submit" aria-label="Send"><${Icon} name="send" size=${16} /></button></form>`}
    </aside>`;
  }

  /* scales a step down so it always fits the window (desktop) instead of scrolling */
  function Fit({ children, on }) {
    const outer = useRef(); const inner = useRef(); const [k, setK] = useState(1); const tallest = useRef(0);
    useEffect(() => {
      if (!on || !window.ResizeObserver) return;
      const measure = () => { const o = outer.current, i = inner.current; if (!o || !i || !i.offsetHeight) return; tallest.current = Math.max(tallest.current, i.offsetHeight); const nk = Math.min(1, o.clientHeight / tallest.current); setK((pk) => Math.abs(pk - nk) > 0.005 ? nk : pk); };
      measure(); const ro = new ResizeObserver(measure); ro.observe(outer.current); ro.observe(inner.current); return () => ro.disconnect();
    }, [on]);
    if (!on) return children;
    return html`<div className="ob-fit" ref=${outer}><div className="ob-fit-in" ref=${inner} style=${k < 0.999 ? { transform: `scale(${k})` } : null}>${children}</div></div>`;
  }

  /* ---------- left rail ---------- */
  const STEPS = [['Profile setup', 'Tell your team who you are.'], ['Import patients', 'Bring in the patients you already see.'], ['Book a demo', 'Practice booking with a sample patient.']];
  function Rail({ step, children }) {
    return html`<aside className="ob-side"><div className="ob-logo"><i><${Icon} name="tooth" size=${22} /></i>Dentflow</div>
      <ol className="ob-steps">${STEPS.map(([t, d], i) => html`<li key=${t} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><span className="ob-dot">${step > i + 1 ? html`<${Icon} name="check" size=${18} />` : i + 1}</span><div><small>STEP ${i + 1}</small><b>${t}</b><span>${d}</span></div></li>`)}</ol>
      ${children}<div className="ob-secure"><${Icon} name="lock" size=${20} />Your clinic’s data is encrypted and stored securely.</div></aside>`;
  }
  function Actions({ onBack, onSkip, onNext, label, ready, disabled }) {
    return html`<div className="ob-actions">${onSkip && html`<button type="button" className="ob-skip" onClick=${onSkip}>Skip for now</button>`}<span className="grow"></span>
      ${onBack && html`<button type="button" className="ob-back" onClick=${onBack}><${Icon} name="chevronleft" size=${18} />Back</button>`}
      <button type="button" className=${cx('ob-cta', ready && 'ready')} disabled=${disabled} onClick=${onNext}>${label}<i><${Icon} name="arrowright" size=${20} /></i></button></div>`;
  }

  /* ---------- step 1 ---------- */
  function Profile({ s, v, set, next, mobile }) {
    const fileRef = useRef(); const ph = digits(v.phone); const phoneOk = ph.length === 10 && /^[6-9]/.test(ph); const nameOk = v.name.trim().length > 1; const ok = nameOk && phoneOk;
    const pick = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; if (f.size > 5e6) { set({ ...v, photoErr: 'That image is over 5 MB.' }); return; } const r = new FileReader(); r.onload = () => set({ ...v, photo: r.result, photoErr: '' }); r.readAsDataURL(f); };
    return html`<div className="ob-body narrow">
      <span className="ob-invite"><${Icon} name="checkcircle" size=${18} />You’ve been invited to join ${s.clinic.name}</span>
      <h1 className="ob-h1">Set up your profile</h1><p className="ob-sub">This takes about a minute. Your team will see this on schedules and patient records.</p>
      <div className="ob-card">
        <div className="ob-photo"><span className="ob-ava">${v.photo ? html`<img src=${v.photo} alt="Profile photo preview" />` : nameOk ? D.initials(v.name) : html`<${Icon} name="userid" size=${30} />`}</span>
          <div className="grow"><b>Profile photo</b><span className="ob-opt">Optional</span><small className="muted block" style=${{ marginTop: 4 }}>${v.photoErr ? html`<span className="ob-err">${v.photoErr}</span>` : 'JPG or PNG, up to 5 MB'}</small></div>
          <input ref=${fileRef} type="file" accept="image/png,image/jpeg" hidden onChange=${pick} /><button type="button" className="ob-out" onClick=${() => fileRef.current.click()}><${Icon} name="upload" size=${18} />${v.photo ? 'Change' : 'Upload'}</button></div>
        <label className="stack-sm"><span className="ob-label">Full name ${nameOk && html`<small className="ob-ok"><${Icon} name="check" size=${14} />Looks good</small>`}</span><input id="ob-name" className="ob-in" value=${v.name} autoComplete="name" onInput=${(e) => set({ ...v, name: e.target.value })} placeholder="e.g. Priya Nair" /></label>
        <label className="stack-sm"><span className="ob-label">Mobile number ${phoneOk && html`<small className="ob-ok"><${Icon} name="check" size=${14} />Valid number</small>`}</span>
          <div className="ob-phone"><b>+91</b><input id="ob-phone" inputMode="numeric" autoComplete="tel-national" value=${v.phone} onInput=${(e) => set({ ...v, phone: digits(e.target.value).slice(0, 10).replace(/^(\d{5})(\d)/, '$1 $2') })} placeholder="10-digit mobile number" /></div>
          <span className="ob-hint">${ph.length === 10 && !phoneOk && html`<span className="ob-err">Indian mobile numbers start with 6, 7, 8 or 9.</span>`}</span></label>
        <div className="stack-sm" style=${{ paddingTop: 18, borderTop: '1px solid var(--line)' }}><span className="ob-label">Role & email<small><${Icon} name="lock" size=${14} />Set by your clinic</small></span>
          <div className="ob-locked" title="Locked: set by your clinic admin" aria-label=${'Role: ' + s.user.role + ' (locked)'}><${Icon} name="userid" size=${20} />${s.user.role}<small>Role</small><span className="lk"><${Icon} name="lock" size=${13} />Locked</span></div>
          <div className="ob-locked" title="Locked: set by your clinic admin" aria-label=${'Email: ' + s.user.email + ' (locked)'}><${Icon} name="chat" size=${20} />${s.user.email}<small>Email</small><span className="lk"><${Icon} name="lock" size=${13} />Locked</span></div>
          <span className="ob-lock-note"><${Icon} name="lock" size=${14} />Only your clinic admin can change your role and email.</span></div>
        <button type="button" className=${cx('ob-cta full', ok && 'ready')} disabled=${!ok} onClick=${next}>Continue<i><${Icon} name="arrowright" size=${20} /></i></button>
      </div>
      <p className="ob-legal">By continuing, you agree to Dentflow’s Terms of Service and Privacy Policy.</p></div>`;
  }

  /* ---------- step 2 ---------- */
  const METHODS = [
    { id: 'scan', icon: 'camera', t: 'Scan & upload', d: 'Scan paper registers or upload files straight from your device.', f: 'PDF, JPG, PNG', accept: '.pdf,image/*' },
    { id: 'app', icon: 'transfer', t: 'Import from another app', d: 'Switching software? Upload an export file, or let our team move it for you.', f: 'CSV, XLSX', pop: true, accept: '.csv,.xlsx,.xls' },
    { id: 'link', icon: 'globe', t: 'Paste a link', d: 'Paste a Google Sheets or Drive link. Make sure link sharing is on.', f: 'Google Sheets' },
  ];
  function Import({ imp, setImp, back, next, skip, onEvent }) {
    const fileRef = useRef(); const [over, setOver] = useState(false); const [url, setUrl] = useState(''); const [urlErr, setUrlErr] = useState('');
    const m = METHODS.find((x) => x.id === imp.method);
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const run = (label, job) => {
      setImp({ ...imp, status: 'run', pct: 0, label }); onEvent('run');
      if (DB && job) { /* real import: animate while Supabase works, then show its real counts */
        const stages = ['Uploading ' + label, 'Matching columns', 'Checking duplicates by phone']; let p = 0;
        const t = setInterval(() => { p = Math.min(90, p + 3); setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 80);
        job().then((r) => { clearInterval(t); setImp((x) => ({ ...x, status: 'done', pct: 100, ...r })); onEvent(r.queued ? 'queued' : 'done', r); })
          .catch((e) => { clearInterval(t); setImp((x) => ({ ...x, status: 'idle', err: DB.friendly(e) })); onEvent('error', DB.friendly(e)); });
        return;
      }
      const stages = ['Reading ' + label, 'Matching columns', 'Checking duplicates by phone']; let p = 0;
      const t = setInterval(() => { p += 4; if (p >= 100) { clearInterval(t); const r = imp.method === 'scan' ? { n: 61, dup: 2, check: 4 } : imp.method === 'link' ? { n: 132, dup: 3, check: 0 } : { n: 248, dup: 3, check: 1 }; setImp((x) => ({ ...x, status: 'done', pct: 100, ...r })); onEvent('done', r); }
        else setImp((x) => ({ ...x, pct: p, stage: stages[Math.min(2, Math.floor(p / 34))] })); }, 60);
    };
    const files = (list) => { if (!list || !list.length) return; const arr = Array.from(list); run(arr.length > 1 ? `${arr.length} files` : arr[0].name, DB && (async () => { let last; for (const f of arr) last = await DB.importFile(imp.method, f); return arr.length > 1 ? { ...last, n: 0, queued: true } : last; })); };
    const checkLink = () => { if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(url.trim())) { setUrlErr('Paste a link that starts with https://docs.google.com or https://drive.google.com'); return; } setUrlErr(''); run('your Google Sheet', DB && (() => DB.importLink(url.trim()))); };
    return html`<div className="ob-body">
      <h1 className="ob-h1">Bring in your existing patients</h1><p className="ob-sub">Pick how you’d like to import them. You can always add more patients later.</p>
      <div className="ob-methods" role="radiogroup">${METHODS.map((x) => html`<button type="button" role="radio" aria-checked=${imp.method === x.id} key=${x.id} className=${cx('ob-method', imp.method === x.id && 'on')} onClick=${() => { setImp({ method: x.id, status: 'idle' }); onEvent('pick', x.id); }}>
        <i className="ob-radio"></i><span className="tile"><${Icon} name=${x.icon} size=${26} /></span><b>${x.t}</b><p>${x.d}</p><footer><span>${x.f}</span>${x.pop && html`<span className="ob-pop">Most popular</span>`}</footer></button>`)}</div>
      <div className="ob-stage">${m && imp.status === 'idle' && (m.id === 'link'
        ? html`<div className="stack-sm"><div className="ob-link"><input id="ob-url" className="ob-in" value=${url} onInput=${(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" /><button type="button" className="ob-out" onClick=${checkLink}>Check link</button></div>${urlErr && html`<span className="ob-err">${urlErr}</span>`}<button type="button" className="ob-skip" style=${{ alignSelf: 'flex-start', padding: 0, fontSize: 14 }} onClick=${() => { setUrl('https://docs.google.com/spreadsheets/d/smilecare-patients'); }}>Use a sample link</button></div>`
        : html`<div className=${cx('ob-drop', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); files(e.dataTransfer.files); }}>
            <span className="tile tile-lg"><${Icon} name="upload" size=${24} /></span><b>Drop ${m.id === 'scan' ? 'photos or PDFs of your register' : 'your export file'} here</b><span>or</span>
            <div className="row gap-sm wrap center"><input ref=${fileRef} type="file" accept=${m.accept} multiple=${m.id === 'scan'} hidden onChange=${(e) => files(e.target.files)} /><button type="button" className="ob-out" onClick=${() => fileRef.current.click()}><${Icon} name="upload" size=${18} />Choose ${m.id === 'scan' ? 'files' : 'file'}</button><button type="button" className="ob-out" onClick=${() => run(m.id === 'scan' ? '3 register pages' : 'patients-export.csv')}><${Icon} name="sparkles" size=${18} />Try a sample</button></div>
            ${m.id === 'app' && html`<button type="button" className="ob-skip" style=${{ fontSize: 14, padding: 4 }} onClick=${() => onEvent('team')}>Rather not? Our team can move your data for free</button>`}</div>`)}
      ${imp.status === 'run' && html`<div className="ob-prog"><div className="row gap-sm"><${D.Flo} size=${32} mood="think" /><b className="grow">${imp.stage || 'Reading ' + imp.label}…</b><b className="num">${imp.pct}%</b></div><div className="progress"><i style=${{ width: imp.pct + '%' }}></i></div></div>`}
      ${imp.err && imp.status === 'idle' && html`<span className="ob-err" role="alert">${imp.err}</span>`}
      ${imp.status === 'done' && imp.queued && html`<div className="ob-prog"><div className="row gap-sm"><span className="tile tile-ok"><${Icon} name="checkcircle" size=${20} /></span><div className="grow left"><b>Received ${imp.label}</b><small className="muted">Our team will add these patients within 1 working day. We’ll notify you when they’re in.</small></div><button type="button" className="ob-skip" style=${{ fontSize: 14 }} onClick=${() => setImp({ method: imp.method, status: 'idle' })}>Redo</button></div></div>`}
      ${imp.status === 'done' && !imp.queued && html`<div className="ob-prog"><div className="row gap-sm"><span className="tile tile-ok"><${Icon} name="checkcircle" size=${20} /></span><div className="grow left"><b>${imp.n} patients ready to import</b><small className="muted">From ${imp.label} · columns matched: ${(imp.matched || ['Name', 'Phone', 'Age', 'Last visit']).join(', ')}</small></div><button type="button" className="ob-skip" style=${{ fontSize: 14 }} onClick=${() => setImp({ method: imp.method, status: 'idle' })}>Redo</button></div>
        <div className="ob-result"><div><b>${imp.n}</b><small>Patients</small></div><div><b>${imp.dup}</b><small>Shared numbers</small></div><div><b>${imp.check}</b><small>Need a check</small></div></div></div>`}</div>
      <p className="ob-note"><${Icon} name="lock" size=${18} />Patient data is encrypted and never shared outside your clinic.</p>
      <${Actions} onSkip=${skip} onBack=${back} onNext=${next} label=${imp.status === 'done' ? (imp.queued ? 'Continue' : `Import ${imp.n} & continue`) : 'Continue'} ready=${imp.status === 'done'} disabled=${imp.status === 'run'} /></div>`;
  }

  /* ---------- step 3 ---------- */
  /* practice data, exactly as in the Figma "Onboarding / 03 Book a demo" design */
  const DEMO_PTS = [{ name: 'Anjali Menon', age: 34, gender: 'Female', reason: 'Toothache' }, { name: 'Rajesh Kumar', age: 45, gender: 'Male', reason: 'Filling check' }, { name: 'Soya Manas', age: 28, gender: 'Female', reason: 'Sensitivity' }, { name: 'Faizal Rahman', age: 52, gender: 'Male', reason: 'Scaling' }];
  const DEMO_DOCS = [
    { id: 'ann', name: 'Dr. Ann Joseph', short: 'Dr. Ann', role: 'General dentist', tone: 'blue', from: 570, booked: [600, 660] },
    { id: 'kuriyan', name: 'Dr. Kuriyan Jacob', short: 'Dr. Kuriyan', role: 'Orthodontist', tone: 'green', from: 570, booked: [570, 630] },
    { id: 'irene', name: 'Dr. Irene Simon', short: 'Dr. Irene', role: 'Root canal', tone: 'warm', from: 570, booked: [630, 690] },
    { id: 'rahulm', name: 'Dr. Rahul Mohan', short: 'Dr. Rahul', role: 'Implants', tone: 'lime', from: 840, booked: [870] },
  ];
  const DEMO_NOW = 540; /* practice runs at 9:00 AM */
  const demoSlots = (d) => Array.from({ length: 6 }, (_, i) => d.from + i * 30).map((t) => ({ t, free: !d.booked.includes(t) }));
  window.DFO_DEMO = { DEMO_DOCS, demoSlots, DEMO_NOW };
  function Demo({ s, demo, setDemo, back, skip, book, onEvent }) {
    const p = DEMO_PTS[demo.pi % DEMO_PTS.length]; const reason = p.reason; const pool = DEMO_PTS;
    const docs = DEMO_DOCS.map((d) => ({ d, h: true, later: d.from > DEMO_NOW + 60, off: false }));
    const sel = docs.find((x) => x.d.id === demo.doctorId);
    const slots = sel ? demoSlots(sel.d) : [];
    const best = slots.find((x) => x.free);
    const focus = !demo.doctorId ? 'doc' : demo.time == null ? 'time' : 'go';
    /* no auto-scroll: the patient card must stay in view */
    const today = D.dayDate(s, 0);
    return html`<div className="ob-body">
      <h1 className="ob-h1">Book a demo appointment <span className="ob-demo">DEMO</span></h1><p className="ob-sub">Walk through one booking with a sample patient — it’s exactly how you’ll schedule every day.</p>
      <div className="ob-info"><${Icon} name="alert" size=${20} />This is practice only. Nothing is saved to your clinic’s records.</div>
      <div className="ob-card ob-book">
        <section className="ob-sec"><div className="ob-sec-h"><span className="ob-n done"><${Icon} name="check" size=${16} /></span>Patient</div>
          <div className="ob-pt"><${Avatar} name=${p.name} size=${52} tone="warm" /><div className="left"><b style=${{ fontSize: 18 }}>${p.name}</b><small>${p.age} yrs · ${p.gender} · ${reason}</small></div><button type="button" className="ob-change" onClick=${() => { setDemo({ ...demo, pi: demo.pi + 1 }); onEvent('patient', pool[(demo.pi + 1) % pool.length].name); }}>Change</button></div></section>
        <section className=${cx('ob-sec', focus === 'doc' && 'focus')}><div className="ob-sec-h"><span className=${cx('ob-n', demo.doctorId && 'done')}>${demo.doctorId ? html`<${Icon} name="check" size=${16} />` : 2}</span>Doctor${focus === 'doc' && html`<span className="ob-coach"><${Icon} name="sparkles" size=${14} />Start here</span>`}</div>
          <div className="ob-docs">${docs.map(({ d, h, later, off }) => html`<button type="button" key=${d.id} disabled=${off && !later} className=${cx('ob-doc', demo.doctorId === d.id && 'on')} onClick=${() => { setDemo({ ...demo, doctorId: d.id, time: null }); onEvent('doc', d); }}>
            ${demo.doctorId === d.id && html`<span className="ob-tick"><${Icon} name="check" size=${14} /></span>`}<${Avatar} name=${d.name} size=${48} tone=${d.tone} /><b>${d.name}</b><small>${d.role}</small>
            <em className=${cx(later && 'later', off && !later && 'off')}>${later ? `From ${fmt(d.from).toLowerCase()}` : 'Available'}</em></button>`)}</div></section>
        <section className=${cx('ob-sec', focus === 'time' && 'focus')}><div className="ob-sec-h"><span className=${cx('ob-n', demo.time != null && 'done')}>${demo.time != null ? html`<${Icon} name="check" size=${16} />` : 3}</span>Time${focus === 'time' && html`<span className="ob-coach"><${Icon} name="sparkles" size=${14} />Pick a slot</span>`}<span className="ob-date"><${Icon} name="calendar" size=${16} />Today, ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][today.getDay()]} ${today.getDate()} ${today.toLocaleString('en', { month: 'short' })}</span></div>
          <div className="ob-slot-area">${!sel ? html`<p className="muted">Choose a doctor to see their free slots.</p>` : !slots.length ? html`<p className="muted">No slots left today for ${sel.d.short}. Try another doctor.</p>`
            : html`<div className="ob-slots">${slots.map(({ t, free }) => html`<button type="button" key=${t} disabled=${!free} className=${cx('ob-slot', demo.time === t && 'on', best && best.t === t && 'best')} onClick=${() => { setDemo({ ...demo, time: t }); onEvent('time', t); }}>${best && best.t === t && demo.time !== t && html`<span className="ob-spark"><${Icon} name="sparkles" size=${12} /></span>`}${fmt(t).toLowerCase()}</button>`)}</div>`}</div>
          <div className="ob-legend"><span><i></i>Available</span><span><i className="l-on"></i>Selected</span><span><i className="l-bk"></i>Booked</span><span><i className="l-ai"></i>Flow AI pick</span></div></section>
      </div>
      <${Actions} onSkip=${skip} onBack=${back} onNext=${() => book(p, sel.d, demo.time)} label="Book appointment" ready=${focus === 'go'} disabled=${focus !== 'go'} /></div>`;
  }

  /* ---------- success ---------- */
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

  function Onboarding({ mobile, onDone }) {
    const { s, set } = useStore();
    const [step, setStep] = useState(1);
    const DB = window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const [v, setV] = useState(() => DB ? { name: s.user.name && s.user.name !== s.user.email.split('@')[0] ? s.user.name : '', phone: (s.user.phone || '').replace(/^(\d{5})(\d)/, '$1 $2'), photo: s.user.photo || null, photoErr: '' } : { name: '', phone: '', photo: null, photoErr: '' });
    useEffect(() => { if (DB && step > 1) DB.setStep(step).catch(() => {}); }, [step]);
    const [imp, setImp] = useState({ method: 'app', status: 'idle' });
    const [demo, setDemo] = useState({ pi: 0, doctorId: null, time: null });
    const [booked, setBooked] = useState(null);
    const [say, setSay] = useState(null); const [open, setOpen] = useState(true); const [unread, setUnread] = useState(0);
    const scroller = useRef();
    /* practice booking always runs at 10:40 AM, whatever the live clinic clock says */
    const sd = useMemo(() => ({ ...s, now: Math.min(s.now, 10 * 60 + 40) }), [s]);
    const tell = (key, text, me, fast, mood) => { setSay({ key: key + ':' + Date.now(), text, me, fast, mood }); if (!open) setUnread((u) => u + 1); };
    useEffect(() => { if (open) setUnread(0); }, [open]);
    useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [step]);

    /* contextual guidance */
    useEffect(() => {
      if (step === 1) tell('s1', `Hi! I’m Flow AI. I’ll help you set up DentFlow in about 2 minutes. Start with your name. Doctors see it on every booking you make.`);
      if (step === 2) tell('s2', `Nice work, ${first(v.name)}. Now bring in the patients you already have, so search finds them from day one. Most clinics pick “Import from another app”.`);
      if (step === 3) tell('s3', `Last step: let’s practise one booking. Anjali has a toothache. Pick a doctor first. I’ll point you through it.`);
      if (step === 4) tell('s4', booked ? `That’s exactly how you’ll book every day. Open your dashboard whenever you’re ready. I’ll be in the top bar under “Ask Flow AI”.` : `All done! I’ll be in the top bar under “Ask Flow AI” whenever you need me.`);
    }, [step]);
    const nameOk = v.name.trim().length > 1; const phoneOk = digits(v.phone).length === 10 && /^[6-9]/.test(digits(v.phone));
    useEffect(() => { if (step !== 1 || !nameOk) return; const t = setTimeout(() => tell('name', `Nice to meet you, ${first(v.name)}! 😊 Next, your mobile number. You’ll use it to log in with an OTP and to get delay alerts.`, null, false, 'happy'), 900); return () => clearTimeout(t); }, [nameOk && first(v.name)]);
    useEffect(() => { if (step === 1 && phoneOk && nameOk) tell('phone', `Perfect ✓ Your role and email were set by ${s.clinic.name}, so there’s nothing else to fill in. Press Continue.`, null, true, 'happy'); }, [phoneOk]);
    /* more reactions while typing */
    const pd = digits(v.phone);
    useEffect(() => { if (step !== 1 || !pd) return; const t = setTimeout(() => { if (!/^[6-9]/.test(pd)) tell('pstart', 'Hmm, Indian mobile numbers start with 6, 7, 8 or 9. Could you check the first digit?', null, true, 'oops'); else if (pd.length === 10 && !nameOk) tell('pname', 'Number looks good ✓ Now add your full name above.', null, true, 'happy'); }, 600); return () => clearTimeout(t); }, [pd]);
    useEffect(() => { if (step === 1 && v.photo) tell('photo', 'Looking good! 📸 Doctors will see this next to your bookings.', null, true, 'happy'); }, [v.photo]);

    const onImport = (ev, x) => {
      if (ev === 'pick') tell('pick', { scan: 'Take clear photos of each register page. I’ll read names and phone numbers and flag anything I’m unsure of.', app: 'Drop your CSV or Excel export. I’ll match the columns and catch duplicates by phone number.', link: 'Paste the Google Sheets link. Sharing must be set to “Anyone with the link can view”.' }[x], null, true);
      if (ev === 'run') tell('run', 'Reading it now…', null, true);
      if (ev === 'done') tell('done', `🎉 Found ${x.n} patients. ${x.dup} share a phone number with someone else, so I kept them as family members.${x.check ? ` ${x.check} entr${x.check > 1 ? 'ies need' : 'y needs'} a quick check later.` : ''} Looks clean!`, null, false, 'happy');
      if (ev === 'queued') tell('queued', 'Got it. Files like Excel sheets, photos and links are checked by our team, so your patients will appear within 1 working day. You can carry on.');
      if (ev === 'error') tell('err', `That didn’t work: ${x} You can try again, or skip this step and import later.`, null, false, 'oops');
      if (ev === 'team' && DB) DB.requestTeam().catch((e) => tell('err', `I couldn’t send that request: ${DB.friendly(e)}`, null, true));
      if (ev === 'team') tell('team', 'Done. I’ve asked our migration team to contact you within 1 working day. You can carry on with setup meanwhile.', 'Can your team move it for me?');
    };
    const onDemo = (ev, x) => {
      if (ev === 'patient') tell('pt', `Switched to ${x}. In real life, you’d search by name or phone number.`, null, true);
      if (ev === 'doc') { const sl = demoSlots(x).filter((z) => z.free); const later = x.from > DEMO_NOW + 60; tell('doc', later ? `${x.short} joins at ${fmt(x.from)}. You can still book one of their afternoon slots.` : `${x.short} is in today. Crossed-out slots are booked. ${sl.length ? `I’d pick ${fmt(sl[0].t)}. It’s the earliest gap (marked with a spark).` : 'No gaps left today, so try another doctor.'}`); }
      if (ev === 'time') tell('time', `Great choice. ${fmt(x)} is set. Press “Book appointment”. It’s only practice, so nothing is saved.`, null, true);
    };
    const QA = {
      1: [{ q: 'Why do you need my number?', a: 'For OTP login and alerts, like when a doctor runs late. Patients never see it.' }, { q: 'Can I change this later?', a: 'Yes. Go to Settings → Profile any time. Your role and email can only be changed by your clinic admin.' }],
      2: [{ q: 'What file formats work?', a: 'CSV and Excel from most dental apps, photos or PDFs of paper registers, and Google Sheets links.' }, { q: 'What about duplicates?', a: 'I check phone numbers. Family members who share a number are kept as separate patients and linked together.' }, { q: 'Can I skip this?', a: 'Sure. You can import from Patients → Import records later. New patients get registered at the desk as they come in.' }],
      3: [{ q: 'Pick for me', act: true }, { q: 'Is this saved?', a: 'No. It’s a practice booking only. Your real schedule stays untouched.' }, { q: 'What are crossed-out slots?', a: 'Already booked. Doctors set their own working hours, and you book into the gaps.' }],
    };
    const onChip = (c) => {
      if (c.act) { const d = DEMO_DOCS[0]; const t = demoSlots(d).find((z) => z.free).t; setDemo((x) => ({ ...x, doctorId: d.id, time: t })); tell('auto', `I picked ${d.short} at ${fmt(t)}. They’re free and it’s the earliest slot. Press “Book appointment” to confirm.`, 'Pick for me'); return; }
      tell('qa', c.a, c.q, true);
    };

    const answerFree = (text) => {
      const t = text.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
      const a = has('import', 'csv', 'excel', 'xlsx', 'file', 'register', 'sheet') ? 'You can import a CSV or Excel export, photos or PDFs of a paper register, or a Google Sheets link. I match the columns and flag duplicates by phone number.'
        : has('email', 'role', 'lock') ? 'Your role and email come from your clinic admin, so they are locked here. Ask the admin if either is wrong.'
        : has('phone', 'number', 'otp', 'mobile') ? 'Your mobile number is used for OTP login and for alerts like a doctor running late. Patients never see it.'
        : has('skip', 'later') ? 'You can skip any step and come back from the sidebar menu → Replay setup guide.'
        : has('safe', 'secure', 'privacy', 'data') ? 'Patient data is encrypted and stays inside your clinic. Nothing in the practice booking is saved.'
        : has('doctor', 'slot', 'book', 'time') ? 'Pick a doctor, then a free slot. Crossed-out slots are already booked. Tap “Pick for me” on step 3 and I’ll choose the earliest gap.'
        : has('long', 'minute', 'how much') ? 'Setup takes about 2 minutes: profile, patient import, and one practice booking.'
        : 'I can help with your profile, importing patients and booking. Try “What file formats work?” or “Why is my email locked?”';
      tell('free', a, text, true);
    };
    const [flash, setFlash] = useState(false);
    const focusAsk = () => { setOpen(true); setFlash(true); setTimeout(() => { const el = document.getElementById('ob-ask'); if (el) el.focus(); }, 60); setTimeout(() => setFlash(false), 2100); };
    const saveProfile = () => { set((x) => ({ ...x, user: { ...x.user, name: v.name.trim(), phone: v.phone, photo: v.photo } })); if (DB) DB.saveProfile({ name: v.name, phone: v.phone, photo: v.photo, step: 2 }).then((p) => { if (p.avatar_url) set((x) => ({ ...x, user: { ...x.user, photo: p.avatar_url } })); }).catch((e) => tell('perr', `I couldn’t save your profile: ${DB.friendly(e)} I’ll keep your details here. Try Back → Continue again.`)); };
    const finish = () => { onDone(first(v.name)); };
    const book = (p, d, t) => { setBooked({ p: p.name, d: d.name || d.short, t }); if (DB) DB.saveDemo({ patient: p.name, doctor: d.name || d.short, minutes: t }).catch(() => {}); setStep(4); };

    if (step === 4) return html`<${Done} s=${s} v=${v} imp=${imp} booked=${booked} finish=${finish} />`;
    const page = step === 1 ? html`<${Profile} s=${s} v=${v} set=${setV} mobile=${mobile} next=${() => { saveProfile(); setStep(2); }} />`
      : step === 2 ? html`<${Import} imp=${imp} setImp=${setImp} back=${() => setStep(1)} skip=${() => { setImp({ method: imp.method, status: 'idle' }); setStep(3); }} next=${() => setStep(3)} onEvent=${onImport} />`
      : step === 3 ? html`<${Demo} s=${sd} demo=${demo} setDemo=${setDemo} back=${() => setStep(2)} skip=${() => { setBooked(null); setStep(4); }} book=${book} onEvent=${onDemo} />`
      : html`<${Done} v=${v} imp=${imp} booked=${booked} finish=${finish} />`;
    const guide = html`<${Guide} say=${say} chips=${step < 4 ? QA[step] : null} onChip=${onChip} onAsk=${answerFree} flash=${flash} mobile=${mobile} open=${open} setOpen=${setOpen} unread=${unread} />`;
    return html`<div className=${cx('ob', mobile && 'm')}>
      ${(step < 4 || !mobile) && html`<${Rail} step=${step}>${!mobile && guide}<//>`}
      <main className="ob-main" ref=${scroller}>
        ${step < 4 && html`<div className="ob-top"><div className="ob-bars">${[1, 2, 3].map((i) => html`<i key=${i} className=${cx(step >= i && 'on')}></i>`)}</div><span>Step ${step} of 3</span><button type="button" className="ob-aichip" onClick=${focusAsk}><${Icon} name="sparkles" size=${14} />AI-guided setup</button><button type="button" className="ob-help" onClick=${() => { setOpen(true); tell('help', 'I’m here. Tap a question below, or just carry on. I’ll explain each step as you go.', 'Need help?', true); }}><${Icon} name="sparkles" size=${18} /><span>Need help?</span></button></div>`}
        ${!mobile && step < 4 ? html`<${Fit} on=${true} key=${step}>${page}<//>` : page}
        ${mobile && step < 4 ? html`<div className="ob-dock">${guide}</div>` : null}
      </main>
    </div>`;
  }

  window.DFO = { Onboarding };
})();
