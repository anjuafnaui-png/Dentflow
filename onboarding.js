/* DentFlow onboarding (green): a receptionist joins from the clinic's email invite.
   Join → (Google: phone) → Import patients → Importing → First booking → Setting up → Review → dashboard.
   Left sidebar: logo, a 3-step stepper with a progress line, and Flow AI pinned at the bottom (it grows upward
   and can be expanded into a big panel). Each screen fits the window: no page scroll on desktop. */
(function () {
  const D = window.DF;
  const { html, useState, useEffect, useRef, Avatar, cx, useStore } = D;
  const useLayoutEffect = D.React.useLayoutEffect;

  const css = `
.al{display:flex;flex-direction:column;align-items:center;padding:6px 0}
.al-stage{position:relative;width:440px;height:330px;display:grid;place-items:center}
.al-aura{position:absolute;width:250px;height:250px;border-radius:50%;background:conic-gradient(from 0deg,#C6F07A,#7ED957,#2D9F54,#B8EC6E,#E4FA8A,#C6F07A);filter:blur(38px);opacity:.55;animation:alspin 6s linear infinite,albreath 2.4s ease-in-out infinite}
@keyframes alspin{to{transform:rotate(360deg)}}@keyframes albreath{50%{opacity:.8;transform:scale(1.08) rotate(180deg)}}
.al-scan{position:absolute;width:300px;height:300px;fill:none}
.al-scan circle{stroke:#D3E7C6;stroke-width:1.2;stroke-dasharray:3 6}
.al-scan .al-arc{stroke:#2D9F54;stroke-width:2.5;stroke-dasharray:90 714;stroke-linecap:round;stroke-opacity:.8;transform-origin:150px 150px;animation:alspin 1.8s cubic-bezier(.5,.1,.5,.9) infinite}
.al-orb{position:relative;width:150px;height:150px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 32% 28%,#FFF 0%,#EFFFD2 9%,#B8EC6E 30%,#5FC14B 58%,#23974A 82%,#14713A 100%);background-size:150% 150%;box-shadow:0 30px 60px -20px rgba(35,151,74,.65),inset -8px -12px 26px rgba(10,80,30,.35),inset 6px 8px 18px rgba(255,255,255,.5);animation:orbshift 4s ease-in-out infinite,alfloat 2.4s ease-in-out infinite}
@keyframes alfloat{50%{transform:translateY(-6px)}}
.al-shine{position:absolute;left:20%;top:12%;width:36%;height:20%;border-radius:50%;background:rgba(255,255,255,.7);filter:blur(3px);transform:rotate(-20deg)}
.al-tooth{position:relative;width:64px;height:64px;filter:drop-shadow(0 4px 10px rgba(10,70,30,.35))}
.al-line{fill:none;stroke:#fff;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:aldraw 2.4s ease-in-out infinite}
.al-fill{fill:#fff;opacity:0;animation:alfillin 2.4s ease-in-out infinite}
@keyframes aldraw{0%{stroke-dashoffset:100}45%,100%{stroke-dashoffset:0}}
@keyframes alfillin{0%,40%{opacity:0}60%,88%{opacity:.95}100%{opacity:0}}
.al-spark{position:absolute;color:#fff;font-size:14px;opacity:0;text-shadow:0 0 8px rgba(255,255,255,.9);animation:altwinkle 2.4s ease-in-out infinite}
.al-spark.s1{left:34px;top:40px;animation-delay:.2s}.al-spark.s2{right:30px;top:58px;font-size:18px;animation-delay:.45s}.al-spark.s3{right:44px;bottom:36px;font-size:11px;animation-delay:.7s}
@keyframes altwinkle{0%,50%{opacity:0;transform:scale(.3) rotate(0)}65%{opacity:1;transform:scale(1.1) rotate(45deg)}85%,100%{opacity:0;transform:scale(.4) rotate(90deg)}}
.al-fact{position:absolute;display:flex;align-items:center;gap:8px;height:38px;padding:0 14px 0 6px;border-radius:19px;background:rgba(255,255,255,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 14px 30px -18px rgba(20,60,20,.55),inset 0 0 0 1px rgba(255,255,255,.9);font-size:12.5px;font-weight:700;white-space:nowrap;opacity:0;animation:alfact .6s cubic-bezier(.2,.9,.3,1.2) forwards,alfloat 3s ease-in-out infinite}
.ob-have{margin-top:14px;font-size:13.5px;color:inherit}.ob-have .ob-link{font-weight:700}
.al-fact span{width:26px;height:26px;border-radius:50%;background:#E6F6DC;color:#2D9F54;display:grid;place-items:center}
.al-fact.f0{left:-34px;top:40px;animation-delay:.25s,.85s}.al-fact.f1{right:-58px;top:132px;animation-delay:.7s,1.3s}.al-fact.f2{left:-20px;bottom:30px;animation-delay:1.15s,1.75s}
@keyframes alfact{from{opacity:0;transform:translateY(10px) scale(.85)}to{opacity:1;transform:none}}
.al-dot{position:absolute;width:6px;height:6px;border-radius:50%;background:#8BD45E;opacity:.0;animation:aldot 2.4s ease-in infinite}
.al-dot.d0{left:70px;top:40px}.al-dot.d1{right:80px;top:30px;animation-delay:.4s}.al-dot.d2{right:40px;bottom:80px;animation-delay:.8s}.al-dot.d3{left:60px;bottom:30px;animation-delay:1.2s}.al-dot.d4{left:20px;top:170px;animation-delay:1.6s}.al-dot.d5{right:110px;bottom:20px;animation-delay:2s}
@keyframes aldot{0%{opacity:0;transform:none}20%{opacity:.9}100%{opacity:0;transform:translate(var(--x,0),var(--y,0)) scale(.3)}}
.al-dot.d0{--x:80px;--y:110px}.al-dot.d1{--x:-70px;--y:120px}.al-dot.d2{--x:-90px;--y:-40px}.al-dot.d3{--x:90px;--y:-100px}.al-dot.d4{--x:130px;--y:-10px}.al-dot.d5{--x:-20px;--y:-130px}
.al-t{font-size:25px;font-weight:600;letter-spacing:-.6px;margin-top:8px;text-align:center;background:linear-gradient(90deg,#121512 0%,#121512 40%,#2D9F54 50%,#121512 60%,#121512 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:alshim 2.4s linear infinite}
@keyframes alshim{from{background-position:100% 0}to{background-position:-100% 0}}
.al-sub{font-size:14px;color:var(--ob-mu);margin-top:6px;text-align:center;animation:fadeup .35s ease}
@keyframes fadeup{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.al *{animation:none!important}.al-fact{opacity:1}.al-fill{opacity:.95}.al-line{stroke-dashoffset:0}}

.ob{position:fixed;inset:0;background:#EDF2EC;font-family:Manrope,system-ui,sans-serif;color:#121512;overflow:hidden;
  --ob-soft:#F4F7F3;--ob-ln:#E3EAE2;--ob-tx:#2A302A;--ob-mu:#7A837A;--ob-mu2:#A3ACA3;--ob-g:#2D9F54;--ob-g2:#1F8E45;--ob-gl:#E6F6DC;--ob-lime:#C6F07A;--ob-limeb:#EAF8D6;--ob-red:#D64545}
.ob *{box-sizing:border-box}
.ob button{font-family:inherit;cursor:pointer}
.ob ::-webkit-scrollbar{width:6px;height:6px}.ob ::-webkit-scrollbar-thumb{background:#CFDCCB;border-radius:3px}.ob ::-webkit-scrollbar-track{background:transparent}
.ob *{scrollbar-width:thin;scrollbar-color:#CFDCCB transparent}
/* inputs: one clean field, never a field inside a field */
.ob .ob-inp input,.ob .ob-ask input,.ob .ob-big-ask input,.ob textarea{border:0!important;box-shadow:none!important;outline:0!important;background:transparent!important;padding:0!important;border-radius:0!important;width:auto}
.ob-glow{position:absolute;border-radius:50%;pointer-events:none}
.ob-side{position:absolute;left:16px;top:16px;bottom:16px;width:340px;background:#fff;border-radius:30px;padding:30px 22px 20px;display:flex;flex-direction:column;box-shadow:0 20px 50px -40px rgba(20,40,20,.4);z-index:3}
.ob-side .df-logo{padding-left:8px}
.ob-steps{position:relative;display:flex;flex-direction:column;gap:6px;margin-top:36px;margin-bottom:28px;flex:none}
.ob-line{position:absolute;left:26px;top:26px;width:2px;background:#E3EAE2;border-radius:1px}
.ob-line i{position:absolute;left:0;top:0;width:100%;background:linear-gradient(180deg,#8BD45E,#2D9F54);border-radius:1px;transition:height .7s cubic-bezier(.4,0,.2,1)}
.ob-st{position:relative;display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 12px;border-radius:18px;font-size:15px;font-weight:600;color:var(--ob-mu);transition:background .35s,color .35s,box-shadow .35s}
.ob-st .n{position:relative;z-index:1;width:28px;height:28px;border-radius:50%;border:1.5px solid #D3DBD2;display:grid;place-items:center;font-size:13px;font-weight:700;flex:none;background:#fff;transition:all .35s}
.ob-st small{display:block;font-size:12px;font-weight:500;color:inherit;opacity:.85;margin-top:1px}
.ob-st.on{background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff;box-shadow:0 12px 24px -14px rgba(31,142,69,.9)}.ob-st.on .n{border:0;color:var(--ob-g2)}
.ob-st.dn{color:#121512}.ob-st.dn .n{border:0;background:var(--ob-lime);color:#121512}
.ob-flow{margin-top:auto;border-radius:24px;padding:16px;background:linear-gradient(180deg,#FBFFF7,#EEF9DF);border:1px solid #E1F0D2;display:flex;flex-direction:column;min-height:150px;flex:0 1 auto}
.ob-fh{display:flex;align-items:center;gap:12px;flex:none}
.ob-fh b{font-size:15px;font-weight:700;display:block}.ob-fh small{font-size:12px;color:var(--ob-mu);display:flex;align-items:center;gap:6px;margin-top:2px}
.ob-fh small i{width:7px;height:7px;border-radius:50%;background:#4CC46E}
.ob-fx{margin-left:auto;width:34px;height:34px;border-radius:50%;border:1px solid #DCEBD0;background:#fff;display:grid;place-items:center;color:var(--ob-tx);flex:none;transition:all .2s}
.ob-fx:hover{background:var(--ob-g);border-color:var(--ob-g);color:#fff;transform:scale(1.06)}
.ob-orb{border-radius:50%;flex:none;position:relative;background:radial-gradient(circle at 32% 28%,#FFF 0%,#EFFFD2 9%,#B8EC6E 26%,#66C64C 52%,#23974A 78%,#14713A 100%);box-shadow:0 10px 22px -6px rgba(35,151,74,.55),inset -3px -5px 10px rgba(10,80,30,.35)}
.ob-orb::after{content:"";position:absolute;left:22%;top:14%;width:34%;height:22%;border-radius:50%;background:rgba(255,255,255,.75);filter:blur(2px);transform:rotate(-20deg)}
.ob-msgs{display:flex;flex-direction:column;gap:8px;margin:10px -6px 0 0;padding:4px 6px 0 0;overflow-y:auto;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18px);mask-image:linear-gradient(180deg,transparent 0,#000 18px);min-height:0;flex:1 1 auto;overscroll-behavior:contain}
.ob-bub{background:#fff;border-radius:16px 16px 16px 6px;padding:11px 13px;font-size:13px;line-height:1.55;color:var(--ob-tx);box-shadow:0 6px 16px -14px rgba(20,60,20,.5);align-self:flex-start;animation:obIn .35s ease both;flex:none;max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere}
.ob-bub b{color:#121512}
.ob-bub.me{align-self:flex-end;background:#111411;color:#fff;border-radius:16px 16px 6px 16px}
.ob-typing{display:flex;gap:4px;padding:13px 14px}.ob-typing i{width:6px;height:6px;border-radius:50%;background:#9FCB86;animation:obDot 1s infinite}.ob-typing i:nth-child(2){animation-delay:.15s}.ob-typing i:nth-child(3){animation-delay:.3s}
.ob-chips{display:flex;flex-wrap:wrap;gap:6px;flex:none;padding-top:2px}
.ob-chips button{background:#fff;border:1px solid #DCEBD0;border-radius:15px;padding:7px 11px;font-size:12px;font-weight:600;color:var(--ob-tx);transition:all .18s}
.ob-chips button:hover{border-color:var(--ob-g);background:var(--ob-limeb);transform:translateY(-1px)}
.ob-ask{margin-top:12px;height:46px;border-radius:23px;background:#fff;border:1px solid #DCEBD0;display:flex;align-items:center;padding:0 4px 0 14px;flex:none;transition:all .2s}
.ob-ask:focus-within{border-color:var(--ob-g);box-shadow:0 0 0 4px rgba(45,159,84,.12)}
.ob-ask input{flex:1;min-width:0;font:inherit;font-size:13px;font-weight:500;color:#121512}
.ob-send{width:38px;height:38px;border-radius:50%;border:0;background:linear-gradient(135deg,#34AE5C,#1F8E45);display:grid;place-items:center;color:#fff;flex:none;transition:transform .2s,opacity .2s}
.ob-send:hover:not(:disabled){transform:scale(1.08) rotate(-8deg)}.ob-send:disabled{opacity:.45;cursor:default}
.ob-sfoot{margin-top:14px;display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ob-mu);padding-left:6px;flex:none}
.ob-main{position:absolute;left:356px;right:0;top:0;bottom:0;display:flex;flex-direction:column}
.ob-tb{height:84px;flex:none;display:flex;align-items:center;gap:14px;padding:0 40px 0 44px}
.ob-prog{display:flex;gap:6px}.ob-prog i{width:44px;height:6px;border-radius:3px;background:#D9E2D8;overflow:hidden;position:relative}
.ob-prog i::after{content:"";position:absolute;inset:0;background:var(--ob-g);transform:scaleX(0);transform-origin:left;transition:transform .6s}.ob-prog i.f::after{transform:scaleX(1)}
.ob-tb .t{font-size:13px;font-weight:700;color:var(--ob-tx)}
.ob-pill{height:42px;border-radius:21px;background:#fff;border:0;display:flex;align-items:center;gap:8px;padding:0 18px;font-size:13.5px;font-weight:600;box-shadow:0 6px 18px -14px rgba(20,40,20,.5);margin-left:auto;color:#121512;transition:all .2s}
.ob-pill:hover{background:var(--ob-limeb);transform:translateY(-1px)}
.ob-stage{flex:1;min-height:0;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0 40px 28px}
.ob-fit{position:relative;flex:none}
.ob-wrap{position:relative;z-index:1;transform-origin:top left}
.ob-anim{animation:obUp .45s cubic-bezier(.2,.7,.2,1) both}
.ob-card{background:#fff;border-radius:30px;padding:28px 30px;margin-top:20px;box-shadow:0 30px 60px -44px rgba(20,40,20,.5)}
.ob-badge{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 13px 0 4px;border-radius:15px;background:#fff;box-shadow:0 6px 16px -12px rgba(20,40,20,.5);font-size:12.5px;font-weight:600;color:var(--ob-tx)}
.ob-badge b{font-weight:700;color:#121512}
.ob-badge .gd{width:22px;height:22px;border-radius:50%;background:var(--ob-soft);display:grid;place-items:center;color:var(--ob-g)}
.ob-ini{width:22px;height:22px;border-radius:50%;background:#111411;color:#fff;font-size:9.5px;font-weight:700;display:grid;place-items:center}
.ob h1{font-size:38px;font-weight:600;letter-spacing:-1.5px;line-height:1.15;margin:12px 0 0}.ob h1 em{font-style:normal;color:var(--ob-g)}
.ob-sub{font-size:15px;color:var(--ob-mu);margin-top:6px;line-height:1.55}
.ob-g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ob label{display:block}
.ob-lab{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:700;color:var(--ob-tx);margin-bottom:8px}
.ob-lab span{font-weight:600;color:var(--ob-mu);display:flex;gap:5px;align-items:center;font-size:12px}
.ob-lab .ok{color:var(--ob-g);font-weight:700}.ob-lab .bad{color:var(--ob-red)}
.ob-inp{height:50px;border-radius:15px;border:1.5px solid var(--ob-ln);background:#fff;display:flex;align-items:center;gap:10px;padding:0 14px;transition:border-color .2s,box-shadow .2s}
.ob-inp:hover{border-color:#CFDCCB}
.ob-inp:focus-within{border-color:var(--ob-g);box-shadow:0 0 0 4px rgba(45,159,84,.12)}
.ob-inp.bad{border-color:#EBA9A4}
.ob-inp input{flex:1;min-width:0;height:100%;font:inherit;font-size:14.5px;font-weight:600;color:#121512}
.ob-inp input::placeholder{color:var(--ob-mu2);font-weight:500}
.ob-inp .eye{border:0;background:none;color:var(--ob-mu2);display:grid;place-items:center;padding:4px;border-radius:8px;transition:color .15s}
.ob-inp .eye:hover{color:var(--ob-g)}
.ob-cc{display:flex;align-items:center;gap:6px;padding-right:12px;border-right:1px solid var(--ob-ln);font-size:14px;font-weight:700}
/* locked fields (set by the invite): look read-only, not tappable */
.ob-lf{height:46px;border-radius:14px;border:1.5px dashed #DDE5DB;background:transparent;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:14px;font-weight:600;color:#8C958C;white-space:nowrap;overflow:hidden;cursor:not-allowed;user-select:none}
.ob-lf span{overflow:hidden;text-overflow:ellipsis}
.ob-lf svg{color:#B3BBB2;margin-left:auto}
.ob-lock-note{font-size:12px;color:var(--ob-mu);margin-top:8px}
.ob-err{font-size:12px;color:var(--ob-red);font-weight:600;margin-top:6px;display:block}
.ob-btn{height:50px;border-radius:25px;display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:700;white-space:nowrap;border:0;width:100%;transition:transform .18s,box-shadow .18s,background .18s,border-color .18s}
.ob-btn:hover:not(:disabled){transform:translateY(-1px)}
.ob-btn:active:not(:disabled){transform:scale(.985)}
.ob-blk{background:#111411;color:#fff;box-shadow:0 14px 28px -16px rgba(0,0,0,.7)}
.ob-blk:hover:not(:disabled){box-shadow:0 18px 30px -14px rgba(0,0,0,.65)}
.ob-blk:hover:not(:disabled) .arr{transform:translateX(3px)}
.ob-blk:disabled{background:#E3E9E1;color:#9AA399;box-shadow:none;cursor:not-allowed}.ob-blk:disabled .arr{display:none}
.ob-wht{background:#fff;border:1.5px solid var(--ob-ln);color:#121512}.ob-wht:hover:not(:disabled){border-color:#9FCB86;background:#FAFFF5}
.ob-grn{background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff;box-shadow:0 12px 24px -14px rgba(31,142,69,.9)}
.ob .arr{width:28px;height:28px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;color:#121512;transition:transform .2s}
.ob-or{display:flex;align-items:center;gap:12px;color:var(--ob-mu2);font-size:12.5px;font-weight:600;margin:14px 0}.ob-or::before,.ob-or::after{content:"";flex:1;height:1px;background:var(--ob-ln)}
.ob-fine{font-size:12px;color:var(--ob-mu);text-align:center;margin-top:14px}
.ob-row{display:flex;align-items:center;gap:12px}
.ob-sm{font-size:12px;color:var(--ob-mu)}
.ob-tag{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:12px;font-size:11.5px;font-weight:700;white-space:nowrap}.ob-tag i{width:6px;height:6px;border-radius:50%;background:currentColor}
.ob .t-g{background:var(--ob-limeb);color:#3B7D1F}.ob .t-a{background:#FFF3DA;color:#B7791F}.ob .t-w{background:#fff;border:1px solid var(--ob-ln);color:var(--ob-tx)}
.ob-box{background:var(--ob-soft);border-radius:20px;padding:14px 16px}
.ob-check{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;font-weight:600;color:var(--ob-tx);border:0;background:none;padding:0}
.ob-check span{width:18px;height:18px;border-radius:5px;border:1.5px solid #C9D4C7;display:grid;place-items:center;color:#fff;transition:all .15s}.ob-check.on span{background:var(--ob-g);border-color:var(--ob-g)}
.ob-backlink{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:6px 10px 6px 0;font-size:13.5px;font-weight:700;color:var(--ob-tx);margin-bottom:10px;border-radius:12px;transition:color .15s,transform .15s}
.ob-backlink:hover{color:var(--ob-g);transform:translateX(-2px)}
/* profile photo */
.ob-photo{display:flex;align-items:center;gap:14px;margin-bottom:20px}
.ob-pic{position:relative;width:60px;height:60px;border-radius:50%;flex:none;border:0;padding:0;background:var(--ob-soft);display:grid;place-items:center;color:var(--ob-mu);overflow:visible}
.ob-pic img{width:60px;height:60px;border-radius:50%;object-fit:cover;display:block}
.ob-pic .cam{position:absolute;right:-3px;bottom:-3px;width:24px;height:24px;border-radius:50%;background:var(--ob-g);color:#fff;display:grid;place-items:center;border:2.5px solid #fff;transition:transform .2s}
.ob-pic:hover .cam{transform:scale(1.12)}
.ob-pic.empty{border:1.5px dashed #C9D9C3;background:#FAFDF7}
.ob-photo b{font-size:14px;display:block}.ob-photo small{font-size:12px;color:var(--ob-mu)}
.ob-mini{height:34px;padding:0 14px;border-radius:17px;border:1.5px solid var(--ob-ln);background:#fff;font-size:12.5px;font-weight:700;color:var(--ob-tx);display:inline-flex;align-items:center;gap:6px;transition:all .18s}
.ob-mini:hover{border-color:#9FCB86;background:#FAFFF5}
.ob-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.ob-opt{border-radius:18px;padding:14px 16px;background:var(--ob-soft);border:1.5px solid transparent;text-align:left;color:#121512;transition:all .2s}
.ob-opt:hover{border-color:#CFE3C4;transform:translateY(-2px)}.ob-opt.on{background:#F3FBEE;border-color:var(--ob-g)}
.ob-opt b{display:block;font-size:14.5px;margin-top:12px}.ob-opt p{margin:4px 0 0;font-size:12px;color:var(--ob-mu);line-height:1.45}.ob-opt em{display:block;font-style:normal;font-size:11px;font-weight:700;color:var(--ob-mu2);margin-top:8px}
.ob-ico{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:#fff;color:var(--ob-tx);transition:all .2s}
.ob-opt.on .ob-ico{background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff}
.ob-drop{margin-top:14px;border:2px dashed #CFE3C4;border-radius:20px;background:#FBFEF8;padding:20px;display:flex;align-items:center;gap:16px;transition:all .2s;animation:obIn .3s both}
.ob-drop.over{border-color:var(--ob-g);background:#F1FBEA}
.ob-drop .ti{width:50px;height:50px;border-radius:15px;background:var(--ob-gl);color:var(--ob-g);display:grid;place-items:center;flex:none}
.ob-drop b{font-size:15px;display:block}
.ob-scan{margin-top:14px;border-radius:20px;background:linear-gradient(135deg,#F3FBEE,#E6F6DC);border:1.5px solid #CFE3C4;padding:18px 20px;display:flex;align-items:center;gap:16px;animation:obIn .3s both}
.ob-scan .ti{width:50px;height:50px;border-radius:15px;background:linear-gradient(135deg,#34AE5C,#1F8E45);color:#fff;display:grid;place-items:center;flex:none}
.ob-scan b{font-size:15px;display:block}
.ob .ob-sbtn{height:42px;padding:0 18px;border-radius:21px;font-size:13px;font-weight:700;width:auto;flex:none}
.ob-link{border:0;background:none;padding:0;color:var(--ob-g);font-weight:700;font-size:inherit}.ob-link:hover{text-decoration:underline}
.ob-foot{display:flex;align-items:center;margin-top:20px;gap:14px}
.ob-foot .ob-btn{width:auto;height:50px;padding:0 24px}.ob-foot .ob-blk{padding:0 9px 0 24px}.ob-foot .ob-blk:disabled{padding:0 26px}
.ob-skip{border:0;background:none;font-size:14px;font-weight:700;color:var(--ob-mu);padding:8px;border-radius:12px;transition:color .15s}.ob-skip:hover{color:var(--ob-tx)}
.ob-doc{border-radius:20px;padding:14px 10px;background:var(--ob-soft);border:1.5px solid transparent;text-align:center;color:#121512;transition:all .2s;min-width:0}
.ob-doc .avatar{margin:0 auto;display:block}
.ob-doc:hover:not(:disabled){border-color:#CFE3C4;transform:translateY(-2px)}.ob-doc.on{background:#F3FBEE;border-color:var(--ob-g)}.ob-doc:disabled{opacity:.45;cursor:not-allowed}
.ob-doc b{display:block;font-size:13.5px;margin-top:10px;white-space:nowrap}.ob-doc small{display:block;font-size:11.5px;font-weight:600;margin-top:3px}
.ob-slot{height:46px;border-radius:14px;font-size:14px;font-weight:700;background:#fff;border:1.5px solid var(--ob-ln);color:#121512;transition:all .15s}
.ob-slot:hover:not(:disabled){border-color:var(--ob-g);background:var(--ob-limeb)}.ob-slot.on{background:#111411;color:#fff;border-color:#111411}.ob-slot:disabled{background:var(--ob-soft);color:#B5BDB4;border-color:transparent;text-decoration:line-through;cursor:not-allowed}
.ob-hint{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:var(--ob-mu);font-weight:600}
.ob-hint span{width:18px;height:18px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;color:#121512}
.ob-chk{width:20px;height:20px;border-radius:50%;background:var(--ob-lime);display:grid;place-items:center;flex:none;color:#121512}
.ob-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid #D5E8CA;border-top-color:var(--ob-g);flex:none;margin:1px;animation:obSpin .8s linear infinite}
.ob-todo{width:20px;height:20px;border-radius:50%;border:2px solid var(--ob-ln);flex:none}
.ob-bar{height:6px;border-radius:3px;background:#E3EBE1;overflow:hidden}.ob-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8BD45E,#1F8E45)}
.ob-rv{display:flex;align-items:center;gap:14px;padding:16px 0}.ob-rv+.ob-rv{border-top:1px solid var(--ob-ln)}
.ob-rv .ri{width:44px;height:44px;border-radius:14px;background:var(--ob-gl);color:var(--ob-g);display:grid;place-items:center;flex:none}
.ob-edit{display:flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:17px;background:var(--ob-soft);border:0;font-size:12.5px;font-weight:700;color:var(--ob-tx);flex:none;transition:all .18s}
.ob-edit:hover{background:var(--ob-limeb);color:var(--ob-g2)}
.ob-full{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ob-full>.df-logo{position:absolute;left:44px;top:36px}
.ob-prow{display:flex;align-items:center;gap:12px;border:1px solid var(--ob-ln);border-radius:14px;padding:7px 10px}
/* expanded Flow AI */
.ob-big{position:absolute;inset:16px 16px 16px 372px;z-index:6;border-radius:30px;background:linear-gradient(160deg,#FBFFF7 0%,#EEF9DF 100%);border:1px solid #E1F0D2;box-shadow:0 40px 80px -40px rgba(20,60,20,.5);display:flex;flex-direction:column;padding:24px;animation:obPop .3s cubic-bezier(.2,.7,.2,1) both}
.ob-big-h{display:flex;align-items:center;gap:14px;flex:none}
.ob-big-h b{font-size:20px;display:block;font-weight:700}.ob-big-h small{font-size:13px;color:var(--ob-mu);display:flex;align-items:center;gap:6px}.ob-big-h small i{width:7px;height:7px;border-radius:50%;background:#4CC46E}
.ob-big-b{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(280px,1fr);gap:18px;margin-top:18px}
.ob-pane{background:#fff;border-radius:24px;padding:20px;display:flex;flex-direction:column;min-height:0}
.ob-pane h3{font-size:16px;margin:0 0 12px;font-weight:700}
.ob-pane .ob-msgs{margin:0;padding-right:6px}
.ob-pane .ob-bub{font-size:14px;box-shadow:none;background:var(--ob-soft)}.ob-pane .ob-bub.me{background:#111411}
.ob-big-ask{margin-top:14px;min-height:54px;border-radius:27px;background:var(--ob-soft);border:1.5px solid transparent;display:flex;align-items:center;gap:10px;padding:0 6px 0 10px;flex:none;transition:all .2s}
.ob-big-ask:focus-within{border-color:var(--ob-g);background:#fff}
.ob-big-ask input{flex:1;min-width:0;font:inherit;font-size:14px;font-weight:500}
.ob-drop2{border:2px dashed #CFE3C4;border-radius:18px;padding:16px;display:flex;align-items:center;gap:12px;background:#FBFEF8;transition:all .2s}
.ob-drop2.over{border-color:var(--ob-g);background:#F1FBEA}
.ob .ob-note{width:100%;min-height:90px;resize:none;border-radius:16px!important;border:1.5px solid var(--ob-ln)!important;padding:12px 14px!important;font:inherit;font-size:13.5px;background:#fff!important;margin-top:12px}
.ob .ob-note:focus{border-color:var(--ob-g)!important}
.ob-qs{display:flex;flex-direction:column;gap:6px;margin-top:6px;overflow:auto;min-height:0}
.ob-qs button{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;border:1px solid var(--ob-ln);background:#fff;border-radius:14px;padding:10px 12px;font-size:13px;font-weight:600;color:var(--ob-tx);transition:all .18s}
.ob-qs button:hover{border-color:var(--ob-g);background:var(--ob-limeb)}
.ob-kicker{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ob-mu);margin:16px 0 4px}
/* camera scan */
.ob-cam{position:fixed;inset:0;z-index:20;background:rgba(10,20,10,.55);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px;animation:obFade .2s both}
.ob-cam-in{width:min(720px,100%);max-height:100%;background:#fff;border-radius:28px;padding:20px;display:flex;flex-direction:column;gap:14px;animation:obPop .3s both}
.ob-cam-v{position:relative;border-radius:20px;overflow:hidden;background:#0E140E;aspect-ratio:4/3;max-height:58vh;display:grid;place-items:center;color:#C9D4C7}
.ob-cam-v video{width:100%;height:100%;object-fit:cover;display:block}
.ob-frame{position:absolute;inset:8% 14%;border-radius:12px;pointer-events:none;box-shadow:0 0 0 999px rgba(0,0,0,.25)}
.ob-frame i{position:absolute;width:26px;height:26px;border-color:#C6F07A;border-style:solid}
.ob-frame i:nth-child(1){left:0;top:0;border-width:3px 0 0 3px;border-radius:10px 0 0 0}.ob-frame i:nth-child(2){right:0;top:0;border-width:3px 3px 0 0;border-radius:0 10px 0 0}.ob-frame i:nth-child(3){left:0;bottom:0;border-width:0 0 3px 3px;border-radius:0 0 0 10px}.ob-frame i:nth-child(4){right:0;bottom:0;border-width:0 3px 3px 0;border-radius:0 0 10px 0}
.ob-shot{width:64px;height:64px;border-radius:50%;border:4px solid #fff;background:#fff;box-shadow:0 0 0 3px var(--ob-g);display:grid;place-items:center;transition:transform .15s}
.ob-shot:hover{transform:scale(1.06)}.ob-shot:active{transform:scale(.92)}
.ob-shot i{width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#34AE5C,#1F8E45)}
.ob-thumbs{display:flex;gap:8px;overflow-x:auto;min-height:56px;align-items:center}
.ob-thumbs img{width:48px;height:56px;border-radius:10px;object-fit:cover;border:2px solid var(--ob-ln);animation:obIn .3s both}
.ob-flash{position:absolute;inset:0;background:#fff;animation:obFlash .35s both;pointer-events:none}
@keyframes obIn{from{opacity:0;transform:translateY(6px)}}
@keyframes obUp{from{opacity:0;transform:translateY(14px)}}
@keyframes obPop{from{opacity:0;transform:scale(.97)}}
@keyframes obFade{from{opacity:0}}
@keyframes obFlash{from{opacity:.9}to{opacity:0}}
@keyframes obSpin{to{transform:rotate(360deg)}}
@keyframes obDot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.ob *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
/* mobile */
.ob.m{overflow:auto}
.ob.m .ob-main{left:0;position:relative;min-height:100%}
.ob.m .ob-tb{height:64px;padding:0 16px}.ob.m .ob-pill{display:none}
.ob.m .ob-stage{padding:0 16px 24px;display:block;overflow:visible}
.ob.m .ob-stage>.ob-wrap{width:100%!important}
.ob.m h1{font-size:28px;letter-spacing:-1px}
.ob.m .ob-card{padding:20px;border-radius:24px}
.ob.m .ob-g2,.ob.m .ob-opts{grid-template-columns:1fr}
.ob.m .ob-docs{grid-template-columns:1fr 1fr!important}.ob.m .ob-slots{grid-template-columns:repeat(3,1fr)!important}
.ob.m .ob-drop,.ob.m .ob-scan,.ob.m .ob-foot{flex-wrap:wrap}
/* phone: Flow lives in the top bar and opens as a bottom sheet */
.ob-mflo{margin-left:12px;display:flex;align-items:center;gap:7px;height:40px;padding:0 12px 0 5px;border-radius:20px;border:0;background:#fff;box-shadow:0 8px 20px -14px rgba(20,60,20,.5);font:inherit;font-size:13.5px;font-weight:700;color:#121512;position:relative;flex:none}
.ob-mflo i{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#2D9F54;color:#fff;font-size:11px;font-style:normal;display:grid;place-items:center;box-shadow:0 0 0 2px #EDF2EC;animation:obpop .35s cubic-bezier(.2,1.6,.4,1)}
.ob-peek{position:fixed;left:12px;right:12px;top:70px;z-index:40;display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border-radius:18px;border:0;background:rgba(255,255,255,.96);backdrop-filter:blur(14px);box-shadow:0 18px 40px -18px rgba(20,60,20,.45);text-align:left;font:inherit;font-size:13.5px;line-height:1.4;color:#121512;animation:obpeek .35s cubic-bezier(.2,.9,.3,1.1)}
.ob-peek .t{flex:1;min-width:0}
.ob-sheet-bg{position:fixed;inset:0;z-index:50;background:rgba(18,21,18,.35);animation:obfade .2s both}
.ob-sheet{position:fixed;left:0;right:0;bottom:0;z-index:51;height:min(82vh,680px);background:#F4F8F2;border-radius:26px 26px 0 0;padding:18px 12px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;animation:obsheet .32s cubic-bezier(.2,.9,.3,1)}
.ob-sheet .ob-flow{flex:1;min-height:0;max-height:none;margin:0;box-shadow:none}
.ob-grab{width:42px;height:5px;border-radius:3px;background:#CBD5C7;margin:-8px auto 10px}
.ob-sheet-x{position:absolute;right:16px;top:16px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;color:#121512;box-shadow:0 4px 12px -6px rgba(0,0,0,.25)}
@keyframes obsheet{from{transform:translateY(100%)}}@keyframes obfade{from{opacity:0}}@keyframes obpeek{from{opacity:0;transform:translateY(-12px)}}@keyframes obpop{from{transform:scale(0)}}
/* phone: sticky action bar, stacked upload boxes */
.ob.m .ob-foot{position:sticky;bottom:0;z-index:6;margin:18px -16px -24px;padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(237,242,236,0),rgba(237,242,236,.98) 22%);flex-wrap:nowrap;gap:10px}
.ob.m .ob-foot>div[style]{display:none}
.ob.m .ob-foot .ob-wht{padding:0 16px;flex:none}.ob.m .ob-foot .ob-skip{flex:none;font-size:13px;padding:0 4px}
.ob.m .ob-foot .ob-blk{flex:1;justify-content:space-between;min-width:0}
.ob.m .ob-drop,.ob.m .ob-scan{flex-direction:column;align-items:stretch;gap:12px;text-align:left}
.ob.m .ob-drop>div,.ob.m .ob-scan>div{width:100%}
.ob.m .ob-drop .ob-btn,.ob.m .ob-drop>button,.ob.m .ob-drop form button,.ob.m .ob-scan>button,.ob.m .ob-scan .ob-mini{width:100%;justify-content:center}
.ob.m .ob-stage{padding-bottom:24px}
.ob.m .ob-tb .t{display:none}.ob.m .ob-tb{gap:10px}.ob.m .ob-tb .ob-prog{flex:1;max-width:120px;margin-left:auto}.ob.m .ob-tb .ob-prog i{flex:1}
.ob-mflo i{animation:obpop .35s cubic-bezier(.2,1.6,.4,1),obring 1.8s ease-in-out .4s 3}@keyframes obring{50%{box-shadow:0 0 0 2px #EDF2EC,0 0 0 6px rgba(45,159,84,.25)}}
/* phone loader */
.al-m .al-stage{width:330px;height:300px}
.al-m .al-fact{font-size:12px;height:34px}
.al-m .al-fact.f0{left:-8px;top:-40px}.al-m .al-fact.f1{right:-12px;top:6px}.al-m .al-fact.f2{left:50%;bottom:0;margin-left:-110px}
.al-m .al-t{font-size:22px}
.ob.m .ob-full>.df-logo{left:16px;top:20px}
.ob.m .ob-big{inset:8px}.ob.m .ob-big-b{grid-template-columns:1fr;overflow:auto}

/* ===== phone onboarding v2: light, spacious, one surface ===== */
.ob.m{overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;background:radial-gradient(120% 300px at 80% 0%,#D9F2DF 0%,rgba(246,248,245,0) 70%) no-repeat,#F6F8F5;color:#111612}
.ob.m .ob-glow{display:none}
.ob.m .ob-tb{height:58px;padding:6px 24px 0;gap:10px}.ob.m .ob-tb>.df-logo{margin-right:auto}
.ob.m .ob-mflo{margin-left:0;height:36px;padding:0 12px 0 5px;gap:7px;font-size:13px;box-shadow:0 0 0 1px #E6EBE5,0 1px 2px rgba(0,0,0,.06)}
.ob-mprog{display:flex;align-items:center;gap:6px;padding:12px 24px 0}.ob-mprog span{flex:1;height:4px;border-radius:9px;background:#DDE5DC;transition:background .4s}.ob-mprog span.on{background:#1F9D4D}
.ob-mprog em{font-style:normal;font-size:12px;font-weight:700;color:#6B756D;margin-left:6px;white-space:nowrap}
.ob.m .ob-stage{padding:22px 24px 0}
.ob.m .ob-stage .ob-anim{display:flex;flex-direction:column;min-height:calc(100dvh - 116px)}
.ob.m .ob-anim>.ob-badge,.ob.m .ob-anim>.ob-backlink{align-self:flex-start}
.ob.m h1{font-size:28px;font-weight:800;letter-spacing:-.025em;line-height:1.15;margin-top:14px}.ob.m .ob-anim>h1:first-child{margin-top:0}
.ob.m .ob-sub{font-size:15px;line-height:1.5;color:#6B756D;margin-top:8px}
.ob.m .ob-badge{height:32px;padding:0 12px 0 4px;font-size:13px;box-shadow:0 0 0 1px #E6EBE5;background:#fff}.ob.m .ob-badge .ob-ini{width:24px;height:24px;background:#1F5C4A}
.ob.m .ob-card{background:transparent;padding:0;box-shadow:none;border-radius:0;margin-top:24px}
.ob.m .ob-card.ob-keep,.ob.m .ob-box,.ob.m .ob-opt,.ob.m .ob-doc,.ob.m .ob-invite{background:#fff;border:0;border-radius:20px;box-shadow:0 0 0 1px #E6EBE5,0 8px 24px -18px rgba(20,40,25,.25)}
.ob.m .ob-card.ob-keep{padding:18px;margin-top:22px}
.ob.m .ob-lab{font-size:13px;color:#3B453D;margin-bottom:8px}
.ob.m .ob-inp{height:50px;border-radius:14px;border:0;box-shadow:0 0 0 1px #DCE3DA;background:#fff}
.ob.m .ob-inp:focus-within{box-shadow:0 0 0 2px #1F9D4D}
.ob.m .ob-btn{height:54px;font-size:15.5px}
.ob.m .ob-blk{background:#111612}.ob.m .ob-blk .arr{background:#7EE09F;color:#0B3B1C}
.ob.m .ob-wht{background:#fff;border:0;box-shadow:0 0 0 1px #DCE3DA}
.ob.m .ob-g2{grid-template-columns:1fr;gap:14px}
/* join */
.ob-mform{display:flex;flex-direction:column;gap:14px;margin-top:22px;flex:1}
.ob.m .ob-gbtn{height:50px;font-size:15px;gap:10px}
.ob.m .ob-or{margin:2px 0}
.ob.m .ob-photo{margin:0;gap:12px}.ob.m .ob-pic{width:46px;height:46px}.ob.m .ob-photo small{display:none}.ob.m .ob-photo b{font-size:14px}
.ob-invite{display:flex;align-items:center;gap:12px;padding:12px 16px}.ob-invite small{display:block;font-size:12.5px;color:#6B756D}.ob-invite b{display:block;font-size:14.5px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ob-invite .grow{min-width:0;flex:1}
.ob.m .ob-fine{margin-top:0;line-height:1.5}
.ob-mform>.ob-foot{margin-top:auto}
/* footer: round back + dark primary, pinned to the bottom */
.ob.m .ob-foot{position:sticky;bottom:0;z-index:6;display:flex;align-items:center;gap:12px;margin:20px -24px 0;padding:12px 24px calc(22px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(246,248,245,0),#F6F8F5 28%);flex-wrap:nowrap}
.ob.m .ob-anim>.ob-foot{margin-top:auto}
.ob.m .ob-foot .ob-blk{flex:1;min-width:0;justify-content:space-between;padding:0 10px 0 24px;height:56px}
.ob.m .ob-foot .ob-blk:disabled{padding:0 24px}
.ob.m .ob-foot .ob-rback{flex:none;width:56px;height:56px;padding:0;justify-content:center}
.ob-mskip{margin-top:auto;padding-top:16px;text-align:center}.ob-mskip+.ob-foot{margin-top:0!important}
.ob.m .ob-mskip .ob-skip{font-size:14px;color:#6B756D}
/* import */
.ob.m .ob-opts{grid-template-columns:1fr;gap:12px}
.ob.m .ob-opt{display:grid;grid-template-columns:44px 1fr;column-gap:14px;align-items:center;padding:16px}
.ob.m .ob-opt:hover{transform:none}.ob.m .ob-opt.on{box-shadow:0 0 0 2px #1F9D4D,0 8px 24px -18px rgba(20,40,25,.25)}
.ob.m .ob-opt>.ob-row{grid-row:span 2;display:block}.ob.m .ob-opt>.ob-row .ob-tag{display:none}
.ob.m .ob-ico{width:44px;height:44px;border-radius:14px;background:#E8F5EC;color:#167A3B}.ob.m .ob-opt.on .ob-ico{background:#E8F5EC;color:#167A3B}
.ob.m .ob-opt b{margin-top:0;font-size:15.5px}.ob.m .ob-opt p{margin-top:2px;font-size:13px}.ob.m .ob-opt em{display:none}
.ob.m .ob-drop,.ob.m .ob-scan{margin-top:12px;padding:18px;border-radius:20px;flex-direction:column;align-items:stretch;gap:12px;text-align:center}
.ob.m .ob-drop{border:1.5px dashed #B9D9C3;background:#F3FAF5}
.ob.m .ob-drop .ti,.ob.m .ob-scan .ti{display:none}
.ob.m .ob-drop>div,.ob.m .ob-scan>div{width:100%}
.ob.m .ob-drop .ob-btn,.ob.m .ob-drop>button,.ob.m .ob-drop form button,.ob.m .ob-scan>button{width:100%;justify-content:center;height:46px}
.ob.m .ob-card:not(.ob-keep)>.ob-row:last-child{justify-content:center;margin-top:16px!important}
/* importing */
.ob.m .ob-ring{zoom:.8}.ob.m .ob-imp-rows{display:none!important}.ob.m .ob-work{display:none}
.ob.m .ob-keep .ob-box{box-shadow:none;background:#F4F7F3}
/* booking */
.ob.m .ob-box{padding:14px 16px!important}
.ob.m .ob-docs{grid-template-columns:1fr 1fr!important;gap:10px!important}
.ob.m .ob-doc{display:grid;grid-template-columns:36px 1fr;column-gap:10px;align-items:center;text-align:left;padding:12px}
.ob.m .ob-doc .avatar{grid-row:span 2;width:36px!important;height:36px!important;margin:0}
.ob.m .ob-doc b{margin-top:0;font-size:14px;overflow:hidden;text-overflow:ellipsis}.ob.m .ob-doc small{margin-top:1px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob.m .ob-doc:hover:not(:disabled){transform:none}.ob.m .ob-doc.on{box-shadow:0 0 0 2px #1F9D4D}
.ob.m .ob-slots{gap:10px!important}.ob.m .ob-slot{height:46px;border-radius:14px;font-size:14.5px;border:0;box-shadow:0 0 0 1px #DCE3DA}
.ob.m .ob-slot.on{background:#111612;box-shadow:none}.ob.m .ob-slot:disabled{background:#EFF2EE;box-shadow:none;color:#B5BCB5}
/* review */
.ob-okbig{width:44px;height:44px;border-radius:50%;background:#1F9D4D;color:#fff;display:grid;place-items:center}
.ob.m .ob-rv-av{display:none}
.ob.m .ob-rv-head{flex-direction:column;align-items:flex-start;gap:16px}.ob.m .ob-rv-head h1{margin-top:0}
.ob.m .ob-rv-card{padding:4px 16px!important}
.ob.m .ob-rv{gap:14px;padding:16px 0;align-items:flex-start}
.ob.m .ob-rv .ri{width:44px;height:44px;border-radius:14px;background:#E8F5EC;color:#167A3B}
.ob.m .ob-edit{background:none;height:auto;padding:2px 0;color:#167A3B;font-size:13.5px}.ob.m .ob-edit svg{display:none}
.ob.m .ob-rv-btns{flex-direction:column;margin-top:auto!important;padding:20px 0 28px;gap:6px!important}
.ob.m .ob-rv-btns .ob-btn{width:100%!important;flex:none!important;height:56px}
.ob.m .ob-rv-btns .ob-wht{order:2;background:none;box-shadow:none;color:#6B756D;height:44px}
/* setup */
.ob.m .ob-full>.df-logo{left:24px;top:22px}
/* ===== phone · Round 3 minimal (white, flat, lime arrow) ===== */
.ob.m{background:#fff;color:#141A16}
.ob.m .ob-tb{height:58px;padding:6px 24px 0}
.ob.m .ob-mflo{box-shadow:inset 0 0 0 1px #E3E9E2;height:36px}
.ob-mprog{flex-wrap:wrap;padding-top:14px}.ob-mprog span.on{background:#23974A}.ob-mprog span{background:#E6ECE5}
.ob-mprog em{width:100%;margin:8px 0 0;font-size:12px;font-weight:600;color:#7B867E}
.ob.m .ob-stage .ob-anim{min-height:calc(100dvh - 130px)}
.ob.m h1{font-weight:700;font-size:26px;letter-spacing:-.6px;line-height:1.15}.ob.m h1 em{color:#23974A}
.ob.m .ob-sub{font-size:14.5px;color:#7B867E;margin-top:6px}
.ob.m .ob-badge{background:#F4F7F3;box-shadow:none;font-weight:600;color:#46524A;height:32px}.ob.m .ob-badge .ob-ini{background:#123A2B;color:#D4F27A}
.ob.m .ob-card.ob-keep,.ob.m .ob-box,.ob.m .ob-opt,.ob.m .ob-doc,.ob.m .ob-invite{box-shadow:inset 0 0 0 1px #E3E9E2;border-radius:16px}
.ob.m .ob-box{background:#F4F7F3;box-shadow:none}
.ob.m .ob-inp{height:48px;border-radius:12px;box-shadow:inset 0 0 0 1.5px #D8E0D6}.ob.m .ob-inp:focus-within{box-shadow:inset 0 0 0 2px #23974A}
.ob.m .ob-lab{font-size:13px;font-weight:600;color:#2E3830;margin-bottom:7px}
.ob.m .ob-btn{border-radius:999px}.ob.m .ob-wht{box-shadow:inset 0 0 0 1.5px #D8E0D6}
.ob.m .ob-blk{background:#141A16}.ob.m .ob-blk .arr{background:#D4F27A;color:#141A16}
.ob.m .ob-blk:disabled{background:#E6EBE5;color:#9AA59D}.ob.m .ob-blk:disabled .arr{display:none}
.ob.m .ob-foot{background:#fff;padding-top:12px}
.ob.m .ob-foot .ob-rback{box-shadow:none;background:#F4F7F3}
.ob.m .ob-or{font-size:12px;color:#9AA59D}
/* join */
.ob-mjh{display:flex;align-items:flex-start;gap:14px;margin-top:16px}.ob-mjh .grow{flex:1;min-width:0}.ob-mjh h1{margin-top:0!important}
.ob-mpic{position:relative;flex:none;width:56px;height:56px;border-radius:50%;border:1.5px dashed #D8E0D6;background:#F4F7F3;color:#7B867E;display:grid;place-items:center;padding:0}
.ob-mpic img{width:100%;height:100%;border-radius:50%;object-fit:cover}.ob-mpic.has{border:0}
.ob-mpic i{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#23974A;color:#fff;display:grid;place-items:center;border:2px solid #fff}
.ob.m .ob-mform{margin-top:18px;gap:14px}.ob.m .ob-gbtn{height:48px}
.ob.m .ob-check{margin-top:10px;font-size:13px}
.ob-mpw{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ob-mpw .ob-inp input{min-width:0}
.ob-mlock{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:#7B867E;padding:0 2px}.ob-mlock span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ob-mlock em{font-style:normal}
.ob.m .ob-have{text-align:center;font-size:13px}
/* import */
.ob.m .ob-opt{position:relative;grid-template-columns:20px 38px 1fr;padding:14px;column-gap:12px}
.ob.m .ob-opt::before{content:'';grid-row:span 2;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #D8E0D6}
.ob.m .ob-opt.on::before,.ob.m .ob-opt[aria-checked="true"]::before{box-shadow:inset 0 0 0 6px #23974A}
.ob.m .ob-opt.on,.ob.m .ob-opt[aria-checked="true"]{box-shadow:inset 0 0 0 2px #23974A}
.ob.m .ob-ico{width:38px;height:38px;border-radius:11px;background:#F4F7F3;color:#46524A}.ob.m .ob-opt[aria-checked="true"] .ob-ico{background:#E7F5EB;color:#1B7E3C}
.ob.m .ob-opt>.ob-row .ob-tag{display:inline-flex;position:absolute;right:14px;top:14px}
.ob.m .ob-opt b{font-size:14.5px;font-weight:700}.ob.m .ob-opt p{font-size:12.5px;color:#7B867E}
.ob.m .ob-drop{background:#F7FBF6;border-color:#BFDDC6;border-radius:16px}.ob.m .ob-scan{background:#F4F7F3;border-radius:16px}
.ob.m .ob-drop .ob-btn,.ob.m .ob-scan>button{height:42px}
/* importing */
.ob.m .ob-ring{display:none}
.ob-mcount{margin-top:20px}.ob-mcount .ob-row{align-items:flex-end}.ob-mcount b{flex:1;font-size:40px;font-weight:700;letter-spacing:-1.5px;line-height:1}.ob-mcount span{font-size:13px;font-weight:600;color:#7B867E}
.ob-mbar{height:6px;border-radius:6px;background:#E8EEE7;overflow:hidden;margin-top:12px}.ob-mbar i{display:block;height:100%;background:#23974A;border-radius:6px;transition:width .3s}
.ob-mtip{display:flex;gap:8px;align-items:flex-start;margin-top:16px;padding:12px 14px;border-radius:14px;background:#F4FBE3;color:#3D5A0A;font-size:12.5px;font-weight:500;line-height:1.5}
.ob.m .ob-keep .ob-box{background:#F4F7F3}
/* booking */
.ob.m .ob-doc.on,.ob.m .ob-doc[aria-checked="true"]{box-shadow:inset 0 0 0 2px #23974A}
.ob.m .ob-slot{box-shadow:inset 0 0 0 1px #E3E9E2;border-radius:12px;height:42px}.ob.m .ob-slot.on,.ob.m .ob-slot[aria-pressed="true"]{background:#141A16;color:#fff;box-shadow:none}
.ob.m .ob-hint{color:#3D5A0A}
/* review */
.ob.m .ob-rv-av{display:block}.ob.m .ob-rv-card{box-shadow:none!important;padding:0!important;border-radius:0}
.ob.m .ob-rv{border-top:1px solid #E3E9E2}.ob.m .ob-rv .ri{width:38px;height:38px;border-radius:11px;background:#F4F7F3;color:#1B7E3C}
.ob.m .ob-edit{color:#23974A;font-weight:700}
/* setup + loader */
.ob-msetup,.al2-ld{position:absolute;inset:0;display:flex;flex-direction:column;background:#fff}
.ob-msetup>.df-logo,.al2-tb{padding:22px 24px 0}
.ob-msc,.al2-c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 36px 70px;text-align:center}
.ob-msc h1,.al2-c h1{font-size:22px!important;margin-top:26px!important}
.ob-mrings{position:relative;width:180px;height:180px;display:grid;place-items:center}.ob-mrings span{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px #DCEFE0}.ob-mrings span+span{inset:26px;box-shadow:inset 0 0 0 1.5px #E8F5EB}
.ob-msc .ob-mbar{width:100%}
.ob-mst{width:100%;display:flex;flex-direction:column;gap:12px;margin-top:22px;text-align:left}.ob-mst .ob-row{gap:12px;font-size:14px;font-weight:600;color:#141A16}.ob-mst .todo{color:#A3ADA5}
.ob-mst .ob-chk,.ob-mst .ob-spin,.ob-mst .ob-todo{width:22px;height:22px;flex:none}
.al2{position:fixed;inset:0;background:#fff}
.al2-sp{position:absolute;inset:0;z-index:2;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;animation:al2out .35s ease 1.1s forwards}
.al2-sp small{position:absolute;bottom:54px;font-size:13px;font-weight:600;color:#7B867E}
.al2-orb{animation:al2b 2.4s ease-in-out infinite}
@keyframes al2out{to{opacity:0;visibility:hidden}}@keyframes al2b{50%{transform:translateY(-4px) scale(1.03)}}
/* login + Flow sheet */
.ob.lg.m{background:#fff}.ob.lg.m .lg-card{background:#fff;box-shadow:none}
.ob.lg.m h1{font-size:28px}.ob.lg.m h1 em{color:#23974A}
.ob.lg.m .ob-inp{box-shadow:inset 0 0 0 1.5px #D8E0D6;border:0;border-radius:12px}
.ob.lg.m .ob-blk{background:#141A16;border-radius:999px}.ob.lg.m .ob-blk .arr{background:#D4F27A;color:#141A16}
.ob.lg.m .ob-wht{border-radius:999px;box-shadow:inset 0 0 0 1.5px #D8E0D6;border:0}
.ob.m .ob-sheet{background:#fff}
.ob-mpw>label{min-width:0;display:block}.ob-mpw .ob-inp{min-width:0}.ob-mpw .ob-inp input{width:100%}
.ob.m .ob-btn.ob-blk{box-shadow:none}
.ob.m .ob-foot{background:linear-gradient(rgba(255,255,255,0),#fff 26%)}.ob.m .ob-sheet .ob-flow{background:#fff}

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
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.7z"/><path d="M9 9.5c.5 2 2 3.6 4 4.4l1.2-1.1 2 .9c-.2 1.3-1.3 2-2.6 1.8-3-.5-5.6-3.1-6-6.1-.2-1.3.6-2.4 1.8-2.6l.9 2z"/>',
    tooth: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7S6 21 7.5 21s1.6-3 2.5-5 1-2 2-2 1.1 0 2 2 1 5 2.5 5 2-4 2.5-6.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
    chevd: '<path d="m6 9 6 6 6-6"/>', chevr: '<path d="m9 18 6-6-6-6"/>', upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>', send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    clip: '<path d="m21 11-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/>',
    note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4M8 9h8M8 13h5"/>',
  };
  const ic = (k, s = 16, color) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style=${color ? { color, flex: 'none' } : { flex: 'none' }} dangerouslySetInnerHTML=${{ __html: P[k] }}></svg>`;
  const G = (s = 20) => html`<svg width=${s} height=${s} viewBox="0 0 48 48" aria-hidden="true" style=${{ flex: 'none' }}><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const rich = (t) => String(t).split(/(\*\*[^*]+\*\*)/g).map((x, i) => (/^\*\*/.test(x) ? html`<b key=${i}>${x.slice(2, -2)}</b>` : x));
  const digits = (v) => (v || '').replace(/\D/g, '');
  const first = (n) => (n || '').trim().split(/\s+/)[0] || '';
  const nameOk = (n) => (n || '').trim().length > 1 && /[a-zA-Zഀ-ൿ]/.test(n);
  const phoneOk = (p) => { const d = digits(p); return d.length === 10 && /^[6-9]/.test(d); };
  const phoneFmt = (p) => { const d = digits(p).slice(-10); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p || 'No number yet'; };
  const spaced = (d) => (d.length > 5 ? d.slice(0, 5) + ' ' + d.slice(5) : d);
  const clamp = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const GKEY = 'dentflow-ob-google';
  const phash = (x) => { let h = 2166136261; for (const c of String(x)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const keepAcct = (email, pw) => { try { localStorage.setItem('dentflow-acct', JSON.stringify({ email: String(email || '').trim().toLowerCase(), h: phash(pw) })); } catch (e) {} };

  const INVITE = { by: 'Nisha Varghese', byRole: 'Clinic manager', ini: 'NV', place: 'MG Road, Kochi' };
  const STEPS = [['Join your clinic', 'Your login and number'], ['Import patients', 'Bring in who you already see'], ['First booking', 'A quick practice run']];
  const STEP_OF = { join: 0, phone: 0, import: 1, importing: 1, demo: 2, setup: 3, review: 3 };
  const METHODS = [
    { id: 'scan', icon: 'scan', t: 'Scan & upload', d: 'Scan register pages with the camera, or upload photos/PDFs', f: 'Camera · PDF · JPG', accept: '.pdf,image/*' },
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

  /* offline answers, used only when the Flow AI server can't be reached */
  const answer = (q, scr) => {
    const t = q.toLowerCase(); const has = (...w) => w.some((x) => t.includes(x));
    return has('what is flow', 'who are you', 'purpose', 'what can you', 'flow ai', 'what does') ? 'I’m **Flow AI**, your front-desk assistant in DentFlow. I watch the queue, spot delays and free slots, draft WhatsApp messages and answer questions about patients and the clinic. I only **suggest**; nothing happens until you approve.'
      : has('see') && has('patient', 'it', 'number') ? 'No. Only your **clinic team** sees your number. Patients never do.'
      : has('whatsapp') ? 'Most patients and doctors are on WhatsApp, so alerts reach you faster than SMS. You can turn them off later.'
      : has('number', 'mobile', 'phone') ? 'Your number is for **WhatsApp alerts**: when a doctor is running late, a patient arrives or a booking changes.'
      : has('gmail', 'google') ? 'No problem. Fill in your **name, number and a password** instead. Google just saves typing.'
      : has('safe', 'secure', 'privacy') ? 'Your clinic’s data is **encrypted**, and only people your clinic invites can see it.'
      : has('email', 'mail', 'role') ? `Your email and role come from the invite, so they’re locked. If something’s wrong, ask **${INVITE.by}** to update your invite.`
      : has('photo', 'picture', 'image') ? 'A photo is **optional**. Doctors see it next to your bookings, and you can change it later in your profile.'
      : has('skip') ? 'Yes, you can skip this and do it later from **Patients**.'
      : has('scan', 'camera') ? 'Pick **Scan & upload**, then **Scan with camera**. Hold each register page inside the frame and tap the button. I read the names and numbers.'
      : has('file', 'format', 'csv', 'excel') ? 'A **CSV or Excel** export works best. Photos or PDFs of a paper register work too, and so does a **Google Sheets** link.'
      : has('duplicate') ? 'I check **phone numbers**. Family members who share a number stay as separate patients, **linked together**.'
      : has('paper', 'register') ? 'Pick **Scan & upload** and scan each register page with the camera. I’ll read the names and numbers and flag anything unclear.'
      : has('how long') ? 'Usually under **a minute**, even for a few thousand patients.'
      : has('wrong') ? 'Anything I’m unsure about is marked **to check**, and you can fix it from Patients.'
      : has('later', 'more') && scr !== 'review' ? 'Yes. Import more any time from **Patients → Import records**.'
      : has('real', 'saved') ? 'No, this booking is **practice only**. Nothing is saved or sent to the patient.'
      : has('token') ? 'Each checked-in patient gets a **token** in order of arrival. The doctor calls them in by token.'
      : has('another', 'time', 'slot') ? 'Pick any open slot. Crossed-out ones aren’t available. I suggest the **earliest free** one.'
      : has('around', 'show', 'tour') ? 'Sure. When the dashboard opens I’ll offer a **quick tour** of each part.'
      : has('check in', 'check-in') ? 'When a patient arrives, press **Check in** on their appointment. They get a token and join the queue.'
      : has('change', 'detail', 'edit') ? 'Press **Edit** next to anything here, or change it later from your **profile**.'
      : 'I couldn’t reach the Flow AI server just now. Try again in a moment, or keep going; I’m also on the dashboard.';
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

  /* Fit: scales a screen down evenly so it always fits the window (no page scroll, same layout) */
  function Fit({ w, on, children }) {
    const outer = useRef(); const inner = useRef(); const [k, setK] = useState(1); const [h, setH] = useState(null);
    useLayoutEffect(() => {
      if (!on) return;
      const stage = outer.current.parentElement;
      const f = () => { const cs = getComputedStyle(stage); const ah = stage.clientHeight - parseFloat(cs.paddingBottom) - parseFloat(cs.paddingTop); const aw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const nh = inner.current.offsetHeight; const z = Math.min(1, ah / nh, aw / w); setK(z); setH(nh * z); };
      f(); const ro = new ResizeObserver(f); ro.observe(inner.current); ro.observe(stage); return () => ro.disconnect();
    }, [on, w]);
    if (!on) return html`<div className="ob-wrap" style=${{ width: '100%' }}><div className="ob-anim">${children}</div></div>`;
    return html`<div ref=${outer} className="ob-fit" style=${{ width: w * k, height: h || 'auto' }}><div ref=${inner} className="ob-wrap" style=${{ width: w, transform: k < 1 ? `scale(${k})` : 'none' }}><div className="ob-anim">${children}</div></div></div>`;
  }

  /* ---------- sidebar ---------- */
  function Stepper({ at }) {
    return html`<div className="ob-steps" aria-label="Setup steps">
      <div className="ob-line" style=${{ bottom: 26 }}><i style=${{ height: (Math.min(at, 2) / 2) * 100 + '%' }}></i></div>
      ${STEPS.map(([t, d], i) => html`<div key=${i} className=${cx('ob-st', i < at && 'dn', i === at && 'on')} aria-current=${i === at ? 'step' : undefined}>
        <span className="n">${i < at ? ic('check', 14) : i + 1}</span><div>${t}${i === at && html`<small>${d}</small>`}</div></div>`)}
    </div>`;
  }
  function Msgs({ msgs, typing, chips, onAsk }) {
    const box = useRef();
    useEffect(() => { if (box.current) box.current.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
    const last = msgs[msgs.length - 1];
    return html`<div className="ob-msgs" ref=${box} aria-live="polite">${msgs.map((m) => html`<div key=${m.id} className=${cx('ob-bub', m.me && 'me')}>${m.me ? m.text.replace(/\n\[Attached: (.*)\]$/, ' 📎 $1') : rich(m.text)}</div>`)}
      ${typing && html`<div className="ob-bub ob-typing" aria-label="Flow AI is typing"><i></i><i></i><i></i></div>`}
      ${!typing && last && !last.me && chips.length > 0 && html`<div className="ob-chips">${chips.map((c) => html`<button type="button" key=${c} onClick=${() => onAsk(c)}>${c}</button>`)}</div>`}</div>`;
  }
  function AskForm({ onAsk, askRef, big, placeholder = 'Ask Flow anything…' }) {
    const [q, setQ] = useState(''); const tools = D.useChatTools(setQ);
    const ok = q.trim() || tools.files.length;
    const send = (e) => { e.preventDefault(); if (!ok) return; tools.stop(); const f = tools.files; onAsk((q.trim() || (f.length === 1 ? `Sent ${f[0].type === 'audio' ? 'a voice note' : f[0].name}` : `Sent ${f.length} files`)) + D.filesNote(f)); setQ(''); tools.clear(); };
    return html`<div className="ob-askw">${tools.tray}<form className=${big ? 'ob-big-ask' : 'ob-ask'} onSubmit=${send}>${big && html`<div className="ob-orb" style=${{ width: 32, height: 32 }}></div>`}<input ref=${askRef} value=${q} onInput=${(e) => setQ(e.target.value)} placeholder=${tools.rec ? 'Listening…' : placeholder} aria-label="Ask Flow AI" autoComplete="off" />${tools.clip}${tools.mic}
      <button type="submit" className="ob-send" disabled=${!ok} aria-label="Send" style=${big ? { width: 42, height: 42 } : null}>${ic('send', big ? 16 : 14)}</button></form></div>`;
  }
  function FlowCard({ msgs, typing, chips, onAsk, askRef, onExpand }) {
    return html`<section className="ob-flow" aria-label="Flow AI, optional help">
      <div className="ob-fh"><div className="ob-orb" style=${{ width: 42, height: 42 }}></div><div><b>Flow AI <${D.AiTag} /></b><small><i></i>Here to help, if you need it</small></div>
        ${onExpand && html`<button type="button" className="ob-fx" onClick=${onExpand} aria-label="Expand Flow AI" title="Expand">${ic('expand', 15)}</button>`}</div>
      <${Msgs} msgs=${msgs} typing=${typing} chips=${chips} onAsk=${onAsk} />
      <${AskForm} onAsk=${onAsk} askRef=${askRef} />
    </section>`;
  }
  function FlowBig({ msgs, typing, chips, onAsk, onMin, onFiles, onNote, step }) {
    const [note, setNote] = useState(''); const [over, setOver] = useState(false); const fr = useRef(); const askRef = useRef();
    useEffect(() => { const k = (e) => { if (e.key === 'Escape') onMin(); }; document.addEventListener('keydown', k); if (askRef.current) askRef.current.focus(); return () => document.removeEventListener('keydown', k); }, []);
    return html`<section className="ob-big" role="dialog" aria-label="Flow AI">
      <div className="ob-big-h"><div className="ob-orb" style=${{ width: 52, height: 52 }}></div><div><b>Flow AI <${D.AiTag} /></b><small><i></i>Here to help, if you need it · ${STEPS[Math.min(step, 2)][0]}</small></div>
        <button type="button" className="ob-fx" style=${{ width: 42, height: 42 }} onClick=${onMin} aria-label="Minimize Flow AI" title="Minimize">${ic('shrink', 17)}</button></div>
      <div className="ob-big-b">
        <div className="ob-pane"><h3>Chat with Flow</h3><${Msgs} msgs=${msgs} typing=${typing} chips=${chips} onAsk=${onAsk} /><${AskForm} big onAsk=${onAsk} askRef=${askRef} placeholder="Ask about setup, patients, or anything…" /></div>
        <div className="ob-pane"><h3>Share with Flow</h3>
          <div className=${cx('ob-drop2', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
            <span className="ob-ico" style=${{ background: 'var(--ob-gl)', color: 'var(--ob-g)' }}>${ic('clip', 17)}</span><div style=${{ flex: 1, minWidth: 0 }}><b style=${{ fontSize: 14, display: 'block' }}>Attach a file</b><small className="ob-sm">Patient list, export or register photo</small></div>
            <input ref=${fr} type="file" hidden accept=".csv,.xlsx,.xls,.pdf,image/*" onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} /><button type="button" className="ob-mini" onClick=${() => fr.current.click()}>Choose</button></div>
          <textarea className="ob-note" value=${note} onInput=${(e) => setNote(e.target.value)} placeholder="Paste anything for Flow: a patient list, notes, or a long question…" aria-label="Paste for Flow"></textarea>
          <button type="button" className="ob-btn ob-grn" style=${{ height: 42, marginTop: 10, fontSize: 13.5 }} disabled=${!note.trim()} onClick=${() => { onNote(note.trim()); setNote(''); }}>${ic('send', 14)}Send to Flow</button>
          <div className="ob-kicker">Try asking</div>
          <div className="ob-qs">${['What is Flow AI for?', 'How do I import a paper register?', 'A patient asks if root canal hurts. What do I say?', 'What happens after setup?'].map((q) => html`<button type="button" key=${q} onClick=${() => onAsk(q)}>${q}${ic('chevr', 14)}</button>`)}</div>
        </div>
      </div>
    </section>`;
  }

  /* camera scan of a paper register */
  function CamScan({ onDone, onClose, onUpload }) {
    const vid = useRef(); const stream = useRef(); const [shots, setShots] = useState([]); const [err, setErr] = useState(''); const [flash, setFlash] = useState(0); const [ready, setReady] = useState(false);
    useEffect(() => {
      let off = false;
      const md = navigator.mediaDevices;
      (md && md.getUserMedia ? md.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false }) : Promise.reject(new Error('none')))
        .then((s) => { if (off) { s.getTracks().forEach((t) => t.stop()); return; } stream.current = s; vid.current.srcObject = s; vid.current.play().catch(() => {}); setReady(true); })
        .catch((e) => setErr(e && e.name === 'NotAllowedError' ? 'Camera access was blocked. Allow the camera for this site in your browser, or upload photos instead.' : 'No camera was found on this device. Upload photos or PDFs instead.'));
      const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k);
      return () => { off = true; document.removeEventListener('keydown', k); if (stream.current) stream.current.getTracks().forEach((t) => t.stop()); };
    }, []);
    const snap = () => { const v = vid.current; if (!v || !v.videoWidth) return; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); setFlash((f) => f + 1);
      c.toBlob((b) => b && setShots((x) => [...x, { url: URL.createObjectURL(b), blob: b }]), 'image/jpeg', 0.86); };
    const done = () => onDone(shots.map((x, i) => new File([x.blob], `register-page-${i + 1}.jpg`, { type: 'image/jpeg' })));
    return html`<div className="ob-cam" onMouseDown=${(e) => e.target === e.currentTarget && onClose()}><div className="ob-cam-in" role="dialog" aria-label="Scan register pages">
      <div className="ob-row"><span className="ob-ico" style=${{ background: 'var(--ob-gl)', color: 'var(--ob-g)' }}>${ic('camera', 18)}</span><div style=${{ flex: 1 }}><b style=${{ fontSize: 17 }}>Scan register pages</b><div className="ob-sm">Fit one page inside the frame, then tap the button. Add as many pages as you need.</div></div>
        <button type="button" className="ob-fx" onClick=${onClose} aria-label="Close">${ic('x', 16)}</button></div>
      <div className="ob-cam-v">${err ? html`<div style=${{ padding: 24, textAlign: 'center', maxWidth: 360 }}>${ic('camera', 30)}<p style=${{ margin: '12px 0 16px', fontSize: 14, lineHeight: 1.5 }}>${err}</p><button type="button" className="ob-btn ob-wht ob-sbtn" style=${{ margin: '0 auto' }} onClick=${onUpload}>${ic('upload', 14)}Upload photos instead</button></div>`
        : html`<video ref=${vid} playsInline muted></video>${ready && html`<div className="ob-frame"><i></i><i></i><i></i><i></i></div>`}${!ready && html`<div style=${{ position: 'absolute' }}><span className="ob-spin" style=${{ width: 28, height: 28 }}></span></div>`}${flash > 0 && html`<div key=${flash} className="ob-flash"></div>`}`}</div>
      <div className="ob-row" style=${{ gap: 16 }}>
        <div className="ob-thumbs" style=${{ flex: 1 }}>${shots.length ? shots.map((x, i) => html`<img key=${i} src=${x.url} alt=${'Page ' + (i + 1)} />`) : html`<span className="ob-sm">Scanned pages appear here</span>`}</div>
        ${!err && html`<button type="button" className="ob-shot" onClick=${snap} disabled=${!ready} aria-label="Scan this page"><i></i></button>`}
        <div style=${{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="ob-btn ob-blk" style=${{ width: 'auto', padding: '0 9px 0 20px', height: 46 }} disabled=${!shots.length} onClick=${done}>Use ${shots.length || ''} page${shots.length === 1 ? '' : 's'}<span className="arr">${ic('arrow', 14)}</span></button></div>
      </div></div></div>`;
  }

  /* ---------- flow ---------- */
  function Onboarding({ mobile, onDone, preview, onLogin }) {
    const { s, set } = useStore();
    const DB = !preview && window.DFDB && window.DFDB.enabled ? window.DFDB : null;
    const canGoogle = !!(window.DFDB && window.DFDB.enabled);
    const clinic = s.clinic.name || 'SmileCore Dental Clinic';
    const short = clinic.replace(/\s*(Dental Clinic|Clinic)$/i, '');
    const fromGoogle = !!DB;
    const [scr, setScr] = useState(fromGoogle ? 'phone' : 'join');
    const [v, setV] = useState({ name: DB ? s.user.name || '' : '', phone: DB ? digits(s.user.phone || '').slice(-10) : '', pw: '', pw2: '', wa: true, google: fromGoogle, photo: DB ? s.user.photo || null : null });
    const [show1, setShow1] = useState(false); const [show2, setShow2] = useState(false); const [tried, setTried] = useState(false); const [busy, setBusy] = useState(false);
    const [imp, setImp] = useState({ method: 'app', file: null, n: 0, done: false, skipped: false, queued: false });
    const [link, setLink] = useState(''); const [linkErr, setLinkErr] = useState(''); const [over, setOver] = useState(false); const [cam, setCam] = useState(false);
    const [demo, setDemo] = useState({ doc: 'amr', time: 630 }); const [booked, setBooked] = useState(false);
    const [big, setBig] = useState(false); const [sheet, setSheet] = useState(false); const [peek, setPeek] = useState(null); const seen = useRef(0);
    const fileRef = useRef(); const scanRef = useRef(); const photoRef = useRef(); const fileObj = useRef(); const askRef = useRef(); const alive = useRef(true);
    useEffect(() => { try { localStorage.removeItem(GKEY); } catch (e) {} return () => { alive.current = false; }; }, []);

    /* Flow AI chat */
    const [msgs, setMsgs] = useState([]); const [typing, setTyping] = useState(false); const ids = useRef(0); const tq = useRef(); const hist = useRef([]);
    const add = (m) => { hist.current = [...hist.current, m].slice(-24); setMsgs((x) => [...x, { id: ++ids.current, ...m }].slice(-24)); };
    const flowSay = (text) => { clearTimeout(tq.current); setTyping(true); tq.current = setTimeout(() => { if (!alive.current) return; setTyping(false); add({ text }); }, Math.min(800, 250 + text.length * 3)); };
    const fn = first(v.name);
    const INTRO = {
      join: `Hi 👋 Welcome to **${short}**! ${INVITE.by.split(' ')[0]} already added your email and role. Add your name, number and a password, or use Google to skip typing.`,
      phone: `Signed in with Google ✓${fn ? ` Hi **${fn}**!` : ''} Add your mobile and I’ll message you when a doctor is running late or a patient arrives.`,
      import: `Nice work${fn ? ', ' + fn : ''}! Now let’s bring in the patients ${short} already sees. Most clinics pick **From another app**.`,
      importing: 'I’m matching each column and checking **duplicates by phone number**. Families who share a number stay linked.',
      demo: 'Last step! I picked **10:30 with Dr Amritha**. She’s free, and Anjali likes mornings.',
      review: `Everything’s ready${fn ? ', ' + fn : ''} 🎉 Have a look, then open your dashboard.`,
    };
    const CHIPS = {
      join: ['What is Flow AI?', 'Why do you need my number?', 'Is my data safe?'],
      phone: ['Will patients see it?', 'Why WhatsApp?', 'Wrong Google account?'],
      import: ['How do I scan a register?', 'Which files work?', 'What about duplicates?'],
      importing: ['How long does it take?', 'Add more later?', 'What if something’s wrong?'],
      demo: ['Is this booking real?', 'How do tokens work?', 'Pick another time'],
      review: ['What happens next?', 'How do I check in?', 'Change my details'],
    };
    useEffect(() => {
      if (INTRO[scr]) flowSay(INTRO[scr]);
      if (DB && STEP_OF[scr] > 0 && STEP_OF[scr] < 3) DB.setStep(STEP_OF[scr] + 1).catch(() => {});
    }, [scr]);
    const context = () => [
      `The user is a new receptionist doing first-time setup in DentFlow. Current screen: ${scr} (step ${Math.min(STEP_OF[scr], 2) + 1} of 3).`,
      `Clinic: ${clinic}, ${INVITE.place}. Invited by ${INVITE.by} (clinic manager). User name: ${v.name.trim() || 'not entered yet'}. Role: Receptionist (locked, from invite). Email: ${s.user.email} (locked; to change it, ask the manager).`,
      'Setup steps: 1) Join: name, mobile, password, optional photo, or Continue with Google. 2) Import patients: Scan & upload (scan paper register pages with the camera, or upload photos/PDFs), From another app (CSV/XLSX export from Practo, Dentrix, Excel), Paste a Google Sheets link, or our migration team moves it free within 1 working day. Duplicates are matched by phone; families sharing a number are linked. 3) First booking: a practice booking with sample patient Anjali Menon (not saved). Then a short setup animation, a review screen, and the dashboard.',
      'Doctors: Dr Amritha KV (general dentist, free now), Dr Arun Dev (surgeon, free from 11:00), Dr Rahul John (orthodontist, on leave today), Dr Priya Mohan (kids dentist, running 15 min late).',
      imp.done ? `Import result: ${imp.n} patients from ${imp.file}.` : '',
    ].join('\n');
    const ask = (q) => {
      add({ me: true, text: q }); setTyping(true); clearTimeout(tq.current);
      const messages = hist.current.slice(-12).map((m) => ({ role: m.me ? 'user' : 'assistant', content: m.text }));
      D.askFlow(messages, context()).then((t) => t, () => answer(q, scr)).then((t) => { if (!alive.current) return; setTyping(false); add({ text: t }); });
    };
    const help = () => { if (mobile) { if (askRef.current) askRef.current.focus(); } else setBig(true); };

    /* join */
    const pd = digits(v.phone);
    const errs = {
      name: !nameOk(v.name) && 'Enter your full name',
      phone: !phoneOk(v.phone) && (pd && !/^[6-9]/.test(pd) ? 'Indian mobile numbers start with 6, 7, 8 or 9' : 'Enter a 10-digit mobile number'),
      pw: v.pw.length < 8 && 'Use at least 8 characters',
      pw2: v.pw2 !== v.pw && 'Passwords don’t match',
    };
    const upd = (k) => (e) => { const val = k === 'phone' ? digits(e.target.value).slice(0, 10) : e.target.value; setV((x) => ({ ...x, [k]: val })); };
    const pickPhoto = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      if (!/^image\//.test(f.type)) { flowSay('That file isn’t a photo. Pick a **JPG or PNG**.'); return; }
      if (f.size > 5e6) { flowSay('That photo is over **5 MB**. Pick a smaller one.'); return; }
      const r = new FileReader(); r.onload = () => setV((x) => ({ ...x, photo: r.result })); r.readAsDataURL(f);
    };
    const saveUser = () => {
      const name = v.name.trim();
      set((x) => ({ ...x, user: { ...x.user, name, phone: v.phone, photo: v.photo || null } }));
      if (DB) DB.saveProfile({ name, phone: v.phone, photo: v.photo, step: 2 }).then((p) => { if (p && p.avatar_url) set((x) => ({ ...x, user: { ...x.user, photo: p.avatar_url } })); }).catch((e) => flowSay(`I couldn’t save your profile: ${DB.friendly(e)}`));
    };
    const create = (e) => {
      e.preventDefault(); setTried(true);
      if (errs.name || errs.phone || errs.pw || errs.pw2) { flowSay(errs.name ? 'Add your **full name** first.' : errs.phone ? `${errs.phone}.` : errs.pw ? 'Your password needs at least **8 characters**.' : 'The two passwords **don’t match** yet.'); return; }
      saveUser(); keepAcct(s.user.email, v.pw); setV((x) => ({ ...x, google: false })); setTried(false); setScr('import');
    };
    const google = () => {
      if (canGoogle) {
        setBusy(true); try { localStorage.setItem(GKEY, '1'); } catch (e) {}
        window.DFDB.auth.google().catch((e) => { setBusy(false); flowSay(`Google sign-in didn’t start: ${window.DFDB.friendly(e)}`); });
        return;
      }
      setV((x) => ({ ...x, google: true, name: x.name || s.user.name || '' })); setTried(false); setScr('phone');
    };
    const leaveGoogle = () => { if (DB) DB.auth.signOut().catch(() => {}); setV((x) => ({ ...x, google: false, name: '', photo: null })); setTried(false); setScr('join'); };
    const savePhone = (e) => { e.preventDefault(); setTried(true); if (errs.name || errs.phone || errs.pw || errs.pw2) { flowSay(errs.name ? 'Add your **full name** first.' : errs.phone ? `${errs.phone}.` : errs.pw ? 'Set a password with at least **8 characters**, so you can also sign in with your email.' : 'The two passwords **don’t match** yet.'); return; }
      saveUser(); keepAcct(s.user.email, v.pw); if (DB) DB.auth.newPassword(v.pw).catch((er) => flowSay(`I couldn’t save your password: ${DB.friendly(er)}`)); setTried(false); setScr('import'); };

    /* import */
    const method = METHODS.find((m) => m.id === imp.method);
    const pick = (id) => { setImp((x) => ({ ...x, method: id })); setLinkErr(''); };
    const startImport = (file, sample, mth) => {
      const m = mth || imp.method;
      const n = sample ? 248 : m === 'scan' ? 61 : m === 'link' ? 132 : 248;
      setImp((x) => ({ ...x, method: m, file, n, done: false, skipped: false, queued: false, sample }));
      setScr('importing');
      /* a real CSV goes straight into the clinic's patient list (duplicates by phone are skipped) */
      const fo = fileObj.current;
      if (!sample && m !== 'link' && fo && /\.csv$/i.test(fo.name) && window.DFDB && window.DFDB.toPatients) fo.text().then((t) => { const { rows } = window.DFDB.toPatients(t); if (!rows.length || !alive.current) return;
        set((x) => { const n = JSON.parse(JSON.stringify(x)); const known = new Set(n.patients.map((p) => String(p.phone || '').replace(/\D/g, '').slice(-10)).filter(Boolean)); let k = 0;
          rows.forEach((r) => { if (r.phone && known.has(r.phone)) return; known.add(r.phone); window.DFL.ops.createPatient(n, { name: r.name, phone: r.phone || '', age: r.age || '', gender: r.gender || '', source: 'Import' }); k++; });
          setImp((y) => ({ ...y, n: k })); return n; }); }).catch(() => {});
      if (DB && !sample) {
        const job = m === 'link' ? DB.importLink(file) : DB.importFile(m, fileObj.current);
        job.then((r) => alive.current && setImp((x) => ({ ...x, n: r && r.n ? r.n : x.n, queued: !!(r && r.queued) }))).catch(() => {});
      }
    };
    const onFiles = (list, mth) => { if (!list || !list.length) return; fileObj.current = list[0]; startImport(list.length > 1 ? `${list.length} files` : list[0].name, false, mth); };
    const onScanned = (files) => { setCam(false); fileObj.current = files[0]; startImport(`${files.length} scanned page${files.length > 1 ? 's' : ''}`, false, 'scan'); };
    const onLink = (e) => { e.preventDefault(); if (!/^https?:\/\/(docs|drive)\.google\.com\//.test(link.trim())) { setLinkErr('Paste a link that starts with https://docs.google.com'); return; } setLinkErr(''); startImport(link.trim()); };
    const team = () => { if (DB) DB.requestTeam().catch(() => {}); setImp((x) => ({ ...x, file: 'Migration request', n: 0, done: true, queued: true, skipped: false })); setScr('demo'); };
    const tImp = useClock(scr === 'importing', 4.9);
    useEffect(() => { if (scr === 'importing' && tImp >= 4.6 && !imp.done) { setImp((x) => ({ ...x, done: true })); flowSay(`🎉 Found **${imp.n} patients**. 3 share a phone number, so I linked them as family. **1** needs a quick check later.`); } }, [tImp, scr]);
    /* files shared in the big Flow panel */
    const shareFiles = (list) => { if (!list || !list.length) return; const f = list[0]; add({ me: true, text: `📎 ${f.name}` });
      if (scr === 'import' || scr === 'importing') { const m = /\.(csv|xlsx?|)$/i.test(f.name) ? 'app' : 'scan'; setBig(false); fileObj.current = f; startImport(f.name, false, m); flowSay(`Got **${f.name}**. Importing it now.`); }
      else { fileObj.current = f; flowSay(`Got **${f.name}** ✓ I’ll use it when we reach **Import patients**.`); } };
    const shareNote = (t) => ask(t);

    /* first booking (practice) */
    const doc = DOCS.find((d) => d.id === demo.doc);
    const slotFree = (d, m) => !d.off && m >= d.from;
    const bestOf = (d) => SLOTS.find((m) => slotFree(d, m));
    const pickDoc = (d) => { const best = bestOf(d); setDemo({ doc: d.id, time: best }); flowSay(`**${d.short}** it is. The earliest free slot is **${tfull(best)}**, so I picked that.`); };
    const book = () => { setBooked(true); if (DB) DB.saveDemo({ patient: 'Anjali Menon', doctor: doc.name, minutes: demo.time }).catch(() => {}); setBig(false); setScr('setup'); };
    const tSet = useClock(scr === 'setup', 5.4);
    useEffect(() => { if (scr === 'setup' && tSet >= 5.3) setScr('review'); }, [tSet, scr]);

    const at = STEP_OF[scr];
    const chips = CHIPS[scr] || [];
    const flow = html`<${FlowCard} msgs=${msgs} typing=${typing} chips=${chips} onAsk=${ask} askRef=${askRef} onExpand=${mobile ? null : () => setBig(true)} />`;
    const flowMsgs = msgs.filter((m) => !m.me); const unread = sheet ? 0 : Math.max(0, flowMsgs.length - seen.current);
    useEffect(() => { if (!mobile) return; if (sheet) { seen.current = flowMsgs.length; return; } }, [flowMsgs.length, sheet, mobile]);
    const top = mobile ? html`<div className="ob-tb"><${D.Logo} size=${22} /><button type="button" className="ob-mflo" onClick=${() => { setSheet(true); setPeek(null); }} aria-label="Open Flow AI"><span className="ob-orb" style=${{ width: 26, height: 26 }}></span><b>Flow</b>${unread > 0 && html`<i>${unread}</i>`}</button></div>${at < 3 && html`<div className="ob-mprog">${[0, 1, 2].map((i) => html`<span key=${i} className=${cx(i <= at && 'on')}></span>`)}<em>Step ${at + 1} of 3 · ${['Join', 'Patients', 'First booking'][at]}</em></div>`}` : html`<div className="ob-tb">${mobile && html`<${D.Logo} size=${22} />`}${at < 3 && html`<div className="ob-prog" style=${mobile ? { marginLeft: 'auto' } : null}>${[0, 1, 2].map((i) => html`<i key=${i} className=${cx(i <= at && 'f')}></i>`)}</div><span className="t">Step ${at + 1} of 3</span>`}
      <button type="button" className="ob-pill" onClick=${help}>${ic('help', 16)}Need help?</button>
      ${mobile && html`<button type="button" className="ob-mflo" onClick=${() => { setSheet(true); setPeek(null); }} aria-label="Open Flow AI"><span className="ob-orb" style=${{ width: 30, height: 30 }}></span><b>Flow</b>${unread > 0 && html`<i>${unread}</i>`}</button>`}</div>`;
    const page = (w, body) => html`<div className="ob-main">${top}<div className="ob-stage"><${Fit} key=${scr} w=${w} on=${!mobile}>${body}</${Fit}></div></div>`;
    const err = (k) => tried && errs[k];
    const foot = (onBack, cta, ok, onGo, onSkip) => mobile ? html`${onSkip && html`<div className="ob-mskip"><button type="button" className="ob-skip" onClick=${onSkip}>Skip for now</button></div>`}<div className="ob-foot"><button type="button" className="ob-btn ob-wht ob-rback" aria-label="Back" onClick=${onBack}>${ic('back', 20)}</button><button type="button" className="ob-btn ob-blk" disabled=${!ok} onClick=${onGo}>${cta}<span className="arr">${ic('arrow', 14)}</span></button></div>` : html`<div className="ob-foot"><button type="button" className="ob-btn ob-wht" onClick=${onBack}>${ic('back', 15)}Back</button>
      ${onSkip && html`<button type="button" className="ob-skip" onClick=${onSkip}>Skip for now</button>`}<div style=${{ flex: 1 }}></div>
      <button type="button" className="ob-btn ob-blk" disabled=${!ok} onClick=${onGo}>${cta}<span className="arr">${ic('arrow', 14)}</span></button></div>`;
    const phoneInput = (auto) => html`<div className=${cx('ob-inp', err('phone') && 'bad')}><span className="ob-cc">+91 ${ic('chevd', 13)}</span><input value=${spaced(pd)} onInput=${upd('phone')} placeholder="Enter your mobile number" inputMode="tel" autoComplete="tel-national" autoFocus=${auto} aria-label="Mobile number" /></div>${err('phone') && html`<span className="ob-err">${errs.phone}</span>`}`;
    const photoRow = (googleNote) => html`<div className="ob-photo">
      <button type="button" className=${cx('ob-pic', !v.photo && 'empty')} onClick=${() => photoRef.current.click()} aria-label=${v.photo ? 'Change profile photo' : 'Add profile photo'}>${v.photo ? html`<img src=${v.photo} alt="" />` : ic('user', 24)}<span className="cam">${ic('camera', 12)}</span></button>
      <div style=${{ flex: 1, minWidth: 0 }}><b>${v.photo ? 'Profile photo' : 'Add a profile photo'}</b><small>${googleNote && v.photo ? 'From your Google account · you can change it' : 'Optional · doctors see it next to your bookings'}</small></div>
      <input ref=${photoRef} type="file" accept="image/*" hidden onChange=${pickPhoto} />
      <button type="button" className="ob-mini" onClick=${() => photoRef.current.click()}>${ic('upload', 13)}${v.photo ? 'Change' : 'Upload'}</button>
      ${v.photo && html`<button type="button" className="ob-mini" onClick=${() => setV((x) => ({ ...x, photo: null }))} aria-label="Remove photo">${ic('x', 13)}</button>`}</div>`;
    const locked = html`<div className="ob-g2" style=${{ marginTop: 16 }}>
      <div><div className="ob-lab">Email<span>${ic('lock', 12)}From invite</span></div><div className="ob-lf" aria-disabled="true" title="Set by your clinic manager"><span>${s.user.email}</span>${ic('lock', 14)}</div></div>
      <div><div className="ob-lab">Role<span>${ic('lock', 12)}From invite</span></div><div className="ob-lf" aria-disabled="true" title="Set by your clinic manager"><span>${s.user.role || 'Receptionist'}</span>${ic('lock', 14)}</div></div></div>`;
    const pwField = (k, label, ph, shown, toggle, extra) => html`<label><div className="ob-lab">${label}${extra}</div><div className=${cx('ob-inp', err(k) && 'bad')}><input type=${shown ? 'text' : 'password'} value=${v[k]} onInput=${upd(k)} placeholder=${ph} autoComplete="new-password" /><button type="button" className="eye" aria-label=${shown ? 'Hide password' : 'Show password'} aria-pressed=${shown} onClick=${toggle}>${ic(shown ? 'eyeoff' : 'eye', 17)}</button></div>${err(k) && html`<span className="ob-err">${errs[k]}</span>`}</label>`;

    let body;
    if (scr === 'join' && mobile) body = page(660, html`
      <span className="ob-badge"><span className="ob-ini">${INVITE.ini}</span>${INVITE.by} invited you</span>
      <div className="ob-mjh"><div className="grow"><h1>Join <em>${short}</em></h1><div className="ob-sub">Set up your login for the front desk.</div></div>
        <button type="button" className=${cx('ob-mpic', v.photo && 'has')} onClick=${() => photoRef.current.click()} aria-label=${v.photo ? 'Change profile photo' : 'Add profile photo (optional)'}>${v.photo ? html`<img src=${v.photo} alt="" />` : ic('camera', 20)}<i>${ic(v.photo ? 'edit' : 'plus', 11)}</i></button>
        <input ref=${photoRef} type="file" accept="image/*" hidden onChange=${pickPhoto} /></div>
      <form className="ob-mform" onSubmit=${create} noValidate>
        <button type="button" className="ob-btn ob-wht ob-gbtn" onClick=${google} disabled=${busy}>${busy ? html`<span className="ob-spin"></span>Opening Google…` : html`${G(18)}Continue with Google`}</button>
        <div className="ob-or">or set a password</div>
        <label><div className="ob-lab">Full name${nameOk(v.name) && html`<span className="ok">${ic('check', 12)}</span>`}</div><div className=${cx('ob-inp', err('name') && 'bad')}><input value=${v.name} onInput=${upd('name')} placeholder="Enter your full name" autoComplete="name" /></div>${err('name') && html`<span className="ob-err">${errs.name}</span>`}</label>
        <div><label><div className="ob-lab">Mobile number${phoneOk(v.phone) && html`<span className="ok">${ic('check', 12)}</span>`}</div>${phoneInput(false)}</label>
          <button type="button" className=${cx('ob-check', v.wa && 'on')} aria-pressed=${v.wa} onClick=${() => setV((x) => ({ ...x, wa: !x.wa }))}><span>${v.wa && ic('check', 12)}</span>This number is on WhatsApp</button></div>
        <div className="ob-mpw">
          ${pwField('pw', 'Password', '8+ characters', show1, () => setShow1(!show1), v.pw && html`<span className=${v.pw.length >= 8 ? 'ok' : ''}>${v.pw.length >= 8 ? ic('check', 12) : `${v.pw.length}/8`}</span>`)}
          ${pwField('pw2', 'Confirm', 'Type it again', show2, () => setShow2(!show2), v.pw2 && (v.pw2 === v.pw ? html`<span className="ok">${ic('check', 12)}</span>` : html`<span className="bad">No match</span>`))}
        </div>
        <div className="ob-mlock" title="Set by your clinic manager">${ic('lock', 13)}<span>${s.user.email} · ${s.user.role || 'Receptionist'}</span><em>From invite</em></div>
        <div className="ob-fine ob-have">Already joined? <button type="button" className="ob-link" onClick=${onLogin || google} disabled=${busy}>Sign in</button></div>
        <div className="ob-foot"><button type="submit" className="ob-btn ob-blk">Create account<span className="arr">${ic('arrow', 14)}</span></button></div>
      </form>`);

    else     if (scr === 'join') body = page(660, html`
      <span className="ob-badge"><span className="ob-ini">${INVITE.ini}</span><b>${INVITE.by}</b> · ${INVITE.byRole} invited you</span>
      <h1>Join <em>${short}</em>${clinic.slice(short.length)}</h1><div className="ob-sub">${INVITE.place} · Set up your login to start at the front desk.</div>
      <form className="ob-card" onSubmit=${create} noValidate>
        ${photoRow(false)}
        <div className="ob-g2">
          <label><div className="ob-lab">Full name${nameOk(v.name) && html`<span className="ok">${ic('check', 12)}</span>`}</div><div className=${cx('ob-inp', err('name') && 'bad')}><input value=${v.name} onInput=${upd('name')} placeholder="Enter your full name" autoComplete="name" autoFocus=${!mobile} /></div>${err('name') && html`<span className="ob-err">${errs.name}</span>`}</label>
          <label><div className="ob-lab">Mobile number${phoneOk(v.phone) && html`<span className="ok">${ic('check', 12)}</span>`}</div>${phoneInput(false)}</label>
        </div>
        <div className="ob-g2" style=${{ marginTop: 16 }}>
          ${pwField('pw', 'Create password', 'At least 8 characters', show1, () => setShow1(!show1), v.pw && html`<span className=${v.pw.length >= 8 ? 'ok' : ''}>${v.pw.length >= 8 ? ic('check', 12) : `${v.pw.length}/8`}</span>`)}
          ${pwField('pw2', 'Confirm password', 'Type it again', show2, () => setShow2(!show2), v.pw2 && (v.pw2 === v.pw ? html`<span className="ok">${ic('check', 12)}Matches</span>` : html`<span className="bad">Doesn’t match</span>`))}
        </div>
        ${mobile ? html`<div className="ob-lf" style=${{ marginTop: 14 }} aria-disabled="true" title="Set by your clinic manager"><span style=${{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>${s.user.email} · ${s.user.role || 'Receptionist'}</span>${ic('lock', 14)}</div>` : locked}
        <button type="submit" className="ob-btn ob-blk" style=${{ marginTop: 22 }}>Create account<span className="arr">${ic('arrow', 14)}</span></button>
        <div className="ob-or">or</div>
        <button type="button" className="ob-btn ob-wht" onClick=${google} disabled=${busy}>${busy ? html`<span className="ob-spin"></span>Opening Google…` : html`${G(19)}Continue with Google`}</button>
      </form>
      <div className="ob-fine ob-have">Already joined? <button type="button" className="ob-link" onClick=${onLogin || google} disabled=${busy}>Sign in</button></div>
      <div className="ob-fine">Invite valid for 7 days · By continuing you agree to the Terms and Privacy Policy.</div>`);

    else if (scr === 'phone') body = page(620, html`
      <button type="button" className="ob-backlink" onClick=${leaveGoogle}>${ic('back', 15)}Back</button><br />
      <span className="ob-badge"><span className="gd">${G(12)}</span>Signed in with Google</span>
      <h1>How can the clinic <em>reach you?</em></h1><div className="ob-sub">Add your mobile number for shift updates and WhatsApp alerts.</div>
      <form className="ob-card" onSubmit=${savePhone} noValidate>
        ${photoRow(true)}
        <div className="ob-row ob-box" style=${{ padding: '12px 14px' }}><span style=${{ flex: 1, minWidth: 0 }}><label><div className="ob-lab" style=${{ marginBottom: 6 }}>Full name</div><div className=${cx('ob-inp', err('name') && 'bad')} style=${{ height: 44 }}><input value=${v.name} onInput=${upd('name')} placeholder="Enter your full name" autoComplete="name" /></div></label></span></div>
        <div className="ob-lf" style=${{ marginTop: 12 }} aria-disabled="true" title="Email and role are set by your clinic manager">${G(14)}<span>${s.user.email} · ${s.user.role || 'Receptionist'}</span>${ic('lock', 14)}</div>
        <label><div className="ob-lab" style=${{ marginTop: 20 }}>Mobile number${phoneOk(v.phone) && html`<span className="ok">${ic('check', 12)}Looks good</span>`}</div>${phoneInput(!mobile)}</label>
        <button type="button" className=${cx('ob-check', v.wa && 'on')} aria-pressed=${v.wa} onClick=${() => setV((x) => ({ ...x, wa: !x.wa }))}><span>${v.wa && ic('check', 12)}</span>This number is on WhatsApp</button>
        <div className="ob-lab" style=${{ marginTop: 20, marginBottom: 0 }}>Set a password<span>For signing in with your email too</span></div>
        <div className="ob-g2" style=${{ marginTop: 8 }}>
          ${pwField('pw', 'Password', 'At least 8 characters', show1, () => setShow1(!show1), v.pw && html`<span className=${v.pw.length >= 8 ? 'ok' : ''}>${v.pw.length >= 8 ? ic('check', 12) : `${v.pw.length}/8`}</span>`)}
          ${pwField('pw2', 'Confirm password', 'Type it again', show2, () => setShow2(!show2), v.pw2 && (v.pw2 === v.pw ? html`<span className="ok">${ic('check', 12)}Matches</span>` : html`<span className="bad">Doesn’t match</span>`))}
        </div>
        <button type="submit" className="ob-btn ob-blk" style=${{ marginTop: 22 }}>Save and continue<span className="arr">${ic('arrow', 14)}</span></button>
      </form>
      <div className="ob-fine">Not you? <button type="button" className="ob-link" onClick=${google}>Use another Google account</button> · <button type="button" className="ob-link" onClick=${leaveGoogle}>Use a password instead</button></div>`);

    else if (scr === 'import') body = page(680, html`
      <h1 style=${{ marginTop: 0 }}>Bring in your <em>existing patients</em></h1><div className="ob-sub">So search finds them from day one. You can always add more later.</div>
      <div className="ob-card">
        <div className="ob-opts" role="radiogroup" aria-label="How to import">${METHODS.map((m) => html`<button type="button" role="radio" aria-checked=${imp.method === m.id} key=${m.id} className=${cx('ob-opt', imp.method === m.id && 'on')} onClick=${() => pick(m.id)}>
          <div className="ob-row" style=${{ justifyContent: 'space-between' }}><span className="ob-ico">${ic(m.icon, 17)}</span>${m.pop && html`<span className="ob-tag t-g">Popular</span>`}</div><b>${m.t}</b><p>${m.d}</p><em>${m.f}</em></button>`)}</div>
        ${imp.method === 'scan' ? html`<div className="ob-scan" key="scan"><span className="ti">${ic('camera', 22)}</span><div style=${{ flex: 1, minWidth: 0 }}><b>Scan your paper register</b><div className="ob-sm" style=${{ marginTop: 2 }}>Use the camera page by page, or upload photos and PDFs you already have.</div></div>
            <input ref=${scanRef} type="file" hidden accept=${method.accept} multiple onChange=${(e) => { onFiles(e.target.files, 'scan'); e.target.value = ''; }} />
            <button type="button" className="ob-btn ob-wht ob-sbtn" onClick=${() => scanRef.current.click()}>${ic('upload', 14)}Upload</button>
            <button type="button" className="ob-btn ob-grn ob-sbtn" onClick=${() => setCam(true)}>${ic('camera', 15)}Scan with camera</button></div>`
        : imp.method === 'link' ? html`<form onSubmit=${onLink} key="link"><div className="ob-drop"><span className="ti">${ic('link', 22)}</span><div style=${{ flex: 1, minWidth: 0 }}><b>Paste your Google Sheets link</b><div className=${cx('ob-inp', linkErr && 'bad')} style=${{ marginTop: 10, height: 46 }}><input value=${link} onInput=${(e) => setLink(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" aria-label="Google Sheets link" /></div>${linkErr && html`<span className="ob-err">${linkErr}</span>`}</div><button type="submit" className="ob-btn ob-wht ob-sbtn">Check link</button></div></form>`
          : html`<div key="app" className=${cx('ob-drop', over && 'over')} onDragOver=${(e) => { e.preventDefault(); setOver(true); }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
            <span className="ti">${ic('upload', 22)}</span><div style=${{ flex: 1 }}><b>Drop your export file here</b><div className="ob-sm" style=${{ marginTop: 2 }}>From Practo, Dentrix, Excel or any clinic app</div></div>
            <input ref=${fileRef} type="file" hidden accept=${method.accept} onChange=${(e) => { onFiles(e.target.files); e.target.value = ''; }} />
            <button type="button" className="ob-btn ob-wht ob-sbtn" onClick=${() => fileRef.current.click()}>Choose file</button></div>`}
        <div className="ob-row" style=${{ gap: 6, marginTop: 12, fontSize: 12.5, fontWeight: 600, color: 'var(--ob-mu)', flexWrap: 'wrap' }}>${ic('spark', 13, '#2D9F54')}No file handy? <button type="button" className="ob-link" onClick=${() => startImport('sample-patients.csv', true, 'app')}>Try a sample</button><span>·</span><button type="button" className="ob-link" onClick=${team}>Let our team move it for free</button></div>
      </div>
      ${foot(() => setScr(v.google ? 'phone' : 'join'), 'Continue', imp.done, () => setScr('demo'), () => { setImp((x) => ({ ...x, skipped: true, done: false })); setScr('demo'); })}`);

    else if (scr === 'importing') {
      const t = tImp; const pct = clamp(0, 4.4, t); const n = Math.round(clamp(0.3, 4.4, t) * imp.n);
      const stages = [[imp.method === 'scan' ? 'Reading the pages' : 'Reading the file', 0, 1.1], ['Matching columns', 1.1, 2.2], ['Checking duplicates', 2.2, 3.4], ['Linking families', 3.4, 4.4]];
      const R = 56, C = 2 * Math.PI * R;
      body = page(640, html`
        <h1 style=${{ marginTop: 0 }}>${imp.done ? html`Your patients are <em>in</em>` : html`Bringing in your <em>patients</em>`}</h1><div className="ob-sub">${imp.done ? 'Have a quick look, then try your first booking.' : 'Hang on a few seconds while Flow AI reads your file.'}</div>
        <div className="ob-card ob-keep">
          <div className="ob-row ob-box" style=${{ padding: '10px 14px', borderRadius: 18 }}><span style=${{ width: 36, height: 42, borderRadius: 9, background: '#fff', border: '1px solid var(--ob-ln)', position: 'relative', overflow: 'hidden', flex: 'none' }}>${[9, 15, 21, 27, 33].map((y) => html`<i key=${y} style=${{ position: 'absolute', left: 7, right: 9, top: y, height: 2, borderRadius: 1, background: '#D5DED3' }}></i>`)}${!imp.done && html`<i style=${{ position: 'absolute', left: 0, right: 0, top: 4 + ((t * 34) % 34), height: 2, background: 'var(--ob-g)', boxShadow: '0 0 8px 2px rgba(45,159,84,.45)' }}></i>`}</span>
            <div style=${{ flex: 1, minWidth: 0 }}><b style=${{ fontSize: 14, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>${imp.file}</b><div className="ob-sm">${imp.sample ? 'Sample file' : method.t}</div></div><span className="ob-tag t-g">${ic('upload', 11)}Uploaded</span></div>
          ${mobile && html`<div className="ob-mcount"><div className="ob-row"><b>${n}</b><span>${imp.done ? 'patients found' : `of about ${imp.n} found`}</span></div><div className="ob-mbar"><i style=${{ width: Math.round(pct * 100) + '%' }}></i></div></div>`}
          <div className="ob-row" style=${{ gap: mobile ? 16 : 32, marginTop: 20, flexWrap: 'nowrap' }}>
            <div className="ob-ring" style=${{ position: 'relative', width: 132, height: 132, flex: 'none' }}><svg width="132" height="132" style=${{ transform: 'rotate(-90deg)' }}><defs><linearGradient id="obrg"><stop offset="0" stopColor="#8BD45E" /><stop offset="1" stopColor="#1F8E45" /></linearGradient></defs><circle cx="66" cy="66" r=${R} fill="none" stroke="#E6EEE4" strokeWidth="10" /><circle cx="66" cy="66" r=${R} fill="none" stroke="url(#obrg)" strokeWidth="10" strokeLinecap="round" strokeDasharray=${C} strokeDashoffset=${C * (1 - pct)} /></svg>
              <div style=${{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', alignContent: 'center', textAlign: 'center' }}><div style=${{ fontSize: 32, fontWeight: 300, letterSpacing: -1.2, lineHeight: 1 }}>${n}</div><div className="ob-sm" style=${{ fontWeight: 600, marginTop: 4 }}>patients found</div></div></div>
            <div style=${{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>${stages.map(([lbl, a, b]) => { const d = t >= b, on = t >= a && !d; return html`<div key=${lbl} className="ob-row" style=${{ gap: 10, fontSize: 14, fontWeight: 600, color: d ? 'var(--ob-tx)' : on ? '#121512' : 'var(--ob-mu2)' }}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${lbl}${on && html`<span className="ob-sm ob-work" style=${{ marginLeft: 'auto' }}>working…</span>`}</div>`; })}</div>
          </div>
          <div className="ob-imp-rows" style=${{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>${SAMPLE_ROWS.map(([nm, tr], i) => { const o = clamp(0.7 + i * 0.8, 1.1 + i * 0.8, t); return html`<div key=${nm} className="ob-prow" style=${{ opacity: o, transform: `translateY(${(1 - o) * 8}px)` }}><${Avatar} name=${nm} size=${28} /><b style=${{ fontSize: 13, flex: 1 }}>${nm}</b><span className="ob-tag t-g">${tr}</span></div>`; })}</div>
          <div className="ob-row" style=${{ gap: 6, marginTop: 14, flexWrap: 'wrap', minHeight: 24, opacity: imp.done ? 1 : 0, transition: 'opacity .4s' }}><span className="ob-tag t-g"><i></i>${imp.n} patients ready</span><span className="ob-tag t-g"><i></i>3 families linked</span><span className="ob-tag t-a"><i></i>1 to check later</span></div>
        </div>
        ${mobile && html`<div className="ob-mtip">${ic('spark', 15)}<span>Families who share one phone number stay linked.</span></div>`}
        ${foot(() => setScr('import'), 'Continue', imp.done, () => setScr('demo'))}`);
    }

    else if (scr === 'demo') body = page(720, html`
      <span className="ob-badge"><span className="gd">${ic('spark', 12)}</span>Practice run · nothing gets saved</span>
      <h1>Book your <em>first appointment</em></h1><div className="ob-sub">Try the booking flow with a sample patient before real ones walk in.</div>
      <div className="ob-card">
        <div className="ob-row ob-box"><${Avatar} name="Anjali Menon" size=${44} /><div style=${{ flex: 1 }}><div style=${{ fontSize: 15.5, fontWeight: 700 }}>Anjali Menon</div><div className="ob-sm" style=${{ marginTop: 2 }}>34 yrs · Toothache, lower left</div></div><span className="ob-tag t-a">Sample patient</span></div>
        <div className="ob-lab" style=${{ marginTop: 20 }}>Doctor</div>
        <div className="ob-docs" style=${{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }} role="radiogroup" aria-label="Doctor">${DOCS.map((d) => html`<button type="button" role="radio" aria-checked=${demo.doc === d.id} key=${d.id} disabled=${d.off} className=${cx('ob-doc', demo.doc === d.id && 'on')} onClick=${() => pickDoc(d)}>
          <${Avatar} name=${d.name} size=${46} /><b>${d.short}</b><small style=${{ color: d.tone === 'g' ? 'var(--ob-g)' : d.tone === 'r' ? 'var(--ob-red)' : 'var(--ob-mu)' }}>${d.st}</small></button>`)}</div>
        <div className="ob-lab" style=${{ marginTop: 20 }}>Time<span>Today</span></div>
        <div className="ob-slots" style=${{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10 }}>${SLOTS.map((m) => html`<button type="button" key=${m} className=${cx('ob-slot', demo.time === m && 'on')} disabled=${!slotFree(doc, m)} aria-pressed=${demo.time === m} onClick=${() => setDemo((x) => ({ ...x, time: m }))}>${tlabel(m)}</button>`)}</div>
        <div className="ob-hint"><span>${ic('spark', 10)}</span>Flow AI suggests ${tfull(bestOf(doc))}, ${doc.short} is free</div>
      </div>
      ${foot(() => setScr(imp.done && !imp.queued ? 'importing' : 'import'), 'Book appointment', !!demo.time, book)}`);

    else if (scr === 'setup') {
      const t = tSet; const pct = Math.round(clamp(0, 4.6, t) * 100); const rot = t * 18; const pulse = 1 + 0.06 * Math.sin(t * 3);
      const pts = imp.done && !imp.queued ? `${imp.n} patients` : 'Patients';
      const chipsO = [[0, html`<${Avatar} name=${v.name || s.user.name} photo=${v.photo} size=${28} />`, v.name.trim() || 'You', true], [60, ic('users', 14, '#2D9F54'), pts], [120, html`<${Avatar} name="Dr Amritha KV" size=${28} />`, 'Dr Amritha', true], [180, ic('cal', 14, '#2D9F54'), 'Calendar'], [240, ic('wa', 14, '#2D9F54'), 'WhatsApp'], [300, ic('tooth', 14, '#2D9F54'), short]];
      const items = [['Your profile', 0, 1.2], [pts, 1.2, 2.4], ['Doctors’ calendars', 2.4, 3.6], ['WhatsApp reminders', 3.6, 4.6]];
      body = mobile ? html`<div className="ob-msetup" role="status" aria-label="Setting up your front desk"><${D.Logo} size=${22} /><div className="ob-msc">
          <div className="ob-mrings"><span></span><span></span><div className="ob-orb" style=${{ width: 88, height: 88, transform: `scale(${pulse})` }}></div></div>
          <h1>Setting up your front desk</h1><div className="ob-sub">Putting together what you added.</div>
          <div className="ob-mbar" style=${{ marginTop: 24 }}><i style=${{ width: pct / 4.6 + '%' }}></i></div>
          <div className="ob-mst">${items.map(([lbl, a, b]) => { const d = t >= b, on = t >= a && !d; return html`<div key=${lbl} className=${cx('ob-row', !d && !on && 'todo')}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${lbl}</div>`; })}</div></div></div>`
        : html`<div className="ob-full" role="status" aria-label="Setting up your front desk"><${D.Logo} size=${mobile ? 22 : 28} /><${Fit} w=${mobile ? 470 : 640} on=${true}><div style=${{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0' }}>
        <div style=${{ position: 'relative', width: 440, height: 440, display: 'grid', placeItems: 'center', flex: 'none' }}>
          ${[0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return html`<div key=${i} style=${{ position: 'absolute', width: 150 + ph * 290, height: 150 + ph * 290, borderRadius: '50%', border: `1.5px solid rgba(45,159,84,${0.35 * (1 - ph)})` }}></div>`; })}
          <div style=${{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', border: '1.5px dashed #C5E0B6', transform: `rotate(${rot}deg)` }}></div>
          <div style=${{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,231,109,.5),rgba(168,231,109,0) 70%)', transform: `scale(${pulse * 1.3})` }}></div>
          <div className="ob-orb" style=${{ width: 124, height: 124, transform: `scale(${pulse}) translateY(${Math.sin(t * 2) * 4}px)` }}></div>
          ${chipsO.map(([a, icon, label, img], i) => { const ang = ((a + rot) * Math.PI) / 180, x = Math.cos(ang) * 170, y = Math.sin(ang) * 170, o = clamp(i * 0.35, i * 0.35 + 0.4, t);
            return html`<div key=${i} style=${{ position: 'absolute', left: '50%', top: '50%', transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${0.8 + 0.2 * o})`, opacity: o, background: '#fff', borderRadius: 18, height: 36, padding: `0 12px 0 ${img ? 4 : 10}px`, display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 12px 24px -16px rgba(20,60,20,.6)' }}>${icon}${label}</div>`; })}
        </div>
        <div style=${{ fontSize: 30, fontWeight: 600, letterSpacing: -1, marginTop: 20, textAlign: 'center' }}>Setting up your front desk…</div>
        <div className="ob-sub" style=${{ marginTop: 6, textAlign: 'center' }}>Putting together everything you just added.</div>
        <div className="ob-bar" style=${{ width: 380, marginTop: 22 }}><i style=${{ width: pct + '%' }}></i></div>
        <div className="ob-row" style=${{ gap: 20, marginTop: 16, fontSize: 13, fontWeight: 600, flexWrap: 'wrap', justifyContent: 'center' }}>${items.map(([lbl, a, b]) => { const d = t >= b, on = t >= a && !d; return html`<span key=${lbl} className="ob-row" style=${{ gap: 7, color: d || on ? 'var(--ob-tx)' : 'var(--ob-mu2)' }}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${lbl}</span>`; })}</div>
      </div></${Fit}></div>`;
    }

    else if (scr === 'review') {
      const rows = [
        ['user', 'Your profile', `${v.name.trim() || 'No name yet'} · ${phoneFmt(v.phone)}`, html`${v.google ? html`<span className="ob-tag t-w">${G(11)}Google sign-in</span>` : html`<span className="ob-tag t-w">${ic('lock', 11)}Password set</span>`}${!v.photo && html`<span className="ob-tag t-a"><i></i>No photo yet</span>`}`, () => setScr(v.google ? 'phone' : 'join')],
        ['users', 'Patients', imp.queued ? 'Our migration team will move your records' : imp.done ? `${imp.n} imported from ${imp.file}` : 'Skipped for now', imp.done && !imp.queued ? html`<span className="ob-tag t-g"><i></i>3 families linked</span><span className="ob-tag t-a"><i></i>1 to check</span>` : html`<span className="ob-tag t-w">${imp.queued ? 'Within 1 working day' : 'Import any time from Patients'}</span>`, () => setScr('import')],
        ['cal', 'Practice booking', booked ? `Anjali Menon · ${doc.short} · ${tfull(demo.time)}` : 'Not done', html`<span className="ob-tag t-w">Practice only, not saved</span>`, () => setScr('demo')],
      ];
      body = page(640, html`
        <div className="ob-row ob-rv-head" style=${{ gap: 18 }}><div className="ob-rv-av" style=${{ position: 'relative' }}><${Avatar} name=${v.name || s.user.name} photo=${v.photo} size=${mobile ? 52 : 64} /><span style=${{ position: 'absolute', right: -4, bottom: -2, width: 24, height: 24, borderRadius: '50%', background: 'var(--ob-lime)', border: '3px solid #fff', display: 'grid', placeItems: 'center' }}>${ic('check', 11)}</span></div>
          <div><h1 style=${{ marginTop: 0 }}>You’re all set${fn ? html`, <em>${fn}</em>` : ''}</h1><div className="ob-sub" style=${{ marginTop: 2 }}>Here’s what you set up. Change anything now or later.</div></div></div>
        <div className="ob-card ob-keep ob-rv-card" style=${{ padding: '10px 30px' }}>${rows.map(([k, t, d, tg, go]) => html`<div key=${t} className="ob-rv"><span className="ri">${ic(k, 19)}</span><div style=${{ flex: 1, minWidth: 0 }}><div style=${{ fontSize: 15, fontWeight: 700 }}>${t}</div><div className="ob-sm" style=${{ fontSize: 12.5, marginTop: 2 }}>${d}</div><div className="ob-row" style=${{ gap: 6, marginTop: 8, flexWrap: 'wrap' }}>${tg}</div></div><button type="button" className="ob-edit" onClick=${go} aria-label=${'Edit ' + t}>${ic('edit', 13)}<span className="lbl">Edit</span></button></div>`)}</div>
        <div className="ob-row ob-rv-btns" style=${{ marginTop: 20, gap: 10, flexWrap: mobile ? 'wrap' : 'nowrap' }}><button type="button" className="ob-btn ob-wht" style=${{ width: mobile ? '100%' : 'auto', padding: '0 24px' }} onClick=${() => setScr('demo')}>Go back and edit</button>
          <button type="button" className="ob-btn ob-blk" style=${{ flex: 1, padding: '0 9px 0 24px', justifyContent: 'space-between' }} onClick=${() => onDone(fn)}>Open my dashboard<span className="arr">${ic('arrow', 14)}</span></button></div>`);
    }

    return html`<div className=${cx('ob', mobile && 'm')}>
      <div className="ob-glow" style=${{ width: 700, height: 700, right: -220, top: -300, background: 'radial-gradient(circle,#DDF5C8,rgba(221,245,200,0) 70%)' }}></div>
      <div className="ob-glow" style=${{ width: 620, height: 620, left: 120, bottom: -320, background: 'radial-gradient(circle,#E3F6D3,rgba(227,246,211,0) 70%)' }}></div>
      ${scr !== 'setup' && !mobile && html`<aside className="ob-side"><${D.Logo} size=${28} /><${Stepper} at=${at} />${!big && flow}<div className="ob-sfoot">${ic('lock', 13)}Your clinic’s data is encrypted and stored securely.</div></aside>`}
      ${body}
      ${big && scr !== 'setup' && html`<${FlowBig} msgs=${msgs} typing=${typing} chips=${chips} onAsk=${ask} onMin=${() => setBig(false)} onFiles=${shareFiles} onNote=${shareNote} step=${at} />`}
      ${mobile && sheet && scr !== 'setup' && html`<div className="ob-sheet-bg" onClick=${() => setSheet(false)}></div><div className="ob-sheet" role="dialog" aria-label="Flow AI"><div className="ob-grab"></div><button type="button" className="ob-sheet-x" onClick=${() => setSheet(false)} aria-label="Close Flow AI">${ic('x', 16)}</button>${flow}</div>`}
      ${cam && html`<${CamScan} onDone=${onScanned} onClose=${() => setCam(false)} onUpload=${() => { setCam(false); setTimeout(() => scanRef.current && scanRef.current.click(), 50); }} />`}
    </div>`;
  }

  /* app-open loader: Flow "reads" the clinic. The orb draws and polishes a tooth while what it finds about today floats in around it. */
  function Loader({ text = 'Flow is getting your day ready' }) {
    let facts = [['users', '12 patients booked today'], ['clock', 'Watching for late doctors'], ['spark', 'Looking for free slots']];
    try { const st = D.useStore().s; const n = st.appts.filter((a) => a.day === 0 && a.status !== 'cancelled').length; const late = D.lateDocs(st)[0]; const w = st.queue.filter((q) => q.status === 'waiting').length;
      facts = [['users', `${n} patients booked today`], ['clock', late ? `${late.doctor.short} is running late` : 'All doctors on time'], ['spark', `${w} in the queue · wait times set`]]; } catch (e) {}
    const narrow = window.innerWidth < 600;
    const lines = ['Reading today’s appointments', 'Lining up the queue', 'Checking on the doctors'];
    const [i, setI] = useState(0); useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % lines.length), 800); return () => clearInterval(t); }, []);
    const [tk, setTk] = useState(0); useEffect(() => { if (!narrow) return; const t = setInterval(() => setTk((x) => x + 1), 450); return () => clearInterval(t); }, []);
    if (narrow) { let n = 0, docs = 0, day = ''; try { const st = D.useStore().s; n = st.appts.filter((a) => a.day === 0 && a.status !== 'cancelled').length; docs = st.doctors.length; const d = D.dayDate ? D.dayDate(st, 0) : new Date(); day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/^(\w+)/, '$1,'); } catch (e) {}
      const rows = [[`${n} appointments today`, 3], [`${docs} doctors’ hours`, 5], ['Wait times', 7]];
      return html`<div className="ob m al2" role="status" aria-label=${text + '…'}>
        <div className="al2-sp"><span className="ob-orb" style=${{ width: 84, height: 84 }}></span><${D.Logo} size=${34} /><small>Your front desk, calmer.</small></div>
        <div className="al2-ld"><div className="al2-tb"><${D.Logo} size=${20} /></div><div className="al2-c"><span className="ob-orb al2-orb" style=${{ width: 72, height: 72 }}></span><h1>Getting today ready</h1><div className="ob-sub">${D.useStore().s.clinic.name}${day ? ' · ' + day : ''}</div>
          <div className="ob-mst">${rows.map(([l, k], j) => { const d = tk >= k, on = !d && tk >= k - 2; return html`<div key=${j} className=${cx('ob-row', !d && !on && 'todo')}>${d ? html`<span className="ob-chk">${ic('check', 11)}</span>` : on ? html`<span className="ob-spin"></span>` : html`<span className="ob-todo"></span>`}${l}</div>`; })}</div></div></div></div>`; }
    const tooth = 'M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7S6 21 7.5 21s1.6-3 2.5-5 1-2 2-2 1.1 0 2 2 1 5 2.5 5 2-4 2.5-6.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z';
    return html`<div className="ob" role="status" aria-label=${text + '…'}>
      <div className="ob-glow" style=${{ width: 700, height: 700, right: -220, top: -300, background: 'radial-gradient(circle,#DDF5C8,rgba(221,245,200,0) 70%)' }}></div>
      <div className="ob-glow" style=${{ width: 620, height: 620, left: -160, bottom: -320, background: 'radial-gradient(circle,#E3F6D3,rgba(227,246,211,0) 70%)' }}></div>
      <div className=${cx('ob-full', narrow && 'al-m')}><${D.Logo} size=${narrow ? 22 : 28} /><${Fit} w=${narrow ? 360 : 560} on=${true}><div className="al">
        <div className="al-stage">
          <div className="al-aura"></div>
          <svg className="al-scan" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="128" /><circle className="al-arc" cx="150" cy="150" r="128" /></svg>
          <div className="al-orb"><span className="al-shine"></span>
            <svg className="al-tooth" viewBox="0 0 24 24" aria-hidden="true"><path className="al-fill" d=${tooth} /><path className="al-line" d=${tooth} pathLength="100" /></svg>
            <span className="al-spark s1">✦</span><span className="al-spark s2">✦</span><span className="al-spark s3">✦</span></div>
          ${facts.map(([k, t], j) => html`<div key=${j} className=${'al-fact f' + j}><span>${ic(k, 14)}</span>${t}</div>`)}
          ${[0, 1, 2, 3, 4, 5].map((j) => html`<i key=${j} className=${'al-dot d' + j}></i>`)}
        </div>
        <div className="al-t">${text}</div>
        <div className="al-sub" key=${i}>${lines[i]}…</div>
      </div></${Fit}></div></div>`;
  }

  window.DFO = { Onboarding, Loader };
})();
