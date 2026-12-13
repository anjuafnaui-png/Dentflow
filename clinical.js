/* DentFlow · patient clinical visuals (window.DFC)
   Tooth chart, a 3D jaw you can turn, X-rays drawn from the chart, and the full treatment record.
   Everything is worked out from the patient's notes and visits, so it always matches their history. */
(function () {
  const D = window.DF;
  const { html, useState, useRef, useEffect, useMemo, Icon, Avatar, doc, relDay, cx } = D;

  /* ---------- teeth (FDI numbering) ---------- */
  const KIND = { 1: 'i', 2: 'i', 3: 'c', 4: 'p', 5: 'p', 6: 'm', 7: 'm', 8: 'm' };
  const NAME = { 1: 'central incisor', 2: 'lateral incisor', 3: 'canine', 4: 'first premolar', 5: 'second premolar', 6: 'first molar', 7: 'second molar', 8: 'wisdom tooth' };
  const QUAD = { 1: 'Upper right', 2: 'Upper left', 3: 'Lower left', 4: 'Lower right' };
  const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  const toothName = (n) => `${QUAD[Math.floor(n / 10)]} ${NAME[n % 10]}`;
  const ST = {
    ok: { l: 'Healthy', c: '#F4F1E8' }, fill: { l: 'Filled', c: '#5B9BEA' }, rct: { l: 'Root canal', c: '#9A6BDB' }, crown: { l: 'Crown', c: '#E0A93B' },
    todo: { l: 'Needs treatment', c: '#E2554B' }, prog: { l: 'In progress', c: '#F08A2C' }, missing: { l: 'Missing', c: 'transparent' }, implant: { l: 'Implant', c: '#2FA6A0' },
  };

  /* small seeded random so every patient always gets the same history */
  const rnd = (seed) => { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
  const PROC = [
    [/root canal/i, 'rct', 'Root canal treatment', 46], [/implant/i, 'implant', 'Implant', 46], [/crown/i, 'crown', 'Crown', 16], [/extract|wisdom/i, 'missing', 'Extraction', 38],
    [/filling|cavity|caries/i, 'fill', 'Filling', 36], [/scal|clean/i, null, 'Scaling & polishing', null], [/braces/i, null, 'Braces', null], [/aligner/i, null, 'Clear aligners', null],
    [/consult|check/i, null, 'Check-up', null], [/pain|swelling/i, 'todo', 'Pain & swelling', 26],
  ];
  const teethIn = (t) => (String(t).match(/\b([1-4][1-8])\b/g) || []).map(Number);

  function dental(p) {
    const r = rnd(p.id); const teeth = {}; [...UPPER, ...LOWER].forEach((n) => { teeth[n] = 'ok'; });
    const recs = []; const used = new Set();
    const pickTooth = (def) => { const t = def || 36; return [used.has(t) ? (t % 10 < 8 ? t + 1 : t - 1) : t]; };
    /* past work the patient came in with (older than our records), depends on age */
    const older = p.age > 45 ? 3 : p.age > 30 ? 2 : p.age > 18 ? 1 : 0;
    const molars = [16, 26, 36, 46, 17, 27, 37, 47, 15, 25];
    for (let i = 0; i < older; i++) { const t = molars[Math.floor(r() * molars.length)]; if (used.has(t)) continue; used.add(t);
      const st = p.age > 45 && i === 0 ? 'crown' : 'fill'; teeth[t] = st;
      recs.push({ day: -380 - Math.floor(r() * 500), doc: null, title: st === 'crown' ? 'Crown (before joining the clinic)' : 'Filling (before joining the clinic)', teeth: [t], st, note: st === 'crown' ? `Porcelain-fused-to-metal crown on ${t}. Margins sound on review.` : `Old composite filling on ${t}. No recurrent decay seen.`, status: 'done', old: true }); }
    if (p.age > 50) { teeth[18] = 'missing'; teeth[48] = 'missing'; }
    /* our visits and the doctor's notes */
    const seen = new Set();
    const add = (day, docId, text, rx, paid) => {
      const k = day + '|' + text; if (seen.has(k)) return; seen.add(k);
      const m = PROC.find(([re]) => re.test(text)); let tt = teethIn(text); const st = m ? m[1] : null;
      if (!tt.length && st) tt = pickTooth(m[3]); tt.forEach((t) => used.add(t));
      const planned = /planned|found/i.test(text) && st === 'fill';
      if (st) tt.forEach((t) => { teeth[t] = planned ? 'todo' : st; });
      recs.push({ day, doc: docId, title: m ? m[2] : text.split('·')[0].trim(), teeth: tt, st: planned ? 'todo' : st, note: text, rx, paid, status: planned ? 'planned' : 'done' });
    };
    (p.clinical || []).forEach((c) => add(c.day, c.doc, c.note, c.rx));
    (p.timeline || []).forEach((t) => { if (!(p.clinical || []).some((c) => c.day === t.day)) add(t.day, t.doc, t.t, null, t.paid); else { const x = recs.find((y) => y.day === t.day); if (x) { x.title = t.t; x.paid = t.paid; } } });
    /* a treatment plan still running → the tooth is in progress */
    if (p.plan && /root canal/i.test(p.plan.name) && p.plan.step < p.plan.of) { const x = recs.find((y) => y.st === 'rct'); if (x) { x.teeth.forEach((t) => { teeth[t] = 'prog'; }); x.status = 'progress'; } }
    if (p.plan && /crown/i.test(p.plan.name)) { const x = recs.find((y) => y.st === 'crown'); if (x) x.status = 'progress'; }
    const ortho = (p.tags || []).some((t) => /braces|aligner/i.test(t)) ? ((p.tags || []).some((t) => /braces/i.test(t)) ? 'braces' : 'aligners') : null;
    recs.sort((a, b) => b.day - a.day);
    const xrayDay = recs.find((x) => !x.old && x.teeth.length) || recs[0];
    const focus = (xrayDay && xrayDay.teeth[0]) || 36;
    return { teeth, recs, ortho, focus, xrayDay: xrayDay ? xrayDay.day : -30 };
  }

  /* ---------- 2D tooth chart ---------- */
  const W = { i: 26, c: 26, p: 30, m: 38 };
  function ToothShape({ n, st, sel, onPick, lower }) {
    const k = KIND[n % 10]; const w = W[k]; const h = 44; const col = ST[st].c; const miss = st === 'missing';
    const crown = k === 'm' ? `M2 ${h * .55} Q2 6 ${w * .25} 4 Q${w * .5} 9 ${w * .75} 4 Q${w - 2} 6 ${w - 2} ${h * .55} Q${w - 3} ${h - 2} ${w / 2} ${h - 3} Q3 ${h - 2} 2 ${h * .55}Z`
      : k === 'c' ? `M3 ${h * .6} Q3 12 ${w / 2} 2 Q${w - 3} 12 ${w - 3} ${h * .6} Q${w - 4} ${h - 2} ${w / 2} ${h - 3} Q4 ${h - 2} 3 ${h * .6}Z`
      : k === 'p' ? `M3 ${h * .58} Q3 8 ${w * .35} 5 Q${w / 2} 9 ${w * .65} 5 Q${w - 3} 8 ${w - 3} ${h * .58} Q${w - 4} ${h - 2} ${w / 2} ${h - 3} Q4 ${h - 2} 3 ${h * .58}Z`
      : `M4 ${h * .62} L4 9 Q${w / 2} 3 ${w - 4} 9 L${w - 4} ${h * .62} Q${w - 5} ${h - 2} ${w / 2} ${h - 3} Q5 ${h - 2} 4 ${h * .62}Z`;
    return html`<button type="button" className=${cx('tc-t', sel && 'on', miss && 'miss')} style=${{ width: w + 6 }} onClick=${() => onPick(n)} title=${`${n} · ${toothName(n)} · ${ST[st].l}`} aria-label=${`Tooth ${n}, ${toothName(n)}, ${ST[st].l}`}>
      ${!lower && html`<small>${n}</small>`}
      <svg width=${w} height=${h} viewBox=${`0 0 ${w} ${h}`} style=${{ transform: lower ? 'scaleY(-1)' : 'none' }}>
        <path d=${crown} fill=${miss ? 'none' : st === 'ok' ? '#FBF9F3' : col} stroke=${miss ? '#B9BDB4' : sel ? '#1B1A18' : st === 'ok' ? '#CFCBBF' : col} strokeWidth=${sel ? 2 : 1.3} strokeDasharray=${miss ? '3 3' : 'none'} />
        ${!miss && st !== 'ok' && html`<path d=${crown} fill="url(#tc-shine)" />`}
        ${!miss && st === 'ok' && html`<path d=${crown} fill="url(#tc-shine)" opacity=".6" />`}
        ${miss && html`<path d=${`M${w * .3} ${h * .3} L${w * .7} ${h * .7} M${w * .7} ${h * .3} L${w * .3} ${h * .7}`} stroke="#B9BDB4" strokeWidth="1.6" strokeLinecap="round" />`}
      </svg>
      ${lower && html`<small>${n}</small>`}</button>`;
  }
  function ToothChart({ dd, sel, onPick, ortho }) {
    const row = (arr, lower) => html`<div className="tc-row">${arr.map((n, i) => html`${i === 8 && html`<span key="mid" className="tc-mid"></span>`}<${ToothShape} key=${n} n=${n} st=${dd.teeth[n]} sel=${sel === n} onPick=${onPick} lower=${lower} />`)}</div>`;
    return html`<div className="tc"><svg width="0" height="0" style=${{ position: 'absolute' }}><defs><linearGradient id="tc-shine" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient></defs></svg>
      <div className="tc-lbl"><span>Right</span><b>Upper jaw</b><span>Left</span></div>${row(UPPER)}
      ${ortho && html`<div className="tc-wire" title=${ortho === 'braces' ? 'Braces on both arches' : 'Clear aligners'}><span>${ortho === 'braces' ? 'Braces' : 'Clear aligners'} · both arches</span></div>`}
      ${row(LOWER, true)}<div className="tc-lbl"><span>Right</span><b>Lower jaw</b><span>Left</span></div></div>`;
  }
  function Legend({ dd }) {
    const used = Object.keys(ST).filter((k) => k === 'ok' || Object.values(dd.teeth).includes(k));
    return html`<div className="tc-leg">${used.map((k) => html`<span key=${k}><i className=${'tl-' + k} style=${{ background: k === 'ok' ? '#FBF9F3' : ST[k].c }}></i>${ST[k].l}</span>`)}</div>`;
  }

  /* ---------- 3D jaw: drag to turn, or it turns slowly by itself ---------- */
  function Jaw3D({ dd, sel, onPick, small }) {
    const [ry, setRy] = useState(-18); const [rx, setRx] = useState(-16); const drag = useRef(null); const [auto, setAuto] = useState(true);
    useEffect(() => { if (!auto) return; let raf; let last = performance.now(); const tick = (t) => { setRy((v) => v + (t - last) * 0.012); last = t; raf = requestAnimationFrame(tick); }; const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (!reduce) raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [auto]);
    const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, ry, rx }; setAuto(false); e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); };
    const move = (e) => { const d = drag.current; if (!d) return; setRy(d.ry + (e.clientX - d.x) * 0.5); setRx(Math.max(-70, Math.min(20, d.rx - (e.clientY - d.y) * 0.4))); };
    const up = () => { drag.current = null; };
    const R = small ? 96 : 165; const sc = small ? 0.82 : 1.38;
    const arch = (arr, y, lower) => arr.map((n, i) => { const k = KIND[n % 10]; const th = -84 + i * (168 / 15); const st = dd.teeth[n]; const w = ({ i: 15, c: 15, p: 17, m: 22 })[k] * sc; const h = (k === 'm' ? 24 : k === 'c' ? 30 : 27) * sc;
      const rr = R * (lower ? 0.93 : 1) * (Math.abs(th) > 50 ? 0.96 : 1);
      return html`<div key=${n} className=${cx('j3-t', 'j3-' + k, st === 'missing' && 'miss', sel === n && 'on')} style=${{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, transform: `rotateY(${th}deg) translateZ(${rr}px) translateY(${y}px)${lower ? ' scaleY(-1)' : ''}`, '--tc': st === 'ok' ? '#F7F3E8' : ST[st].c }} onClick=${(e) => { e.stopPropagation(); onPick && onPick(n); }} title=${`${n} · ${toothName(n)} · ${ST[st].l}`}>${st === 'implant' && html`<i className="j3-screw"></i>`}</div>`; });
    const gum = (y, lower) => Array.from({ length: 17 }, (_, i) => { const th = -88 + i * 11; return html`<div key=${(lower ? 'g' : 'G') + i} className="j3-gum" style=${{ height: 11 * sc, width: 24 * sc, marginLeft: -12 * sc, marginTop: -5.5 * sc, transform: `rotateY(${th}deg) translateZ(${R * (lower ? 0.9 : 0.97)}px) translateY(${y}px)` }}></div>`; });
    return html`<div className=${cx('j3', small && 'j3-sm')} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up} role="img" aria-label="3D view of the patient's teeth. Drag to turn.">
      <div className="j3-stage" style=${{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>${gum(-30 * sc)}${arch(UPPER, -12 * sc)}${arch(LOWER, 17 * sc, true)}${gum(35 * sc, true)}</div>
      <div className="j3-ctl" onPointerDown=${(e) => e.stopPropagation()}>${[['Front', 0, -10], ['Left', 70, -12], ['Right', -70, -12], ['Top', 0, -68]].map(([l, y, x]) => html`<button type="button" key=${l} onClick=${() => { setAuto(false); setRy(y); setRx(x); }}>${l}</button>`)}<button type="button" className=${cx(auto && 'on')} onClick=${() => setAuto(!auto)} title=${auto ? 'Stop turning' : 'Turn slowly'}><${Icon} name=${auto ? 'stop' : 'play'} size=${12} /></button></div>
      <span className="j3-hint"><${Icon} name="hand" size=${13} />Drag to turn</span></div>`;
  }

  /* ---------- images: X-rays and the 3D scan, with a large viewer ---------- */
  function Images({ dd, p, s, compact }) {
    const [open, setOpen] = useState(null); const [z, setZ] = useState(1);
    const dLbl = (day) => (day === 0 ? 'Today' : relDay(s, day));
    const items = [{ id: 'opg', t: 'Panoramic X-ray', sub: 'OPG · full mouth', day: dd.xrayDay, src: 'img/clinical/opg.jpg' }, { id: 'iopa', t: 'Tooth X-ray', sub: 'IOPA · lower molar', day: dd.xrayDay, src: 'img/clinical/iopa.jpg' }, { id: 'photo', t: 'Intra-oral photo', sub: 'Front view', day: dd.xrayDay, src: 'img/clinical/intraoral.jpg' }, { id: '3d', t: '3D scan', sub: 'Drag to turn', day: dd.xrayDay - 2 }];
    const view = (it, big) => it.id === '3d' ? html`<${Jaw3D} dd=${dd} small=${!big} />` : html`<img src=${it.src} alt=${`${it.t} of ${p.name}`} loading="lazy" draggable="false" />`;
    useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && setOpen(null); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [open]);
    return html`<div className=${cx('im-grid', compact && 'im-compact')}>${items.map((it) => html`<button type="button" key=${it.id} className="im-tile" onClick=${() => { setOpen(it); setZ(1); }}><span className=${cx('im-pv', it.id === '3d' && 'im-3d', it.id === 'photo' && 'im-photo')}>${it.id === '3d' ? html`<span className="im-3dic"><${Icon} name="cube" size=${28} /></span>` : view(it)}</span><span className="im-meta"><b>${it.t}</b><small>${it.sub} · ${dLbl(it.day)}</small></span></button>`)}</div>
      ${open && html`<div className="im-back" onMouseDown=${(e) => e.target === e.currentTarget && setOpen(null)}><div className="im-box" role="dialog" aria-modal="true" aria-label=${open.t}>
        <div className="row gap-sm im-h"><div className="grow left"><b>${open.t}</b><small>${p.name} · ${open.sub} · ${dLbl(open.day)}</small></div>${open.id !== '3d' && html`<div className="im-zoom"><button type="button" aria-label="Zoom out" onClick=${() => setZ((v) => Math.max(1, v - 0.5))}>−</button><span>${Math.round(z * 100)}%</span><button type="button" aria-label="Zoom in" onClick=${() => setZ((v) => Math.min(3, v + 0.5))}>+</button></div>`}<button type="button" className="cf-x" aria-label="Close" onClick=${() => setOpen(null)}><${Icon} name="x" size=${18} /></button></div>
        <div className=${cx('im-big', open.id === '3d' && 'im-big3d', open.id === 'photo' && 'im-bigph')}><div className="im-zw" style=${{ transform: `scale(${z})` }}>${view(open, true)}</div></div>
        <div className="row gap-sm wrap im-f">${items.map((it) => html`<button type="button" key=${it.id} className=${cx('im-chip', open.id === it.id && 'on')} onClick=${() => { setOpen(it); setZ(1); }}>${it.t}</button>`)}<span className="grow"></span><small className="muted">Sample images · shared by ${doc(s, (dd.recs.find((r) => r.doc) || {}).doc || 'amritha').short} · view only at the front desk</small></div></div></div>`}`;
  }

  /* ---------- treatment record ---------- */
  const STATUS = { done: ['Completed', 'c-g'], progress: ['In progress', 'c-a'], planned: ['Planned', 'c-r'] };
  function Records({ dd, s, limit, onTooth, filter }) {
    const list = dd.recs.filter((r) => !filter || r.teeth.includes(filter)).slice(0, limit || 99);
    if (!list.length) return html`<p className="muted tr-empty">${filter ? `No treatment recorded on tooth ${filter}.` : 'No treatment yet. Notes appear here after the first visit.'}</p>`;
    return html`<ol className="tr">${list.map((r, i) => { const d = r.doc && doc(s, r.doc); const [sl, sc] = STATUS[r.status] || STATUS.done;
      return html`<li key=${i} className="tr-i"><span className=${cx('tr-dot', 'td-' + (r.st || 'none'))}></span>
        <div className="tr-c"><div className="row gap-sm wrap"><b className="grow">${r.title}</b><span className=${cx('lv-chip', sc)}>${sl}</span></div>
          <small className="tr-when">${r.day === 0 ? 'Today' : relDay(s, r.day)}${d ? ` · ${d.name}` : ' · Earlier dentist'}${r.paid ? ` · ₹${r.paid.toLocaleString('en-IN')} paid` : ''}</small>
          ${r.teeth.length > 0 && html`<div className="tr-teeth">${r.teeth.map((t) => html`<button type="button" key=${t} className="tr-tooth" onClick=${() => onTooth && onTooth(t)} title=${toothName(t)}><i style=${{ background: ST[dd.teeth[t]] ? ST[dd.teeth[t]].c : '#ccc' }}></i>Tooth ${t}<span>· ${toothName(t).toLowerCase()}</span></button>`)}</div>`}
          <p>${r.note}</p>
          ${r.rx && html`<span className="tr-rx"><${Icon} name="pill" size=${14} />${r.rx}</span>`}</div></li>`; })}</ol>`;
  }
  function ToothDetail({ dd, n, s, onClose }) {
    if (!n) return html`<div className="td-empty"><${Icon} name="hand" size=${20} /><span>Tap a tooth to see its history</span></div>`;
    const st = dd.teeth[n];
    return html`<div className="td"><div className="row gap-sm"><span className="td-n" style=${{ background: st === 'ok' ? '#F4F1E8' : st === 'missing' ? '#EEF0EC' : ST[st].c, color: ['ok', 'missing'].includes(st) ? '#1B1A18' : '#fff' }}>${n}</span><div className="grow left"><b>${toothName(n)}</b><small>${ST[st].l}</small></div>${onClose && html`<button type="button" className="cf-x" aria-label="Clear" onClick=${onClose}><${Icon} name="x" size=${16} /></button>`}</div>
      <${Records} dd=${dd} s=${s} filter=${n} /></div>`;
  }

  window.DFC = { dental, toothName, ToothChart, Legend, Jaw3D, Images, Records, ToothDetail, STATES: ST };
})();
