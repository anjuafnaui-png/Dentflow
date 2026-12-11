/* DentFlow onboarding (green, v7): a receptionist joins from the clinic's email invite.
   Join → (Google: phone) → Import patients → Importing → First booking → Setting up → Review → dashboard.
   Left sidebar: logo, a 3-step stepper with a progress line, and Flow AI pinned at the bottom (it grows upward). */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, Avatar, cx, useStore } = D;

  const css = `
.ob{position:fixed;inset:0;background:#EDF2EC;font-family:Manrope,system-ui,sans-serif;color:#121512;overflow:hidden;
  --ob-soft:#F4F7F3;--ob-ln:#E3EAE2;--ob-tx:#2A302A;--ob-mu:#7A837A;--ob-mu2:#A3ACA3;--ob-g:#2D9F54;--ob-g2:#1F8E45;--ob-gl:#E6F6DC;--ob-lime:#C6F07A;--ob-limeb:#EAF8D6;--ob-red:#D64545}
.ob *{box-sizing:border-box}
.ob button{font-family:inherit;cursor:pointer}
.ob-glow{position:absolute;border-radius:50%;pointer-events:none}
.ob-side{position:absolute;left:16px;top:16px;bottom:16px;width:340px;background:#fff;border-radius:30px;padding:30px 22px 20px;display:flex;flex-direction:column;box-shadow:0 20px 50px -40px rgba(20,40,20,.4);z-index:3}
.ob-side .df-logo{padding-left:8px}
.ob-steps{position:relative;display:flex;flex-direction:column;gap:6px;margin-top:40px;flex:none}
.ob-line{position:absolute;left:26px;top:26px;width:2px;background:#E3EAE2;border-radius:1px}
.ob-line i{position:absolute;left:0;top:0;width:100%;background:linear-gradient(180deg,#8BD45E,#2D9F54);border-radius:1px;transition:height .7s cubic-bezier(.4,0,.2,1)}
.ob-st{position:relative;display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 12px;border-radius:18px;font-size:15px;font-weight:600;color:var(--ob-mu);transition:background .35s,color .35s,box-shadow .35s}
.ob-st .n{position:relative;z-index:1;width:28px;height:28px;border-radius:50%;border:1.5px solid #D3DBD2;display:grid;place-items:center;font-size:13px;font-weight:700;flex:none;background:#fff;transition:all .35s}
.ob-st small{display:block;font-size:12px;font-weight:500;color:inherit;opacity:.85;margin-top:1px}
.ob-st.on{background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff;box-shadow:0 12px 24px -14px rgba(31,142,69,.9)}.ob-st.on .n{border:0;color:var(--ob-g2)}
.ob-st.dn{color:#121512}.ob-st.dn .n{border:0;background:var(--ob-lime);color:#121512}
.ob-flow{margin-top:auto;border-radius:24px;padding:16px;background:linear-gradient(180deg,#FBFFF7,#EEF9DF);border:1px solid #E1F0D2;display:flex;flex-direction:column;min-height:0;flex-shrink:1}
.ob-fh{display:flex;align-items:center;gap:12px;flex:none}
.ob-fh b{font-size:15px;font-weight:700;display:block}.ob-fh small{font-size:12px;color:var(--ob-mu);display:flex;align-items:center;gap:6px;margin-top:2px}
.ob-fh small i{width:7px;height:7px;border-radius:50%;background:#4CC46E}
.ob-orb{border-radius:50%;flex:none;position:relative;background:radial-gradient(circle at 32% 28%,#FFF 0%,#EFFFD2 9%,#B8EC6E 26%,#66C64C 52%,#23974A 78%,#14713A 100%);box-shadow:0 10px 22px -6px rgba(35,151,74,.55),inset -3px -5px 10px rgba(10,80,30,.35)}
.ob-orb::after{content:"";position:absolute;left:22%;top:14%;width:34%;height:22%;border-radius:50%;background:rgba(255,255,255,.75);filter:blur(2px);transform:rotate(-20deg)}
.ob-msgs{display:flex;flex-direction:column;gap:8px;margin-top:14px;overflow:auto;min-height:0}
.ob-bub{background:#fff;border-radius:16px 16px 16px 6px;padding:11px 13px;font-size:13px;line-height:1.55;color:var(--ob-tx);box-shadow:0 6px 16px -14px rgba(20,60,20,.5);align-self:flex-start;animation:obIn .35s ease both;flex:none}
.ob-bub b{color:#121512}
.ob-bub.me{align-self:flex-end;background:#111411;color:#fff;border-radius:16px 16px 6px 16px}
.ob-typing{display:flex;gap:4px;padding:13px 14px}.ob-typing i{width:6px;height:6px;border-radius:50%;background:#9FCB86;animation:obDot 1s infinite}.ob-typing i:nth-child(2){animation-delay:.15s}.ob-typing i:nth-child(3){animation-delay:.3s}
.ob-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;flex:none}
.ob-chips button{background:#fff;border:1px solid #DCEBD0;border-radius:15px;padding:7px 11px;font-size:12px;font-weight:600;color:var(--ob-tx)}
.ob-chips button:hover{border-color:#9FCB86;background:#FAFFF5}
.ob-ask{margin-top:12px;height:46px;border-radius:23px;background:#fff;border:1px solid #DCEBD0;display:flex;align-items:center;padding:0 4px 0 14px;flex:none}
.ob-ask:focus-within{border-color:var(--ob-g);box-shadow:0 0 0 4px rgba(45,159,84,.12)}
.ob-ask input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:13px;font-weight:500;color:#121512}
.ob-ask button{width:38px;height:38px;border-radius:50%;border:0;background:linear-gradient(135deg,#34AE5C,#1F8E45);display:grid;place-items:center;color:#fff;flex:none}
.ob-ask button:disabled{opacity:.5;cursor:default}
.ob-sfoot{margin-top:14px;display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ob-mu);padding-left:6px;flex:none}
.ob-main{position:absolute;left:356px;right:0;top:0;bottom:0;display:flex;flex-direction:column}
.ob-tb{height:92px;flex:none;display:flex;align-items:center;gap:14px;padding:0 40px 0 44px}
.ob-prog{display:flex;gap:6px}.ob-prog i{width:44px;height:6px;border-radius:3px;background:#D9E2D8;overflow:hidden;position:relative}
.ob-prog i::after{content:"";position:absolute;inset:0;background:var(--ob-g);transform:scaleX(0);transform-origin:left;transition:transform .6s}.ob-prog i.f::after{transform:scaleX(1)}
.ob-tb .t{font-size:13px;font-weight:700;color:var(--ob-tx)}
.ob-pill{height:42px;border-radius:21px;background:#fff;border:0;display:flex;align-items:center;gap:8px;padding:0 18px;font-size:13.5px;font-weight:600;box-shadow:0 6px 18px -14px rgba(20,40,20,.5);margin-left:auto;color:#121512}
.ob-stage{flex:1;overflow:auto;display:flex;padding:0 40px 40px}
.ob-wrap{margin:auto;position:relative;z-index:1;animation:obUp .45s cubic-bezier(.2,.7,.2,1) both;max-width:100%}
.ob-card{background:#fff;border-radius:30px;padding:30px;margin-top:22px;box-shadow:0 30px 60px -44px rgba(20,40,20,.5)}
.ob-badge{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 13px 0 4px;border-radius:15px;background:#fff;box-shadow:0 6px 16px -12px rgba(20,40,20,.5);font-size:12.5px;font-weight:600;color:var(--ob-tx)}
.ob-badge b{font-weight:700;color:#121512}
.ob-badge .gd{width:22px;height:22px;border-radius:50%;background:var(--ob-soft);display:grid;place-items:center;color:var(--ob-g)}
.ob-ini{width:22px;height:22px;border-radius:50%;background:#111411;color:#fff;font-size:9.5px;font-weight:700;display:grid;place-items:center}
.ob h1{font-size:40px;font-weight:600;letter-spacing:-1.6px;line-height:1.15;margin:14px 0 0}.ob h1 em{font-style:normal;color:var(--ob-g)}
.ob-sub{font-size:15.5px;color:var(--ob-mu);margin-top:6px;line-height:1.55}
.ob-g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ob label{display:block}
.ob-lab{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:700;color:var(--ob-tx);margin-bottom:9px}
.ob-lab span{font-weight:600;color:var(--ob-mu);display:flex;gap:5px;align-items:center;font-size:12px}
.ob-lab .ok{color:var(--ob-g);font-weight:700}.ob-lab .bad{color:var(--ob-red)}
.ob-inp{height:52px;border-radius:15px;border:1.5px solid var(--ob-ln);background:#fff;display:flex;align-items:center;gap:10px;padding:0 14px;transition:border-color .2s,box-shadow .2s}
.ob-inp:focus-within{border-color:var(--ob-g);box-shadow:0 0 0 4px rgba(45,159,84,.12)}
.ob-inp.bad{border-color:#EBA9A4}
.ob-inp input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:14.5px;font-weight:600;color:#121512;height:100%}
.ob-inp input::placeholder{color:var(--ob-mu2);font-weight:500}
.ob-inp .eye{border:0;background:none;color:var(--ob-mu2);display:grid;place-items:center;padding:4px}
.ob-cc{display:flex;align-items:center;gap:6px;padding-right:12px;border-right:1px solid var(--ob-ln);font-size:14px;font-weight:700}
.ob-lf{height:52px;border-radius:15px;background:var(--ob-soft);display:flex;align-items:center;padding:0 14px;font-size:14px;font-weight:600;color:var(--ob-tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-err{font-size:12px;color:var(--ob-red);font-weight:600;margin-top:6px;display:block}
.ob-btn{height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:700;white-space:nowrap;border:0;width:100%;transition:transform .15s,opacity .2s}
.ob-btn:active:not(:disabled){transform:scale(.985)}
.ob-blk{background:#111411;color:#fff;box-shadow:0 14px 28px -16px rgba(0,0,0,.7)}
.ob-blk:disabled{background:#E3E9E1;color:#9AA399;box-shadow:none;cursor:not-allowed}.ob-blk:disabled .arr{display:none}
.ob-wht{background:#fff;border:1.5px solid var(--ob-ln);color:#121512}.ob-wht:hover{border-color:#C9D4C7}
.ob .arr{width:28px;height:28px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;color:#121512}
.ob-or{display:flex;align-items:center;gap:12px;color:var(--ob-mu2);font-size:12.5px;font-weight:600;margin:18px 0}.ob-or::before,.ob-or::after{content:"";flex:1;height:1px;background:var(--ob-ln)}
.ob-fine{font-size:12px;color:var(--ob-mu);text-align:center;margin-top:16px}
.ob-row{display:flex;align-items:center;gap:12px}
.ob-sm{font-size:12px;color:var(--ob-mu)}
.ob-tag{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:12px;font-size:11.5px;font-weight:700;white-space:nowrap}.ob-tag i{width:6px;height:6px;border-radius:50%;background:currentColor}
.ob .t-g{background:var(--ob-limeb);color:#3B7D1F}.ob .t-a{background:#FFF3DA;color:#B7791F}.ob .t-w{background:#fff;border:1px solid var(--ob-ln);color:var(--ob-tx)}
.ob-box{background:var(--ob-soft);border-radius:20px;padding:14px 16px}
.ob-check{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;font-weight:600;color:var(--ob-tx);border:0;background:none;padding:0}
.ob-check span{width:18px;height:18px;border-radius:5px;border:1.5px solid #C9D4C7;display:grid;place-items:center;color:#fff}.ob-check.on span{background:var(--ob-g);border-color:var(--ob-g)}
.ob-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.ob-opt{border-radius:18px;padding:16px;background:var(--ob-soft);border:1.5px solid transparent;text-align:left;color:#121512;transition:all .2s}
.ob-opt:hover{border-color:#CFE3C4}.ob-opt.on{background:#F3FBEE;border-color:var(--ob-g)}
.ob-opt b{display:block;font-size:14.5px;margin-top:14px}.ob-opt p{margin:4px 0 0;font-size:12px;color:var(--ob-mu);line-height:1.45}.ob-opt em{display:block;font-style:normal;font-size:11px;font-weight:700;color:var(--ob-mu2);margin-top:10px}
.ob-ico{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:#fff;color:var(--ob-tx);transition:all .2s}
.ob-opt.on .ob-ico{background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff}
.ob-drop{margin-top:14px;border:2px dashed #CFE3C4;border-radius:20px;background:#FBFEF8;padding:22px;display:flex;align-items:center;gap:16px;transition:all .2s}
.ob-drop.over{border-color:var(--ob-g);background:#F1FBEA}
.ob-drop .ti{width:50px;height:50px;border-radius:15px;background:var(--ob-gl);color:var(--ob-g);display:grid;place-items:center;flex:none}
.ob-drop b{font-size:15px;display:block}
.ob .ob-sbtn{height:42px;padding:0 18px;border-radius:21px;font-size:13px;font-weight:700;width:auto;flex:none}
.ob-link{border:0;background:none;padding:0;color:var(--ob-g);font-weight:700;font-size:inherit}
.ob-foot{display:flex;align-items:center;margin-top:22px;gap:14px}
.ob-foot .ob-btn{width:auto;height:50px;padding:0 24px}.ob-foot .ob-blk{padding:0 9px 0 24px}.ob-foot .ob-blk:disabled{padding:0 26px}
.ob-skip{border:0;background:none;font-size:14px;font-weight:700;color:var(--ob-mu)}
.ob-doc{border-radius:20px;padding:16px 10px;background:var(--ob-soft);border:1.5px solid transparent;text-align:center;color:#121512;transition:all .2s;min-width:0}
.ob-doc .avatar{margin:0 auto;display:block}
.ob-doc:hover:not(:disabled){border-color:#CFE3C4}.ob-doc.on{background:#F3FBEE;border-color:var(--ob-g)}.ob-doc:disabled{opacity:.45;cursor:not-allowed}
.ob-doc b{display:block;font-size:13.5px;margin-top:10px;white-space:nowrap}.ob-doc small{display:block;font-size:11.5px;font-weight:600;margin-top:3px}
.ob-slot{height:48px;border-radius:14px;font-size:14px;font-weight:700;background:#fff;border:1.5px solid var(--ob-ln);color:#121512;transition:all .15s}
.ob-slot:hover:not(:disabled){border-color:#9FCB86}.ob-slot.on{background:#111411;color:#fff;border-color:#111411}.ob-slot:disabled{background:var(--ob-soft);color:#B5BDB4;border-color:transparent;text-decoration:line-through;cursor:not-allowed}
.ob-hint{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:var(--ob-mu);font-weight:600}
.ob-hint span{width:18px;height:18px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;color:#121512}
.ob-chk{width:20px;height:20px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;flex:none;color:#121512}
.ob-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid #D5E8CA;border-top-color:var(--ob-g);flex:none;margin:1px;animation:obSpin .8s linear infinite}
.ob-todo{width:20px;height:20px;border-radius:50%;border:2px solid var(--ob-ln);flex:none}
.ob-bar{height:6px;border-radius:3px;background:#E3EBE1;overflow:hidden}.ob-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8BD45E,#1F8E45)}
.ob-rv{display:flex;align-items:center;gap:14px;padding:18px 0}.ob-rv+.ob-rv{border-top:1px solid var(--ob-ln)}
.ob-rv .ri{width:44px;height:44px;border-radius:14px;background:var(--ob-gl);color:var(--ob-g);display:grid;place-items:center;flex:none}
.ob-edit{display:flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:17px;background:var(--ob-soft);border:0;font-size:12.5px;font-weight:700;color:var(--ob-tx);flex:none}
.ob-edit:hover{background:#E8EEE6}
.ob-full{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:30px;overflow:hidden}
.ob-full>.df-logo{position:absolute;left:44px;top:36px}
.ob-prow{display:flex;align-items:center;gap:12px;border:1px solid var(--ob-ln);border-radius:14px;padding:8px 10px}
@keyframes obIn{from{opacity:0;transform:translateY(6px)}}
@keyframes obUp{from{opacity:0;transform:translateY(14px)}}
@keyframes obSpin{to{transform:rotate(360deg)}}
@keyframes obDot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.ob *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
/* mobile */
.ob.m{overflow:auto}
.ob.m .ob-side{display:none}
.ob.m .ob-main{left:0}
.ob.m .ob-tb{height:64px;padding:0 16px}.ob.m .ob-pill{display:none}
.ob.m .ob-stage{padding:0 16px 24px;display:block}
.ob.m .ob-wrap{width:100%!important;margin:0}
.ob.m h1{font-size:28px;letter-spacing:-1px}
.ob.m .ob-card{padding:20px;border-radius:24px}
.ob.m .ob-g2,.ob.m .ob-opts{grid-template-columns:1fr}
.ob.m .ob-docs{grid-template-columns:1fr 1fr!important}.ob.m .ob-slots{grid-template-columns:repeat(3,1fr)!important}
.ob.m .ob-drop{flex-wrap:wrap}
.ob.m .ob-foot{flex-wrap:wrap}
.ob.m .ob-mflow{margin-top:20px}
.ob.m .ob-full>.df-logo{left:16px;top:20px}
.ob.m .ob-orbit{transform:scale(.7);margin:-60px 0}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* icons (stroke) */
  const P = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-5.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.7z"/><path d="M9 9.5c.5 2 2 3.6 4 4.4l1.2-1.1 2 .9c-.2 1.3-1.3 2-2.6 1.8-3-.5-5.6-3.1-6-6.1-.2-1.3.6-2.4 1.8-2.6l.9 2z"/>',
    tooth: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7S6 21 7.5 21s1.6-3 2.5-5 1-2 2-2 1.1 0 2 2 1 5 2.5 5 2-4 2.5-6.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
    chevd: '<path d="m6 9 6 6 6-6"/>', upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>', send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  };
  const ic = (k, s = 16, color) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style=${color ? { color, flex: 'none' } : { flex: 'none' }} dangerouslySetInnerHTML=${{ __html: P[k] }}></svg>`;
  const G = (s = 20) => html`<svg width=${s} height=${s} viewBox="0 0 48 48" aria-hidden="true" style=${{ flex: 'none' }}><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const rich = (t) => String(t).split(/(\*\*[^*]+\*\*)/g).map((x, i) => (/^\*\*/.test(x) ? html`<b key=${i}>${x.slice(2, -2)}</b>` : x));
  const digits = (v) => (v || '').replace(/\D/g, '');
  const first = (n) => (n || '').trim().split(/\s+/)[0] || '';
  const nameOk = (n) => (n || '').trim().length > 1 && /[a-zA-Zഀ-ൿ]/.test(n);
  const phoneOk = (p) => { const d = digits(p); return d.length === 10 && /^[6-9]/.test(d); };
  const phoneFmt = (p) => { const d = digits(p).slice(-10); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p; };
  const spaced = (d) => (d.length > 5 ? d.slice(0, 5) + ' ' + d.slice(5) : d);
  const clamp = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));

  const INVITE = { by: 'Nisha Varghese', byRole: 'Clinic manager', ini: 'NV', place: 'MG Road, Kochi' };
  const STEPS = [['Join your clinic', 'Your login and number'], ['Import patients', 'Bring in who you already see'], ['First booking', 'A quick practice run']];
  const STEP_OF = { join: 0, phone: 0, import: 1, importing: 1, demo: 2, setup: 3, review: 3 };
  const METHODS = [
    { id: 'scan', icon: 'scan', t: 'Scan & upload', d: 'Photos or PDFs of a paper register', f: 'PDF · JPG · PNG', accept: '.pdf,image/*' },
    { id: 'app', icon: 'file', t: 'From another app', d: 'Upload an export, or our team moves it', f: 'CSV · XLSX', accept: '.csv,.xlsx,.xls', pop: true },
    { id: 'link', icon: 'link', t: 'Paste a link', d: 'Google Sheets or Drive link', f: 'Google Sheets' },
  ];
  const DOCS = [
    { id: 'amr', name: 'Dr Amritha KV', short: 'Dr Amritha', st: 'Free now', tone: 'g', from: 630 },
    { id: 'arun', name: 'Dr Arun Dev', short: 'Dr Arun Dev', st: 'Free from 11:00', tone: 'm', from: 660 },
    { id: 'rahul', name: 'Dr Rahul John', short: 'Dr Rahul', st: 'On leave today', tone: 'm', off: true },
    { id: 'priya', name: 'Dr Priya Mohan', short: 'Dr Priya', st: 'Running 15m late', tone: 'r', from: 660 },
  ];
  const SLOTS = [570, 600, 630, 660, 690, 720];
  const tlabel = (m) => { const h = Math.floor(m / 60); return `${h > 12 ? h - 12 : h}:${String(m % 60).padStart(2, '0')}`; };
  const tfull = (m) => `${tlabel(m)} ${m >= 720 ? 'PM' : 'AM'}`;
  const SAMPLE_ROWS = [['Anjali Menon', 'Root canal'], ['Fathima Rasheed', 'Cleaning'], ['Anil Kumar', 'Check-up']];

  /* Flow AI answers during setup (the full assistant is on the dashboard) */
  const answer = (q, scr) => {
    const t = q.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
    return has('see') && has('patient', 'it', 'number') ? 'No. Only your **clinic team** sees your number. Patients never do.'
      : has('whatsapp') ? 'Most patients and doctors are on WhatsApp, so alerts reach you faster than SMS. You can turn them off later.'
      : has('number', 'mobile', 'phone') ? 'Your number is for **WhatsApp alerts**: when a doctor is running late, a patient arrives or a booking changes.'
      : has('gmail', 'google') ? 'No problem. Fill in your **name, number and a password** instead. Google just saves typing.'
      : has('safe', 'secure', 'privacy') ? 'Your clinic’s data is **encrypted**, and only people your clinic invites can see it.'
      : has('skip') ? 'Yes, you can skip this and do it later from **Settings**.'
      : has('file', 'format', 'csv', 'excel') ? 'A **CSV or Excel** export works best. Photos or PDFs of a paper register work too, and so does a **Google Sheets** link.'
      : has('duplicate') ? 'I check **phone numbers**. Family members who share a number stay as separate patients, **linked together**.'
      : has('paper', 'register') ? 'Pick **Scan & upload** and add clear photos of each register page. I’ll read the names and numbers and flag anything unclear.'
      : has('how long') ? 'Usually under **a minute**, even for a few thousand patients.'
      : has('wrong') ? 'Anything I’m unsure about is marked **to check**, and you can fix it from Patients.'
      : has('later', 'more') && scr !== 'review' ? 'Yes. Import more any time from **Patients → Import records**.'
      : has('real', 'saved') ? 'No, this booking is **practice only**. Nothing is saved or sent to the patient.'
      : has('token') ? 'Each checked-in patient gets a **token** in order of arrival. The doctor calls them in by token.'
      : has('another', 'time', 'slot') ? 'Pick any open slot. Crossed-out ones aren’t available. I suggest the **earliest free** one.'
      : has('around', 'show') ? 'Sure. On the dashboard, start with **Live appointments**: who’s in the chair and who’s next.'
      : has('check in', 'check-in') ? 'When a patient arrives, press **Check in** on their appointment. They get a token and join the queue.'
      : has('change', 'detail', 'edit') ? 'Press **Edit** next to anything here, or change it later in **Account settings**.'
      : 'Good question. Once you’re in, ask me from the **Flow AI** card on the dashboard and I’ll help with that.';
  };

  /* a clock in seconds for the importing and setting-up animations */
  function useClock(run, dur) {
    const [t, setT] = useState(0);
    useEffect(() => {
      if (!run) { setT(0); return; }
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let raf; const t0 = performance.now(); const speed = reduce ? 3 : 1;
      const f = () => { const x = ((performance.now() - t0) / 1000) * speed; setT(Math.min(x, dur)); if (x < dur) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
    }, [run]);
    return t;
  }

  /* ---------- sidebar ---------- */
  function Stepper({ at }) {
    return html`<div className="ob-steps" aria-label="Setup steps">
      <div className="ob-line" style=${{ bottom: 26 }}><i style=${{ height: (Math.min(at, 2) / 2) * 100 + '%' }}></i></div>
      ${STEPS.map(([t, d], i) => html`<div key=${i} className=${cx('ob-st', i < at && 'dn', i === at && 'on')} aria-current=${i === at ? 'step' : undefined}>
        <span className="n">${i < at ? ic('check', 14) : i + 1}</span><div>${t}${i === at && html`<small>${d}</small>`}</div></div>`)}
    </div>`;
  }
  function FlowCard({ msgs, typing, chips, onAsk, askRef }) {
    const [q, setQ] = useState(''); const box = useRef();
    useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs, typing]);
    const send = (e) => { e.preventDefault(); if (q.trim()) { onAsk(q.trim()); setQ(''); } };
    return html`<section className="ob-flow" aria-label="Flow AI, optional help">
      <div className="ob-fh"><div className="ob-orb" style=${{ width: 42, height: 42 }}></div><div><b>Flow AI</b><small><i></i>Here to help, if you need it</small></div></div>
      <div className="ob-msgs" ref=${box} aria-live="polite">${msgs.map((m) => html`<div key=${m.id} className=${cx('ob-bub', m.me && 'me')}>${m.me ? m.text : rich(m.text)}</div>`)}
        ${typing && html`<div className="ob-bub ob-typing" aria-label="Flow AI is typing"><i></i><i></i><i></i></div>`}</div>
      ${chips.length > 0 && html`<div className="ob-chips">${chips.map((c) => html`<button type="button" key=${c} onClick=${() => onAsk(c)}>${c}</button>`)}</div>`}
      <form className="ob-ask" onSubmit=${send}><input ref=${askRef} value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flow anything…" aria-label="Ask Flow AI" autoComplete="off" />
        <button type="submit" disabled=${!q.trim()} aria-label="Send">${ic('send', 14)}</button></form>
    </section>`;
  }

  /* ---------- flow ---------- */
  function Onboarding({ mobile, onDone, preview }) {
    const { s, set } = useStore();
    const DB = !preview && window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const clinic = s.clinic.name || 'SmileCore Dental Clinic';
    const short = clinic.replace(/\s*Dental Clinic$/i, '');
    const [scr, setScr] = useState('join');
    const [v, setV] = useState({ name: DB ? s.user.name || '' : '', phone: DB ? digits(s.user.phone || '').slice(-10) : '', pw: '', pw2: '', wa: true, google: false });
    const [show, setShow] = useState(false); const [tried, setTried] = useState(false);
    const [imp, setImp] = useState({ method: 'app', file: null, n: 0, done: false, skipped: false, queued: false });
    const [link, setLink] = useState(''); const [linkErr, setLinkErr] = useState(''); const [over, setOver] = useState(false);
    const [demo, setDemo] = useState({ doc: 'amr', time: 630 }); const [booked, setBooked] = useState(false);
    const fileRef = useRef(); const fileObj = useRef(); const askRef = useRef(); const alive = useRef(true);
    useEffect(() => () => { alive.current = false; }, []);

    /* Flow AI: one intro per screen; questions and answers stack above it, so the card grows upward */
    const [msgs, setMsgs] = useState([]); const [typing, setTyping] = useState(false); const ids = useRef(0); const tq = useRef();
    const flowSay = (text, me) => {
      clearTimeout(tq.current);
      if (me) setMsgs((x) => [...x.slice(-3), { id: ++ids.current, me: true, text: me }]);
      setTyping(true);
      tq.current = setTimeout(() => { if (!alive.current) return; setTyping(false); setMsgs((x) => [...x.slice(-3), { id: ++ids.current, text }]); }, Math.min(900, 300 + text.length * 4));
    };
    const fn = first(v.name);
    const INTRO = {
      join: `Hi 👋 Welcome to **${short}**! ${INVITE.by.split(' ')[0]} already added your email and role. Just add your name, number and a password, or use Google to skip typing.`,
      phone: 'Got your name from Google ✓ Add your mobile and I’ll message you when a doctor is running late or a patient arrives.',
      import: `Nice work${fn ? ', ' + fn : ''}! Most clinics pick **From another app**. Drop the file and I’ll match the columns.`,
      importing: 'I’m matching each column and checking **duplicates by phone number**. Families who share a number stay linked.',
      demo: 'Last step! I picked **10:30 with Dr Amritha**. She’s free, and Anjali likes mornings.',
      review: `Everything’s ready${fn ? ', ' + fn : ''} 🎉 Your first patient is **Surya Reka** at 9:00 AM with Dr Arun Dev.`,
    };
    const CHIPS = {
      join: ['Why do you need my number?', 'I don’t use Gmail', 'Is my data safe?'],
      phone: ['Will patients see it?', 'Why WhatsApp?', 'Can I skip this?'],
      import: ['Which files work?', 'What about duplicates?', 'We use a paper register'],
      importing: ['How long does it take?', 'Add more later?', 'What if something’s wrong?'],
      demo: ['Is this booking real?', 'How do tokens work?', 'Pick another time'],
      review: ['Show me around', 'How do I check in?', 'Change my details'],
    };
    useEffect(() => {
      if (INTRO[scr]) { setMsgs([]); flowSay(INTRO[scr]); }
      if (DB && STEP_OF[scr] > 0 && STEP_OF[scr] < 3) DB.setStep(STEP_OF[scr] + 1).catch(() => {});
    }, [scr]);
    const ask = (q) => flowSay(answer(q, scr), q);
    const help = () => { if (askRef.current) askRef.current.focus(); };

    /* join */
    const pd = digits(v.phone);
    const errs = {
      name: !nameOk(v.name) && 'Enter your full name',
      phone: !phoneOk(v.phone) && (pd && !/^[6-9]/.test(pd) ? 'Indian mobile numbers start with 6, 7, 8 or 9' : 'Enter a 10-digit mobile number'),
      pw: v.pw.length < 8 && 'Use at least 8 characters',
      pw2: v.pw2 !== v.pw && 'Passwords don’t match',
    };
    const upd = (k) => (e) => { const val = k === 'phone' ? digits(e.target.value).slice(0, 10) : e.target.value; setV((x) => ({ ...x, [k]: val })); };
    const saveUser = () => {
      const name = v.name.trim();
      set((x) => ({ ...x, user: { ...x.user, name, phone: v.phone } }));
      if (DB) DB.saveProfile({ name, phone: v.phone, photo: null, step: 2 }).catch(() => {});
    };
    const create = (e) => {
      e.preventDefault(); setTried(true);
      if (errs.name || errs.phone || errs.pw || errs.pw2) { flowSay(errs.name ? 'Add your **full name** first.' : errs.phone ? `${errs.phone}.` : errs.pw ? 'Your password needs at least **8 characters**.' : 'The two passwords **don’t match** yet.'); return; }
      saveUser(); setV((x) => ({ ...x, google: false })); setTried(false); setScr('import');
    };
    const google = () => { setV((x) => ({ ...x, google: true, name: x.name || s.user.name || 'Iva Smith' })); setTried(false); setScr('phone'); };
    const savePhone = (e) => { e.preventDefault(); setTried(true); if (errs.phone) { flowSay(`${errs.phone}.`); return; } saveUser(); setTried(false); setScr('import'); };

    /* import */
    const method = METHODS.find((m) => m.id === imp.method);
    const pick = (id) => { setImp((x) => ({ ...x, method: id })); setLinkErr(''); };
    const startImport = (file, sample) => {
      const n = imp.method === 'scan' ? 61 : imp.method === 'link' ? 132 : 248;
      setImp((x) => ({ ...x, file, n, done: false, skipped: false, queued: false, sample }));
      setScr('importing');
      if (DB && !sample) {
        const job = imp.method === 'link' ? DB.importLink(file) : DB.importFile(imp.method, fileObj.current);
        job.then((r) => alive.current && setImp((x) => ({ ...x, n: r && r.n ? r.n : x.n, queued: !!(r && r.queued) }))).catch(() => {});
      }
    };
    const onFiles = (list) => { if (!list || !list.length) return; fileObj.current = list[0]; startImport(list.length > 1 ? `${list.length} files` : list[0].name); };
    const onLink = (e) => { e.preventDefault(); if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(link.trim())) { setLinkErr('Paste a link that starts with https://docs.google.com'); return; } setLinkErr(''); startImport(link.trim()); };
    const team = () => { if (DB) DB.requestTeam().catch(() => {}); setImp((x) => ({ ...x, file: 'Migration request', n: 0, done: true, queued: true, skipped: false })); setScr('demo'); };
    const tImp = useClock(scr === 'importing', 4.9);
    useEffect(() => { if (scr === 'importing' && tImp >= 4.6 && !imp.done) { setImp((x) => ({ ...x, done: true })); flowSay(`🎉 Found **${imp.n} patients**. 3 share a phone number, so I linked them as family. **1** needs a quick check later.`); } }, [tImp, scr]);

    /* first booking (practice) */
    const doc = DOCS.find((d) => d.id === demo.doc);
    const slotFree = (d, m) => !d.off && m >= d.from;
    const bestOf = (d) => SLOTS.find((m) => slotFree(d, m));
    const pickDoc = (d) => { const best = bestOf(d); setDemo({ doc: d.id, time: best }); flowSay(`**${d.short}** it is. The earliest free slot is **${tfull(best)}**, so I picked that.`); };
    const book = () => { setBooked(true); if (DB) DB.saveDemo({ patient: 'Anjali Menon', doctor: doc.name, minutes: demo.time }).catch(() => {}); setScr('setup'); };
    const tSet = useClock(scr === 'setup', 5.4);
    useEffect(() => { if (scr === 'setup' && tSet >= 5.3) setScr('review'); }, [tSet, scr]);

    const at = STEP_OF[scr];
    const flow = html`<${FlowCard} msgs=${msgs} typing=${typing} chips=${CHIPS[scr] || []} onAsk=${ask} askRef=${askRef} />`;
    const top = html`<div className="ob-tb">${mobile && html`<${D.Logo} size=${22} />`}${at < 3 && html`<div className="ob-prog" style=${mobile ? { marginLeft: 'auto' } : null}>${[0, 1, 2].map((i) => html`<i key=${i} className=${cx(i <= at && 'f')}></i>`)}</div><span className="t">Step ${at + 1} of 3</span>`}
      <button type="button" className="ob-pill" onClick=${help}>${ic('help', 16)}Need help?</button></div>`;
    const page = (w, body) => html`<div className="ob-main">${top}<div className="ob-stage"><div className="ob-wrap" key=${scr} style=${{ width: w }}>${body}${mobile && html`<div className="ob-mflow">${flow}</div>`}</div></div></div>`;
    const err = (k) => tried && errs[k];
    const foot = (onBack, cta, ok, onGo, onSkip) => html`<div className="ob-foot"><button type="button" className="ob-btn ob-wht" onClick=${onBack}>${ic('back', 15)}Back</button>
      ${onSkip && html`<button type="button" className="ob-skip" onClick=${onSkip}>Skip for now</button>`}<div style=${{ flex: 1 }}></div>
      <button type="button" className="ob-btn ob-blk" disabled=${!ok} onClick=${onGo}>${cta}<span className="arr">${ic('arrow', 14)}</span></button></div>`;
    const phoneInput = (auto) => html`<div className=${cx('ob-inp', err('phone') && 'bad')}><span className="ob-cc">+91 ${ic('chevd', 13)}</span><input value=${spaced(pd)} onInput=${upd('phone')} placeholder="98470 12345" inputMode="tel" autoComplete="tel-national" autoFocus=${auto} aria-label="Mobile number" /></div>${err('phone') && html`<span className="ob-err">${errs.phone}</span>`}`;

    let body;
    if (scr === 'join') body = page(640, html`
      <span className="ob-badge"><span className="ob-ini">${INVITE.ini}</span><b>${INVITE.by}</b> · ${INVITE.byRole} invited you</span>
      <h1>Join <em>${short}</em>${clinic.slice(short.length)}</h1><div className="ob-sub">${INVITE.place} · Set up your login to start at the front desk.</div>
      <form className="ob-card" onSubmit=${create} noValidate>
        <div className="ob-g2">
          <label><div className="ob-lab">Full name${nameOk(v.name) && html`<span className="ok">${ic('check', 12)}</span>`}</div><div className=${cx('ob-inp', err('name') && 'bad')}><input value=${v.name} onInput=${upd('name')} placeholder="e.g. Iva Smith" autoComplete="name" autoFocus=${!mobile} /></div>${err('name') && html`<span className="ob-err">${errs.name}</span>`}</label>
          <label><div className="ob-lab">Mobile number${phoneOk(v.phone) && html`<span className="ok">${ic('check', 12)}</span>`}</div>${phoneInput(false)}</label>
        </div>
        <div className="ob-g2" style=${{ marginTop: 16 }}>
          <label><div className="ob-lab">Create password${v.pw && html`<span className=${v.pw.length >= 8 ? 'ok' : ''}>${v.pw.length >= 8 ? ic('check', 12) : `${v.pw.length}/8`}</span>`}</div><div className=${cx('ob-inp', err('pw') && 'bad')}><input type=${show ? 'text' : 'password'} value=${v.pw} onInput=${upd('pw')} placeholder="At least 8 characters" autoComplete="new-password" /><button type="button" className="eye" aria-label=${show ? 'Hide password' : 'Show password'} onClick=${() => setShow(!show)}>${ic(show ? 'eyeoff' : 'eye', 17)}</button></div>${err('pw') && html`<span className="ob-err">${errs.pw}</span>`}</label>
          <label><div className="ob-lab">Confirm password${v.pw2 && (v.pw2 === v.pw ? html`<span className="ok">${ic('check', 12)}Matches</span>` : html`<span className="bad">Doesn’t match</span>`)}</div><div className=${cx('ob-inp', err('pw2') && 'bad')}><input type=${show ? 'text' : 'password'} value=${v.pw2} onInput=${upd('pw2')} placeholder="Type it again" autoComplete="new-password" /><button type="button" className="eye" aria-label=${show ? 'Hide password' : 'Show password'} onClick=${() => setShow(!show)}>${ic(show ? 'eyeoff' : 'eye', 17)}</button></div></label>
        </div>
        <div className="ob-g2" style=${{ marginTop: 16 }}>
          <div><div className="ob-lab">Email<span>${ic('lock', 12)}From invite</span></div><div className="ob-lf">${s.user.email}</div></div>
          <div><div className="ob-lab">Role<span>${ic('lock', 12)}From invite</span></div><div className="ob-lf">${s.user.role || 'Receptionist'}</div></div>
        </div>
        <button type="submit" className="ob-btn ob-blk" style=${{ marginTop: 24 }}>Create account<span className="arr">${ic('arrow', 14)}</span></button>
        <div className="ob-or">or</div>
        <button type="button" className="ob-btn ob-wht" onClick=${google}>${G(19)}Continue with Google</button>
      </form>
      <div className="ob-fine">Invite valid for 7 days · By continuing you agree to the Terms and Privacy Policy.</div>`);

    else if (scr === 'phone') body = page(540, html`
      <span className="ob-badge"><span className="gd">${G(12)}</span>Signed in with Google</span>
      <h1>How can the clinic <em>reach you?</em></h1><div className="ob-sub">Add your mobile number for shift updates and WhatsApp alerts.</div>
      <form className="ob-card" onSubmit=${savePhone} noValidate>
        <div className="ob-row ob-box"><${Avatar} name=${v.name} size=${50} /><div style=${{ flex: 1, minWidth: 0 }}><div style=${{ fontSize: 15.5, fontWeight: 700 }}>${v.name}</div><div className="ob-sm" style=${{ marginTop: 2 }}>${s.user.email} · ${s.user.role || 'Receptionist'}</div></div><span className="ob-tag t-w">${G(11)}From Google</span></div>
        <label><div className="ob-lab" style=${{ marginTop: 24 }}>Mobile number${phoneOk(v.phone) && html`<span className="ok">${ic('check', 12)}Looks good</span>`}</div>${phoneInput(!mobile)}</label>
        <button type="button" className=${cx('ob-check', v.wa && 'on')} aria-pressed=${v.wa} onClick=${() => setV((x) => ({ ...x, wa: !x.wa }))}><span>${v.wa && ic('check', 12)}</span>This number is on WhatsApp</button>
        <button type="submit" className="ob-btn ob-blk" style=${{ marginTop: 26 }}>Save and continue<span className="arr">${ic('arrow', 14)}</span></button>
      </form>
      <div className="ob-fine">Only your clinic team sees this number. Never patients. · <button type="button" className="ob-link" onClick=${() => setScr('join')}>Use a password instead</button></div>`);

    else if (scr === 'import') body = page(660, html`
      <h1 style=${{ marginTop: 0 }}>Bring in your <em>existing patients</em></h1><div className="ob-sub">So search finds them from day one. You can always add more later.</div>
      <div className="ob-card">
        <div className="ob-opts" role="radiogroup" aria-label="How to import">${METHODS.map((m) => html`<button type="button" role="radio" aria-checked=${imp.method === m.id} key=${m.id} className=${cx('ob-opt', imp.method === m.id && 'on')} onClick=${() => pick(m.id)}>
          <div className="ob-row" style=${{ justifyContent: 'space-between' }}><span className="ob-ico">${ic(m.icon, 17)}</span>${m.pop && html`<span className="ob-tag t-g">Popular</span>`}</div><b>${m.t}</b><p>${m.d}</p><em>${m.f}</em></button>`)}</div>
        ${imp.method === 'link' ? html`<form onSubmit=${onLink}><div className="ob-drop"><span className="ti">${ic('link', 22)}</span><div style=${{ flex: 1, minWidth: 0 }}><b>Paste your Google Sheets link</b><div className=${cx('ob-inp', linkErr && 'bad')} style=${{ marginTop: 10, height: 46 }}><input value=${link} onInput=${(e) => setLink(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" aria-label="Google Sheets link" /></div>${linkErr && html`<span className="ob-err">${linkErr}</span>`}</div><button type="submit" className="ob-btn ob-wht ob-sbtn">Check link</button></div></form>`
          : html`<div className=${cx('ob-drop', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
            <span className="ti">${ic('upload', 22)}</span><div style=${{ flex: 1 }}><b>${imp.method === 'scan' ? 'Drop photos or PDFs of your register' : 'Drop your export file here'}</b><div className="ob-sm" style=${{ marginTop: 2 }}>${imp.method === 'scan' ? 'One photo per page is fine' : 'From Practo, Dentrix, Excel or any clinic app'}</div></div>
            <input ref=${fileRef} type="file" hidden accept=${method.accept} multiple=${imp.method === 'scan'} onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} />
            <button type="button" className="ob-btn ob-wht ob-sbtn" onClick=${() => fileRef.current.click()}>Choose ${imp.method === 'scan' ? 'files' : 'file'}</button></div>`}
        <div className="ob-row" style=${{ gap: 6, marginTop: 12, fontSize: 12.5, fontWeight: 600, color: 'var(--ob-mu)', flexWrap: 'wrap' }}>${ic('spark', 13, '#2D9F54')}No file handy? <button type="button" className="ob-link" onClick=${() => startImport('sample-patients.csv', true)}>Try a sample</button><span>·</span><button type="button" className="ob-link" onClick=${team}>Let our team move it for free</button></div>
      </div>
      ${foot(() => setScr(v.google ? 'phone' : 'join'), 'Continue', imp.done, () => setScr('demo'), () => { setImp((x) => ({ ...x, skipped: true, done: false })); setScr('demo'); })}`);

    else if (scr === 'importing') {
      const t = tImp; const pct = clamp(0, 4.4, t); const n = Math.round(clamp(0.3, 4.4, t) * imp.n);
      const stages = [['Reading the file', 0, 1.1], ['Matching columns', 1.1, 2.2], ['Checking duplicates', 2.2, 3.4], ['Linking families', 3.4, 4.4]];
      const R = 60, C = 2 * Math.PI * R;
      body = page(620, html`
        <h1 style=${{ marginTop: 0 }}>${imp.done ? html`Your patients are <em>in</em>` : html`Bringing in your <em>patients</em>`}</h1><div className="ob-sub">${imp.done ? 'Have a quick look, then try your first booking.' : 'Hang on a few seconds while Flow AI reads your file.'}</div>
        <div className="ob-card">
          <div className="ob-row ob-box" style=${{ padding: '12px 14px', borderRadius: 18 }}><span style=${{ width: 38, height: 44, borderRadius: 9, background: '#fff', border: '1px solid var(--ob-ln)', position: 'relative', overflow: 'hidden', flex: 'none' }}>${[10, 16, 22, 28, 34].map((y) => html`<i key=${y} style=${{ position: 'absolute', left: 7, right: 9, top: y, height: 2, borderRadius: 1, background: '#D5DED3' }}></i>`)}${!imp.done && html`<i style=${{ position: 'absolute', left: 0, right: 0, top: 4 + ((t * 36) % 36), height: 2, background: 'var(--ob-g)', boxShadow: '0 0 8px 2px rgba(45,159,84,.45)' }}></i>`}</span>
            <div style=${{ flex: 1, minWidth: 0 }}><b style=${{ fontSize: 14, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>${imp.file}</b><div className="ob-sm">${imp.sample ? 'Sample file' : method.t}</div></div><span className="ob-tag t-g">${ic('upload', 11)}Uploaded</span></div>
          <div className="ob-row" style=${{ gap: 32, marginTop: 24, flexWrap: mobile ? 'wrap' : 'nowrap' }}>
            <div style=${{ position: 'relative', width: 144, height: 144, flex: 'none' }}><svg width="144" height="144" style=${{ transform: 'rotate(-90deg)' }}><defs><linearGradient id="obrg"><stop offset="0" stopColor="#8BD45E" /><stop offset="1" stopColor="#1F8E45" /></linearGradient></defs><circle cx="72" cy="72" r=${R} fill="none" stroke="#E6EEE4" strokeWidth="10" /><circle cx="72" cy="72" r=${R} fill="none" stroke="url(#obrg)" strokeWidth="10" strokeLinecap="round" strokeDasharray=${C} strokeDashoffset=${C * (1 - pct)} /></svg>
              <div style=${{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', alignContent: 'center', textAlign: 'center' }}><div style=${{ fontSize: 34, fontWeight: 300, letterSpacing: -1.2, lineHeight: 1 }}>${n}</div><div className="ob-sm" style=${{ fontWeight: 600, marginTop: 4 }}>patients found</div></div></div>
            <div style=${{ display: 'flex', flexDirection: 'column', gap: 13, flex: 1 }}>${stages.map(([lbl, a, b]) => { const d = t >= b, on = t >= a && !d; return html`<div key=${lbl} className="ob-row" style=${{ gap: 10, fontSize: 14, fontWeight: 600, color: d ? 'var(--ob-tx)' : on ? '#121512' : 'var(--ob-mu2)' }}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${lbl}${on && html`<span className="ob-sm" style=${{ marginLeft: 'auto' }}>working…</span>`}</div>`; })}</div>
          </div>
          <div style=${{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 7 }}>${SAMPLE_ROWS.map(([nm, tr], i) => { const o = clamp(0.7 + i * 0.8, 1.1 + i * 0.8, t); return html`<div key=${nm} className="ob-prow" style=${{ opacity: o, transform: `translateY(${(1 - o) * 8}px)` }}><${Avatar} name=${nm} size=${30} /><b style=${{ fontSize: 13, flex: 1 }}>${nm}</b><span className="ob-tag t-g">${tr}</span></div>`; })}</div>
          ${imp.done && html`<div className="ob-row" style=${{ gap: 6, marginTop: 16, flexWrap: 'wrap', animation: 'obIn .4s both' }}><span className="ob-tag t-g"><i></i>${imp.n} patients ready</span><span className="ob-tag t-g"><i></i>3 families linked</span><span className="ob-tag t-a"><i></i>1 to check later</span></div>`}
        </div>
        ${foot(() => setScr('import'), 'Continue', imp.done, () => setScr('demo'))}`);
    }

    else if (scr === 'demo') body = page(700, html`
      <span className="ob-badge"><span className="gd">${ic('spark', 12)}</span>Practice run · nothing gets saved</span>
      <h1>Book your <em>first appointment</em></h1><div className="ob-sub">Try the booking flow with a sample patient before real ones walk in.</div>
      <div className="ob-card">
        <div className="ob-row ob-box"><${Avatar} name="Anjali Menon" size=${46} /><div style=${{ flex: 1 }}><div style=${{ fontSize: 15.5, fontWeight: 700 }}>Anjali Menon</div><div className="ob-sm" style=${{ marginTop: 2 }}>34 yrs · Toothache, lower left</div></div><span className="ob-tag t-a">Sample patient</span></div>
        <div className="ob-lab" style=${{ marginTop: 24 }}>Doctor</div>
        <div className="ob-docs" style=${{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }} role="radiogroup" aria-label="Doctor">${DOCS.map((d) => html`<button type="button" role="radio" aria-checked=${demo.doc === d.id} key=${d.id} disabled=${d.off} className=${cx('ob-doc', demo.doc === d.id && 'on')} onClick=${() => pickDoc(d)}>
          <${Avatar} name=${d.name} size=${48} /><b>${d.short}</b><small style=${{ color: d.tone === 'g' ? 'var(--ob-g)' : d.tone === 'r' ? 'var(--ob-red)' : 'var(--ob-mu)' }}>${d.st}</small></button>`)}</div>
        <div className="ob-lab" style=${{ marginTop: 24 }}>Time<span>Today</span></div>
        <div className="ob-slots" style=${{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10 }}>${SLOTS.map((m) => html`<button type="button" key=${m} className=${cx('ob-slot', demo.time === m && 'on')} disabled=${!slotFree(doc, m)} aria-pressed=${demo.time === m} onClick=${() => setDemo((x) => ({ ...x, time: m }))}>${tlabel(m)}</button>`)}</div>
        <div className="ob-hint"><span>${ic('spark', 10)}</span>Flow AI suggests ${tfull(bestOf(doc))}, ${doc.short} is free</div>
      </div>
      ${foot(() => setScr(imp.done && !imp.queued ? 'importing' : 'import'), 'Book appointment', !!demo.time, book)}`);

    else if (scr === 'setup') {
      const t = tSet; const pct = Math.round(clamp(0, 4.6, t) * 100); const rot = t * 18; const pulse = 1 + 0.06 * Math.sin(t * 3);
      const pts = imp.done && !imp.queued ? `${imp.n} patients` : 'Patients';
      const chips = [[0, html`<${Avatar} name=${v.name || s.user.name} size=${28} />`, v.name.trim() || 'You', true], [60, ic('users', 14, '#2D9F54'), pts], [120, html`<${Avatar} name="Dr Amritha KV" size=${28} />`, 'Dr Amritha', true], [180, ic('cal', 14, '#2D9F54'), 'Calendar'], [240, ic('wa', 14, '#2D9F54'), 'WhatsApp'], [300, ic('tooth', 14, '#2D9F54'), short]];
      const items = [['Your profile', 0, 1.2], [pts, 1.2, 2.4], ['Doctors’ calendars', 2.4, 3.6], ['WhatsApp reminders', 3.6, 4.6]];
      body = html`<div className="ob-full" role="status" aria-label="Setting up your front desk"><${D.Logo} size=${mobile ? 22 : 28} />
        <div className="ob-orbit" style=${{ position: 'relative', width: 440, height: 440, display: 'grid', placeItems: 'center', flex: 'none' }}>
          ${[0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return html`<div key=${i} style=${{ position: 'absolute', width: 150 + ph * 290, height: 150 + ph * 290, borderRadius: '50%', border: `1.5px solid rgba(45,159,84,${0.35 * (1 - ph)})` }}></div>`; })}
          <div style=${{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', border: '1.5px dashed #C5E0B6', transform: `rotate(${rot}deg)` }}></div>
          <div style=${{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,231,109,.5),rgba(168,231,109,0) 70%)', transform: `scale(${pulse * 1.3})` }}></div>
          <div className="ob-orb" style=${{ width: 124, height: 124, transform: `scale(${pulse}) translateY(${Math.sin(t * 2) * 4}px)` }}></div>
          ${chips.map(([a, icon, label, img], i) => { const ang = ((a + rot) * Math.PI) / 180, x = Math.cos(ang) * 170, y = Math.sin(ang) * 170, o = clamp(i * 0.35, i * 0.35 + 0.4, t);
            return html`<div key=${i} style=${{ position: 'absolute', left: '50%', top: '50%', transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${0.8 + 0.2 * o})`, opacity: o, background: '#fff', borderRadius: 18, height: 36, padding: `0 12px 0 ${img ? 4 : 10}px`, display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 12px 24px -16px rgba(20,60,20,.6)' }}>${icon}${label}</div>`; })}
        </div>
        <div style=${{ fontSize: mobile ? 24 : 30, fontWeight: 600, letterSpacing: -1, marginTop: 26, textAlign: 'center' }}>Setting up your front desk…</div>
        <div className="ob-sub" style=${{ marginTop: 6, textAlign: 'center' }}>Putting together everything you just added.</div>
        <div className="ob-bar" style=${{ width: mobile ? 260 : 380, marginTop: 22 }}><i style=${{ width: pct + '%' }}></i></div>
        <div className="ob-row" style=${{ gap: mobile ? 10 : 20, marginTop: 16, fontSize: 13, fontWeight: 600, flexWrap: 'wrap', justifyContent: 'center', padding: '0 16px' }}>${items.map(([lbl, a, b]) => { const d = t >= b, on = t >= a && !d; return html`<span key=${lbl} className="ob-row" style=${{ gap: 7, color: d || on ? 'var(--ob-tx)' : 'var(--ob-mu2)' }}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${lbl}</span>`; })}</div>
      </div>`;
    }

    else if (scr === 'review') {
      const rows = [
        ['user', 'Your profile', `${v.name.trim()} · ${phoneFmt(v.phone)}`, v.google ? html`<span className="ob-tag t-w">${G(11)}Google sign-in</span>` : html`<span className="ob-tag t-w">${ic('lock', 11)}Password set</span>`, () => setScr(v.google ? 'phone' : 'join')],
        ['users', 'Patients', imp.queued ? 'Our migration team will move your records' : imp.done ? `${imp.n} imported from ${imp.file}` : 'Skipped for now', imp.done && !imp.queued ? html`<span className="ob-tag t-g"><i></i>3 families linked</span><span className="ob-tag t-a"><i></i>1 to check</span>` : html`<span className="ob-tag t-w">${imp.queued ? 'Within 1 working day' : 'Import any time from Patients'}</span>`, () => setScr('import')],
        ['cal', 'Practice booking', booked ? `Anjali Menon · ${doc.short} · ${tfull(demo.time)}` : 'Not done', html`<span className="ob-tag t-w">Practice only, not saved</span>`, () => setScr('demo')],
      ];
      body = page(620, html`
        <div className="ob-row" style=${{ gap: 18 }}><div style=${{ position: 'relative' }}><${Avatar} name=${v.name || s.user.name} size=${64} /><span style=${{ position: 'absolute', right: -4, bottom: -2, width: 24, height: 24, borderRadius: '50%', background: 'var(--ob-lime)', border: '3px solid #fff', display: 'grid', placeItems: 'center' }}>${ic('check', 11)}</span></div>
          <div><h1 style=${{ marginTop: 0 }}>You’re all set${fn ? html`, <em>${fn}</em>` : ''}</h1><div className="ob-sub" style=${{ marginTop: 2 }}>Here’s what you set up. Change anything now or later.</div></div></div>
        <div className="ob-card" style=${{ padding: '12px 30px' }}>${rows.map(([k, t, d, tg, go]) => html`<div key=${t} className="ob-rv"><span className="ri">${ic(k, 19)}</span><div style=${{ flex: 1, minWidth: 0 }}><div style=${{ fontSize: 15, fontWeight: 700 }}>${t}</div><div className="ob-sm" style=${{ fontSize: 12.5, marginTop: 2 }}>${d}</div><div className="ob-row" style=${{ gap: 6, marginTop: 8, flexWrap: 'wrap' }}>${tg}</div></div><button type="button" className="ob-edit" onClick=${go} aria-label=${'Edit ' + t}>${ic('edit', 13)}Edit</button></div>`)}</div>
        <div className="ob-row" style=${{ marginTop: 22, gap: 12, flexWrap: mobile ? 'wrap' : 'nowrap' }}><button type="button" className="ob-btn ob-blk" style=${{ flex: 1, padding: '0 9px 0 24px', justifyContent: 'space-between' }} onClick=${() => onDone(fn)}>Open my dashboard<span className="arr">${ic('arrow', 14)}</span></button>
          <button type="button" className="ob-btn ob-wht" style=${{ width: mobile ? '100%' : 'auto', padding: '0 24px' }} onClick=${() => setScr('demo')}>Go back and edit</button></div>`);
    }

    return html`<div className=${cx('ob', mobile && 'm')}>
      <div className="ob-glow" style=${{ width: 700, height: 700, right: -220, top: -300, background: 'radial-gradient(circle,#DDF5C8,rgba(221,245,200,0) 70%)' }}></div>
      <div className="ob-glow" style=${{ width: 620, height: 620, left: 120, bottom: -320, background: 'radial-gradient(circle,#E3F6D3,rgba(227,246,211,0) 70%)' }}></div>
      ${scr !== 'setup' && !mobile && html`<aside className="ob-side"><${D.Logo} size=${28} /><${Stepper} at=${at} />${flow}<div className="ob-sfoot">${ic('lock', 13)}Your clinic’s data is encrypted and stored securely.</div></aside>`}
      ${body}
    </div>`;
  }

  window.DFO = { Onboarding };
})();
