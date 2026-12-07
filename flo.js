/* Flo, the Flow AI character: a glass orb whose eyes follow the mouse and the text cursor while the user types.
   Shared by the loading screen, onboarding and anywhere else (window.DF.Flo). */
(function () {
  const D = window.DF;
  const { html, useEffect, useRef, cx } = D;

  const css = `
.flo2 { --ex: 0; --ey: 0; position: relative; flex: none; display: inline-block; width: 1em; height: 1em; border-radius: 50%; font-size: var(--s, 40px);
  background:
    radial-gradient(circle at 30% 20%, rgba(255, 255, 255, .95) 0, rgba(255, 255, 255, .4) 8%, rgba(255, 255, 255, 0) 22%),
    radial-gradient(75% 42% at 50% 104%, rgba(120, 248, 255, 1) 0%, rgba(120, 248, 255, .4) 45%, rgba(120, 248, 255, 0) 72%),
    radial-gradient(circle at 50% 40%, #3B2BFF 0%, #4636FF 30%, #6A5DFF 58%, #A79FFF 78%, #DAD6FF 92%, #F4F3FF 100%);
  box-shadow: inset 0 0 0 .012em rgba(255, 255, 255, .7), inset 0 .03em .06em rgba(255, 255, 255, .9), 0 .16em .26em -.06em rgba(70, 200, 255, .55), 0 .06em .3em rgba(80, 70, 255, .22); }
.flo2-eyes { position: absolute; inset: 0; transform: translate(calc(var(--ex) * .13em), calc(var(--ey) * .09em)); transition: transform .18s cubic-bezier(.3, .7, .4, 1); }
.flo2-eyes i { position: absolute; top: 33%; width: .075em; height: .19em; border-radius: .05em; background: #fff; box-shadow: 0 0 .04em rgba(255, 255, 255, .9); animation: floBlink 5s infinite; transform-origin: 50% 50%; transition: height .2s, top .2s, border-radius .2s, width .2s; }
.flo2-eyes i:first-child { left: 34%; } .flo2-eyes i:last-child { right: 34%; }
.flo2.watch .flo2-eyes i { height: .21em; top: 32%; }
.flo2.happy .flo2-eyes i { height: .15em; top: 33%; width: .08em; } .flo2.happy .flo2-eyes { transform: translate(calc(var(--ex) * .13em), calc(var(--ey) * .09em - .02em)) scaleY(.94); }
.flo2.think .flo2-eyes { transform: translate(.07em, -.06em); }
.flo2.oops .flo2-eyes i { height: .08em; top: 40%; animation: none; }
.flo2.float { animation: floFloat 3.4s ease-in-out infinite; }
.flo2.bounce { animation: floBounce .7s ease; }
.flo2.look .flo2-eyes { animation: floLook 3.2s ease-in-out infinite; transition: none; }
@keyframes floBlink { 0%, 93%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.12); } }
@keyframes floFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-.06em); } }
@keyframes floBounce { 0%, 100% { transform: none; } 35% { transform: translateY(-.14em) scale(1.05, .96); } 65% { transform: translateY(.02em) scale(.98, 1.03); } }
@keyframes floLook { 0%, 100% { transform: translate(-.1em, 0); } 30% { transform: translate(.1em, -.04em); } 60% { transform: translate(.02em, .07em); } }
@media (prefers-reduced-motion: reduce) { .flo2, .flo2 * { animation: none !important; transition: none !important; } }
/* loading screen */
.boot2 { height: 100%; display: grid; place-items: center; background: radial-gradient(50% 45% at 50% 40%, rgba(150, 170, 255, .45) 0%, transparent 70%), linear-gradient(180deg, #E4ECFA 0%, #F2F6FC 100%); }
.boot2-in { display: flex; flex-direction: column; align-items: center; gap: 22px; text-align: center; }
.boot2 b { font-size: 18px; font-weight: 800; color: #0E1A33; }
.boot2 small { display: block; margin-top: 4px; font-size: 14px; color: #56627A; }
.boot2-bar { width: 180px; height: 6px; border-radius: 9px; background: rgba(43, 80, 232, .12); overflow: hidden; }
.boot2-bar i { display: block; width: 40%; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #4B3DFF, #6EF5FF); animation: bootBar 1.3s ease-in-out infinite; }
@keyframes bootBar { from { transform: translateX(-110%); } to { transform: translateX(260%); } }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- one shared tracker moves every Flo's eyes ---------- */
  const els = new Set(); const T = { x: innerWidth / 2, y: innerHeight / 2 }; let raf = 0; let watchT = 0;
  const update = () => {
    raf = 0;
    els.forEach((el) => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      const dx = T.x - (r.left + r.width / 2); const dy = T.y - (r.top + r.height / 2); const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / (r.width * 2.2));
      el.style.setProperty('--ex', ((dx / d) * k).toFixed(3)); el.style.setProperty('--ey', ((dy / d) * k).toFixed(3));
    });
  };
  const sched = () => { if (!raf) raf = requestAnimationFrame(update); };
  const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d');
  const caret = (el) => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    let pos = el.value.length; try { if (el.selectionStart != null) pos = el.selectionStart; } catch (e) {}
    const text = el.type === 'password' ? '•'.repeat(pos) : el.value.slice(0, pos);
    return { x: Math.min(r.right - 8, r.left + parseFloat(cs.paddingLeft) + ctx.measureText(text).width - el.scrollLeft), y: r.top + r.height / 2 };
  };
  const isField = (el) => el && ((el.tagName === 'INPUT' && !/^(checkbox|radio|file|button|submit)$/.test(el.type)) || el.tagName === 'TEXTAREA');
  const watch = () => { els.forEach((el) => el.classList.add('watch')); clearTimeout(watchT); watchT = setTimeout(() => els.forEach((el) => el.classList.remove('watch')), 900); };
  addEventListener('mousemove', (e) => { T.x = e.clientX; T.y = e.clientY; sched(); }, { passive: true });
  addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) { T.x = t.clientX; T.y = t.clientY; sched(); } }, { passive: true });
  ['input', 'focusin', 'keyup', 'click'].forEach((ev) => addEventListener(ev, (e) => { if (!isField(e.target)) return; const p = caret(e.target); T.x = p.x; T.y = p.y; sched(); if (ev === 'input') watch(); }, true));
  addEventListener('scroll', sched, true); addEventListener('resize', sched);

  function Flo({ size = 40, mood = 'idle', float, bounce, look, className, style }) {
    const ref = useRef();
    useEffect(() => { const el = ref.current; els.add(el); sched(); return () => els.delete(el); }, []);
    return html`<span ref=${ref} className=${cx('flo2', mood, float && 'float', bounce && 'bounce', look && 'look', className)} style=${{ '--s': size + 'px', ...style }} aria-hidden="true"><span className="flo2-eyes"><i></i><i></i></span></span>`;
  }
  function Loading({ text = 'Getting your clinic ready', sub = 'Loading today’s schedule and patients…' }) {
    return html`<div className="boot2" role="status"><div className="boot2-in"><${Flo} size=${96} float look /><div><b>${text}</b><small>${sub}</small></div><div className="boot2-bar"><i></i></div></div></div>`;
  }
  D.Flo = Flo; D.FloLoading = Loading;
})();
