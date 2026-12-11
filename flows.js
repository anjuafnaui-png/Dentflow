/* DentFlow flows: drawers on desktop, full-screen sheets on mobile. */
(function () {
  const D = window.DF, L = window.DFL;
  const { html, useState, useMemo, useEffect, useRef, fmt, money, pat, doc, dayLabel, freeSlots, hoursFor, Icon, Btn, IconBtn, Chip, Avatar, Token, Seg, Field, Toggle, AIBadge, StatusChip, useStore, useShell, cx } = D;
  const { ops } = L;

  /* container */
  function Panel({ title, sub, children, footer, onClose, wide, modal, back }) {
    const sh = useShell();
    const close = onClose || sh.close;
    useEffect(() => { const k = (e) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [close]);
    if (modal) return html`<div className="overlay" onMouseDown=${(e) => e.target === e.currentTarget && close()}><div className="modal" role="dialog" aria-modal="true" aria-label=${title}>${children}</div></div>`;
    return html`<div className=${cx('overlay', sh.mobile && 'overlay-m')} onMouseDown=${(e) => e.target === e.currentTarget && close()}>
      <div className=${cx('drawer', wide && 'drawer-wide', sh.mobile && 'sheet')} role="dialog" aria-modal="true" aria-label=${title}>
        <header className="drawer-head">
          ${sh.mobile && html`<${IconBtn} icon="chevronleft" title="Back" onClick=${back || close} v="soft" />`}
          <div className="grow"><h2>${title}</h2>${sub && html`<p>${sub}</p>`}</div>
          ${!sh.mobile && html`<${IconBtn} icon="x" title="Close" onClick=${close} v="line" />`}
        </header>
        <div className="drawer-body">${children}</div>
        ${footer && html`<footer className="drawer-foot">${footer}</footer>`}
      </div></div>`;
  }

  const digits = (s) => (s || '').replace(/\D/g, '');
  function findByPhone(s, phone) { const d = digits(phone); return d.length >= 5 ? s.patients.filter((p) => digits(p.phone).includes(d)) : []; }
  function searchPatients(s, q) { const t = q.trim().toLowerCase(); if (!t) return []; const d = digits(t); return s.patients.filter((p) => p.name.toLowerCase().includes(t) || p.id.toLowerCase().includes(t) || (d.length >= 3 && digits(p.phone).includes(d))); }

  function PatientRow({ p, right, onClick, active }) {
    const s = useStore().s;
    return html`<button type="button" className=${cx('prow', active && 'on')} onClick=${onClick}><${Avatar} name=${p.name} size=${36} /><span className="grow left"><b>${p.name}</b><small>${p.id} · ${p.phone}${p.age ? ' · ' + p.age + ' yrs' : ''}</small></span>${right}</button>`;
  }

  /* ---------- Search (Ctrl K) ---------- */
  function SearchFlow() {
    const { s } = useStore(); const sh = useShell(); const [q, setQ] = useState(''); const [tab, setTab] = useState('All'); const ref = useRef();
    useEffect(() => { ref.current && ref.current.focus(); }, []);
    const pts = searchPatients(s, q);
    const ap = q.trim() ? s.appts.filter((a) => a.day >= 0 && a.day < 3 && pts.some((p) => p.id === a.patientId) && a.status !== 'moved').slice(0, 5) : [];
    const inv = q.trim() ? s.payments.filter((p) => p.id.toLowerCase().includes(q.trim().toLowerCase()) || pts.some((x) => x.id === p.patientId)).slice(0, 5) : [];
    const none = q.trim().length >= 3 && !pts.length && !inv.length;
    const recent = ['Ann Joseph', 'Anjali Menon', 'R-1184'];
    return html`<${Panel} title="Search" sub="Name, phone number, patient ID or receipt">
      <div className="search-big"><${Icon} name="search" size=${20} /><input id="search-q" ref=${ref} value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Try “98950”, “Anjali” or “P10042”" />${q && html`<${IconBtn} icon="x" title="Clear" onClick=${() => setQ('')} />`}</div>
      <${Seg} items=${['All', 'Patients', 'Appointments', 'Invoices']} value=${tab} onChange=${setTab} size="sm" />
      ${!q.trim() && html`<div className="stack-sm"><p className="eyebrow">Recent</p><div className="row wrap gap-sm">${recent.map((r) => html`<${Chip} key=${r} tone="neutral" onClick=${() => setQ(r)}>${r}<//>`)}</div></div>`}
      ${none && html`<div className="stack">
        <div className="empty"><span className="tile tile-lg"><${Icon} name="search" size=${22} /></span><b>No patient or booking for “${q}”</b><p>Before registering, ask the patient one question.</p></div>
        <div className="note note-warn"><${Icon} name="phone" size=${20} /><div className="grow"><b>“Did someone else book for you?”</b><small>Search the caller’s name or a family member’s number.</small></div><${Btn} size="sm" icon="refresh" onClick=${() => setQ('')}>Search again</${Btn}></div>
        <div className="row gap-sm"><${Btn} icon="calendar" onClick=${() => sh.open('book', { newName: /\d/.test(q) ? '' : q, newPhone: /\d/.test(q) ? q : '' })}>Book as new</${Btn}><${Btn} v="primary" icon="userplus" onClick=${() => sh.open('register', { name: /\d/.test(q) ? '' : q, phone: /\d/.test(q) ? q : '' })}>New registration</${Btn}></div></div>`}
      ${(tab === 'All' || tab === 'Patients') && pts.length > 0 && html`<div className="stack-sm"><p className="eyebrow">Patients</p>${pts.slice(0, 6).map((p) => html`<${PatientRow} key=${p.id} p=${p} onClick=${() => { sh.close(); sh.go('patients', p.id); }} right=${html`<${Icon} name="chevronright" size=${18} className="muted" />`} />`)}</div>`}
      ${(tab === 'All' || tab === 'Appointments') && ap.length > 0 && html`<div className="stack-sm"><p className="eyebrow">Appointments</p>${ap.map((a) => html`<button type="button" key=${a.id} className="prow" onClick=${() => sh.open('appt', { apptId: a.id })}><span className="tile"><${Icon} name="calendar" size=${18} /></span><span className="grow left"><b>${pat(s, a.patientId).name}</b><small>${dayLabel(s, a.day)} · ${fmt(a.time)} · ${doc(s, a.doctorId).short}</small></span><${StatusChip} status=${a.status} /></button>`)}</div>`}
      ${(tab === 'All' || tab === 'Invoices') && inv.length > 0 && html`<div className="stack-sm"><p className="eyebrow">Invoices</p>${inv.map((p) => html`<div key=${p.id} className="prow"><span className="tile"><${Icon} name="receipt" size=${18} /></span><span className="grow left"><b>${p.id} · ${money(p.amount)}</b><small>${pat(s, p.patientId).name} · ${p.type} · ${p.method} · ${fmt(p.time)}</small></span></div>`)}</div>`}
    </${Panel}>`;
  }

  /* ---------- New patient mini form with duplicate check ---------- */
  function NewPatientFields({ v, set, compact }) {
    const { s } = useStore(); const dups = findByPhone(s, v.phone);
    return html`<div className="stack">
      <${Field} label="Phone number *" id="np-phone" error=${dups.length ? `${dups.length} patient${dups.length > 1 ? 's' : ''} already use this number` : ''}><input id="np-phone" inputMode="tel" value=${v.phone} onInput=${(e) => set({ ...v, phone: e.target.value })} placeholder="98470 12345" /><//>
      ${dups.length > 0 && html`<div className="dup">${dups.map((p) => html`<div key=${p.id} className="row gap-sm"><${Avatar} name=${p.name} size=${32} /><span className="grow left"><b>${p.name}</b><small>${p.id} · ${p.age ? p.age + ' yrs · ' : ''}${(p.tags || []).join(', ') || 'Patient'}</small></span><${Btn} size="sm" onClick=${() => set({ ...v, useExisting: p.id })}>${v.useExisting === p.id ? 'Selected' : 'Use this'}</${Btn}></div>`)}
        <label className="check"><input type="checkbox" checked=${!!v.family} onChange=${(e) => set({ ...v, family: e.target.checked, useExisting: null })} /> New family member on this number</label></div>`}
      ${!v.useExisting && html`<div className="grid2"><${Field} label="Full name *" id="np-name"><input id="np-name" value=${v.name} onInput=${(e) => set({ ...v, name: e.target.value })} placeholder="Annie Joseph" /><//>
        <${Field} label="Age" id="np-age"><input id="np-age" inputMode="numeric" value=${v.age} onInput=${(e) => set({ ...v, age: e.target.value })} placeholder="12" /><//></div>
        ${!compact && html`<${Field} label="Gender" id="np-g"><${Seg} items=${['Female', 'Male', 'Other']} value=${v.gender} onChange=${(g) => set({ ...v, gender: g })} size="sm" /><//>`}`}
    </div>`;
  }
  const npValid = (s, v) => v.useExisting || (v.name.trim().length > 1 && digits(v.phone).length >= 10 && (!findByPhone(s, v.phone).length || v.family));

  /* ---------- Registration ---------- */
  function RegisterFlow({ name = '', phone = '' }) {
    const { s, commit } = useStore(); const sh = useShell();
    const [v, set] = useState({ name, phone, age: '', gender: 'Female', family: false, useExisting: null, reason: '', relation: '', source: 'Walk-in' });
    const ok = npValid(s, v);
    const save = (next) => {
      if (v.useExisting) { sh.open(next, { patientId: v.useExisting }); return; }
      const id = 'P' + s.nextPatient; commit((n) => { L.ops.createPatient(n, { ...v, family: v.family ? v.relation || 'Family number' : '' }); }, `${v.name} registered as ${id}`);
      setTimeout(() => sh.open(next, { patientId: id }), 0);
    };
    return html`<${Panel} title="New registration" sub="Basics only. The doctor adds clinical details later." footer=${html`<span className="muted small grow">Patient ID P${s.nextPatient} is created on save</span><${Btn} disabled=${!ok} icon="calendar" onClick=${() => save('book')}>Save & book</${Btn}><${Btn} v="primary" disabled=${!ok} icon="walk" onClick=${() => save('walkin')}>Save & add to queue</${Btn}>`}>
      <${NewPatientFields} v=${v} set=${set} />
      ${v.family && html`<${Field} label="Relation to number owner" id="np-rel"><input id="np-rel" value=${v.relation} onInput=${(e) => set({ ...v, relation: e.target.value })} placeholder="Daughter of Joseph Mathew" /><//>`}
      <${Field} label="Reason for visit" id="np-reason"><input id="np-reason" value=${v.reason} onInput=${(e) => set({ ...v, reason: e.target.value })} placeholder="Tooth pain, upper front" /><//>
      <${Field} label="How did they find us?" id="np-src"><${Seg} items=${['Walk-in', 'Family', 'Instagram', 'WhatsApp', 'Google']} value=${v.source} onChange=${(x) => set({ ...v, source: x })} size="sm" /><//>
    </${Panel}>`;
  }

  /* ---------- Book appointment ---------- */
  function DayStrip({ s, doctorId, day, setDay }) {
    return html`<div className="daystrip">${Array.from({ length: 14 }, (_, i) => {
      const on = !!hoursFor(s, doctorId, i); const free = on ? freeSlots(s, doctorId, i).length : 0; const d = D.dayDate(s, i);
      return html`<button type="button" key=${i} disabled=${!on} className=${cx('daychip', i === day && 'on', on && free && 'avail')} onClick=${() => setDay(i)}><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</small><b>${d.getDate()}</b><i>${on ? (free ? free + ' free' : 'Full') : 'Off'}</i></button>`;
    })}</div>`;
  }
  function BookFlow(props) {
    const { s, commit } = useStore(); const sh = useShell();
    const [step, setStep] = useState(props.patientId ? 2 : 1);
    const [patientId, setPatientId] = useState(props.patientId || null);
    const [q, setQ] = useState(''); const [isNew, setIsNew] = useState(!!(props.newName || props.newPhone));
    const [np, setNp] = useState({ name: props.newName || '', phone: props.newPhone || '', age: '', gender: 'Female', family: false, useExisting: null });
    const [treatment, setTreatment] = useState(props.treatment || 'Consultation');
    const [doctorId, setDoctorId] = useState(props.doctorId || 'amritha');
    const [source, setSource] = useState(props.source || 'Phone call');
    const best = useMemo(() => patientId || isNew ? L.bestSlot(s, patientId || '__new', doctorId, props.day ?? 0) : null, [s.now, patientId, doctorId, isNew]);
    const [day, setDay] = useState(props.day ?? (best ? best.day : 0)); const [time, setTime] = useState(props.time ?? null);
    const [wa, setWa] = useState(true);
    useEffect(() => { if (props.day == null && best) { setDay(best.day); setTime(null); } }, [doctorId]);
    const slots = freeSlots(s, doctorId, day);
    const p = patientId ? pat(s, patientId) : null;
    const results = searchPatients(s, q).slice(0, 6);
    const canNext1 = patientId || (isNew && npValid(s, np));
    const confirm = () => {
      const src = { 'Phone call': 'call', 'Front desk': 'desk', 'Next visit': 'next', 'WhatsApp lead': 'lead' }[source];
      let name = p ? p.name : np.name;
      commit((n) => { let pid = patientId; if (!pid) pid = np.useExisting || ops.createPatient(n, np); ops.book(n, { patientId: pid, doctorId, day, time, treatment, source: src }); if (props.enquiryId) ops.enquiry(n, props.enquiryId, { status: 'booked' }); },
        `Booked ${name} · ${dayLabel(s, day)} ${fmt(time)} with ${doc(s, doctorId).short}${wa ? ' · WhatsApp confirmation sent' : ''}`);
      sh.close();
    };
    const footer = step === 1 ? html`<span className="grow"></span><${Btn} v="primary" disabled=${!canNext1} iconRight="arrowright" onClick=${() => { if (isNew && np.useExisting) setPatientId(np.useExisting); setStep(2); }}>Next</${Btn}>`
      : step === 2 ? html`<${Btn} onClick=${() => setStep(1)}>Back</${Btn}><span className="grow"></span><${Btn} v="primary" iconRight="arrowright" onClick=${() => setStep(3)}>Pick date & time</${Btn}>`
      : html`<div className="grow left"><b>${time != null ? `${dayLabel(s, day, true)} · ${fmt(time)}` : 'Pick a slot'}</b><small className="muted">${doc(s, doctorId).short} · ${treatment}</small></div><${Btn} onClick=${() => setStep(2)}>Back</${Btn}><${Btn} v="primary" icon="check" disabled=${time == null} onClick=${confirm}>Confirm booking</${Btn}>`;
    return html`<${Panel} title="Book appointment" sub="3 quick steps. The patient gets a WhatsApp confirmation." footer=${footer} wide=${step === 3}>
      <ol className="steps">${['Patient', 'Treatment & doctor', 'Date & time'].map((l, i) => html`<li key=${l} className=${cx(step > i + 1 && 'done', step === i + 1 && 'on')}><i>${step > i + 1 ? html`<${Icon} name="check" size=${12} />` : i + 1}</i>${l}</li>`)}</ol>
      ${step === 1 && html`<div className="stack">
        <${Seg} items=${['Existing patient', 'New patient']} value=${isNew ? 'New patient' : 'Existing patient'} onChange=${(x) => { setIsNew(x === 'New patient'); setPatientId(null); }} />
        ${!isNew ? html`<div className="stack-sm"><div className="search-big"><${Icon} name="search" size=${18} /><input id="bk-q" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Search name, phone or ID" /></div>
          ${(q ? results : s.patients.slice(0, 5)).map((x) => html`<${PatientRow} key=${x.id} p=${x} active=${patientId === x.id} onClick=${() => setPatientId(x.id)} right=${patientId === x.id ? html`<${Icon} name="checkcircle" size=${20} className="blue" />` : null} />`)}
          ${q && !results.length && html`<div className="note note-warn"><${Icon} name="phone" size=${18} /><div className="grow"><b>No match. Booked under another number?</b><small>Search a family member’s number, or switch to New patient.</small></div><${Btn} size="sm" onClick=${() => { setIsNew(true); setNp({ ...np, phone: /\d/.test(q) ? q : '', name: /\d/.test(q) ? '' : q }); }}>New patient</${Btn}></div>`}</div>`
        : html`<${NewPatientFields} v=${np} set=${setNp} compact />`}</div>`}
      ${step === 2 && html`<div className="stack">
        ${p && html`<div className="pcard"><${Avatar} name=${p.name} size=${44} tone="lime" /><span className="grow left"><b>${p.name}</b><small>${p.id} · ${p.phone}</small></span>${(p.tags || []).map((t) => html`<${Chip} key=${t} tone="info">${t}<//>`)}</div>`}
        ${!p && html`<div className="pcard"><${Avatar} name=${np.name || 'New'} size=${44} tone="lime" /><span className="grow left"><b>${np.name}</b><small>New patient · ${np.phone}</small></span></div>`}
        <${Field} label="Booked via" id="bk-src"><${Seg} items=${['Phone call', 'Front desk', 'Next visit', 'WhatsApp lead']} value=${source} onChange=${setSource} size="sm" /><//>
        <div className="grid2"><${Field} label="Treatment" id="bk-tr"><select id="bk-tr" value=${treatment} onChange=${(e) => setTreatment(e.target.value)}>${s.treatments.map((t) => html`<option key=${t.id}>${t.name}</option>`)}</select><//>
          <${Field} label="Doctor" id="bk-doc"><select id="bk-doc" value=${doctorId} onChange=${(e) => setDoctorId(e.target.value)}>${s.doctors.map((d) => html`<option key=${d.id} value=${d.id}>${d.name} · ${d.role}</option>`)}</select><//></div>
        <p className="muted small">${doc(s, doctorId).short} usually takes ${D.avgFor(s, treatment)} min for ${treatment.toLowerCase()}.</p></div>`}
      ${step === 3 && html`<div className="stack">
        <div className="row between"><b>${doc(s, doctorId).name}’s days</b><span className="legend"><i className="lg-avail"></i>In clinic<i className="lg-off"></i>Off</span></div>
        <${DayStrip} s=${s} doctorId=${doctorId} day=${day} setDay=${(d) => { setDay(d); setTime(null); }} />
        <b>Free slots · ${dayLabel(s, day, true)}</b>
        ${slots.length ? html`<div className="slots">${slots.map((t) => html`<button type="button" key=${t} className=${cx('slot', time === t && 'on', best && best.day === day && best.time === t && 'best')} onClick=${() => setTime(t)}>${best && best.day === day && best.time === t && html`<${Icon} name="sparkles" size=${14} />`}${fmt(t)}</button>`)}</div>` : html`<p className="muted">No free slots this day. Pick another date.</p>`}
        ${best && html`<div className="ai-card"><div className="row gap-sm"><${AIBadge} /><b>Best slot: ${dayLabel(s, best.day, true)}, ${fmt(best.time)}</b></div><p>${best.why}</p><div className="row gap-sm"><${Btn} v="primary" size="sm" icon="check" onClick=${() => { setDay(best.day); setTime(best.time); }}>Use this slot</${Btn}></div></div>`}
        <div className="pcard"><span className="tile tile-ok"><${Icon} name="whatsapp" size=${18} /></span><span className="grow left"><b>Send WhatsApp confirmation</b><small>Reminder goes 1 day before and asks the patient to reply YES</small></span><${Toggle} id="bk-wa" on=${wa} onChange=${setWa} label="WhatsApp confirmation" /></div></div>`}
    </${Panel}>`;
  }

  /* ---------- Check-in ---------- */
  function CheckInFlow({ apptId }) {
    const { s, commit } = useStore(); const sh = useShell();
    const a = s.appts.find((x) => x.id === apptId); const p = pat(s, a.patientId);
    const [ok, setOk] = useState(false); const [method, setMethod] = useState('UPI');
    const go = () => { const token = 'T-' + String(s.nextToken).padStart(2, '0'); commit((n) => ops.checkIn(n, apptId, method), `${p.name} checked in · ${money(s.clinic.consultFee)} received · token ${token}`, { silent: true }); sh.open('token', { token, patientId: p.id, doctorId: a.doctorId, method }); };
    return html`<${Panel} title="Check in" sub="Confirm the appointment, take the consultation fee, then give a token." footer=${html`<${Btn} v="ghost" icon="refresh" onClick=${() => sh.open('search')}>Wrong patient?</${Btn}><span className="grow"></span><${Btn} v="primary" icon="rupee" disabled=${!ok} onClick=${go}>Collect ${money(s.clinic.consultFee)} & give token</${Btn}>`}>
      <div className="pcard"><${Avatar} name=${p.name} size=${44} tone="lime" /><span className="grow left"><b>${p.name}</b><small>${p.id} · ${p.phone}</small></span><${Chip} tone="info">${fmt(a.time)}<//></div>
      <div className="box"><h4>1. Confirm appointment</h4>
        <div className="kv"><span>Doctor</span><b>${doc(s, a.doctorId).name}</b></div><div className="kv"><span>Treatment</span><b>${a.treatment}</b></div>
        <div className="kv"><span>Booked via</span><b>${{ call: 'Phone call', desk: 'Front desk', next: 'Next visit', lead: 'WhatsApp lead' }[a.source]}</b></div>
        <div className="kv"><span>Arrived</span><b>${fmt(s.now)}${s.now > a.time + 10 ? ' · ' + (s.now - a.time) + ' min late' : ''}</b></div>
        <label className="check"><input id="ci-ok" type="checkbox" checked=${ok} onChange=${(e) => setOk(e.target.checked)} /> Patient confirmed their name and phone number</label></div>
      <div className="box"><h4>2. Consultation fee</h4><div className="kv"><span>Consultation</span><b>${money(s.clinic.consultFee)}</b></div><div className="kv total"><span>Pay now</span><b>${money(s.clinic.consultFee)}</b></div>
        <div className="note note-info"><${Icon} name="alert" size=${16} /><small>Extra treatment the doctor adds (filling, extraction) is billed after the visit.</small></div>
        <${Seg} items=${['UPI', 'Cash', 'Card']} value=${method} onChange=${setMethod} size="sm" /></div>
      <div className="pcard"><${Token}>T-${String(s.nextToken).padStart(2, '0')}<//><span className="grow left"><b>3. Token after payment</b><small>${D.waitingFor(s, a.doctorId).length} ahead in ${doc(s, a.doctorId).short}’s queue</small></span></div>
    </${Panel}>`;
  }

  function TokenFlow({ token, patientId, doctorId, method }) {
    const { s } = useStore(); const sh = useShell(); const p = pat(s, patientId); const est = D.estimates(s)[token]; const pos = D.waitingFor(s, doctorId).findIndex((q) => q.token === token) + 1;
    const q = s.queue.find((x) => x.token === token);
    return html`<${Panel} modal title="Checked in">
      <div className="token-modal"><span className="ok-circle"><${Icon} name="check" size=${26} /></span>
        <h3>Payment received · ${p.name.split(' ')[0]} is checked in</h3>
        <div className="token-big"><small>CLINIC TOKEN</small><b>${token}</b><span>${p.name} · ${doc(s, doctorId).short}</span></div>
        <div className="row gap-sm center"><${Chip} tone="warn" dot>Waiting<//><${Chip} tone="neutral">${pos ? (pos === 1 ? 'Next in line' : pos + ' in line') : 'In line'}<//>${est != null && html`<${Chip} tone="lime">~${Math.max(0, est - s.now)} min<//>`}</div>
        <div className="box"><div className="kv"><span>Receipt</span><b>#${q ? q.receipt : ''}</b></div><div className="kv"><span>Consultation fee</span><b>${money(s.clinic.consultFee)} · ${method}</b></div></div>
        <div className="row gap-sm"><${Btn} full icon="copy" onClick=${() => { try { navigator.clipboard.writeText(`DentFlow token ${token} for ${p.name}. Receipt ${q ? q.receipt : ''}, ${money(s.clinic.consultFee)} paid.`).catch(() => {}); } catch (e) {} sh.toast('Receipt text copied for WhatsApp'); }}>Copy receipt</${Btn}><${Btn} full v="primary" onClick=${sh.close}>Done</${Btn}></div></div>
    </${Panel}>`;
  }

  /* ---------- Walk-in ---------- */
  function WalkInFlow(props) {
    const { s, commit } = useStore(); const sh = useShell();
    const [mode, setMode] = useState(props.patientId ? 'Registered' : 'Registered');
    const [patientId, setPatientId] = useState(props.patientId || null); const [q, setQ] = useState('');
    const [np, setNp] = useState({ name: '', phone: '', age: '', gender: 'Female', family: false, useExisting: null });
    const [reason, setReason] = useState(''); const [urgency, setUrgency] = useState('routine'); const [doctorId, setDoctorId] = useState('any');
    const [method, setMethod] = useState('UPI'); const [choice, setChoice] = useState('ai');
    const plan = L.walkinPlan(s, urgency, doctorId);
    const ready = (mode === 'Registered' ? patientId : npValid(s, np)) && plan;
    const results = searchPatients(s, q).slice(0, 4);
    const go = () => {
      const token = 'T-' + String(s.nextToken).padStart(2, '0'); const treatment = urgency === 'routine' ? 'Consultation' : 'Pain & swelling';
      const isNewP = mode !== 'Registered' && !np.useExisting;
      const pid = mode === 'Registered' ? patientId : (np.useExisting || 'P' + s.nextPatient);
      commit((n) => { if (isNewP) ops.createPatient(n, { ...np, reason }); ops.walkIn(n, { patientId: pid, doctorId: plan.doctorId, treatment, urgency, priority: plan.kind === 'priority' && choice === 'ai', method, plannedAt: plan.kind === 'gap' ? plan.at : null }); },
        `Walk-in added · token ${token} with ${doc(s, plan.doctorId).short}`, { silent: true });
      setTimeout(() => sh.open('token', { token, patientId: pid, doctorId: plan.doctorId, method }), 0);
    };
    return html`<${Panel} title="Add walk-in" sub="No appointment. Find or register, check urgency, then fit them in." footer=${html`<div className="grow left"><b>Consultation fee ${money(s.clinic.consultFee)}</b><small className="muted">Paid before treatment</small></div><${Btn} icon="calendar" onClick=${() => sh.open('book', { patientId })}>Book later</${Btn}><${Btn} v="primary" icon="rupee" disabled=${!ready} onClick=${go}>Collect & add to queue</${Btn}>`}>
      <h4 className="h4">1. Registered before?</h4>
      <${Seg} items=${['Registered', 'New patient']} value=${mode} onChange=${(m) => { setMode(m); setPatientId(null); }} />
      ${mode === 'Registered' ? html`<div className="stack-sm">${!patientId && html`<div className="search-big"><${Icon} name="search" size=${18} /><input id="wi-q" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Search name, phone or ID" /></div>`}
        ${patientId ? html`<div className="pcard pcard-ok"><${Avatar} name=${pat(s, patientId).name} size=${40} tone="green" /><span className="grow left"><b>${pat(s, patientId).name} · ${patientId}</b><small>${pat(s, patientId).phone} · ${pat(s, patientId).timeline[0] ? 'last visit: ' + pat(s, patientId).timeline[0].t : 'first visit'}</small></span><${Btn} size="sm" v="ghost" onClick=${() => setPatientId(null)}>Change</${Btn}></div>`
          : results.map((x) => html`<${PatientRow} key=${x.id} p=${x} onClick=${() => setPatientId(x.id)} />`)}
        ${!patientId && q && !results.length && html`<div className="note note-warn"><${Icon} name="phone" size=${18} /><div className="grow"><b>Not found. Ask if someone else booked for them.</b><small>Or register them as a new patient.</small></div><${Btn} size="sm" onClick=${() => setMode('New patient')}>New patient</${Btn}></div>`}</div>`
        : html`<${NewPatientFields} v=${np} set=${setNp} compact />`}
      <h4 className="h4">2. Reason and urgency</h4>
      <${Field} label="Reason for visit" id="wi-r"><input id="wi-r" value=${reason} onInput=${(e) => setReason(e.target.value)} placeholder="Pain in lower left tooth since last night" /><//>
      <div className="urg">${[['routine', 'Routine', 'Check-up, cleaning', 'calendar'], ['pain', 'Pain', 'Toothache, sensitivity', 'pulse'], ['emergency', 'Emergency', 'Swelling, bleeding, injury', 'bolt']].map(([k, t, sub, ic]) => html`<button type="button" key=${k} className=${cx('urg-item', 'urg-' + k, urgency === k && 'on')} onClick=${() => setUrgency(k)}><${Icon} name=${ic} size=${20} /><b>${t}</b><small>${sub}</small></button>`)}</div>
      <h4 className="h4">3. Doctor and time</h4>
      <${Field} label="Doctor" id="wi-d"><select id="wi-d" value=${doctorId} onChange=${(e) => setDoctorId(e.target.value)}><option value="any">Any general dentist (refers to a specialist if needed)</option>${s.doctors.filter((d) => hoursFor(s, d.id, 0)).map((d) => html`<option key=${d.id} value=${d.id}>${d.name} · ${d.role}</option>`)}</select><//>
      ${plan ? html`<div className="ai-card"><div className="row gap-sm"><${AIBadge} /><b>${plan.kind === 'priority' ? `Send in next with ${doc(s, plan.doctorId).short}` : plan.kind === 'gap' ? `Fit into the ${fmt(plan.at)} gap` : `Join ${doc(s, plan.doctorId).short}’s queue`}</b></div><p>${plan.text}</p></div>` : html`<div className="note note-warn"><${Icon} name="alert" size=${18} /><small>No doctor is available today. Book a later appointment instead.</small></div>`}
      <${Field} label="Payment method" id="wi-m"><${Seg} items=${['UPI', 'Cash', 'Card']} value=${method} onChange=${setMethod} size="sm" /><//>
    </${Panel}>`;
  }

  /* ---------- Collect balance ---------- */
  function CollectFlow({ token }) {
    const { s, commit } = useStore(); const sh = useShell(); const q = s.queue.find((x) => x.token === token); const p = pat(s, q.patientId);
    const [charges, setCharges] = useState(q.charges || []); const [discount, setDiscount] = useState(0); const [method, setMethod] = useState('UPI'); const [received, setReceived] = useState('');
    const next = L.bestSlot(s, q.patientId, q.doctorId, 7);
    const [bookNext, setBookNext] = useState(true); const [care, setCare] = useState(true);
    const due = charges.reduce((a, c) => a + c.amount, 0) - discount;
    const go = () => { commit((n) => ops.collect(n, token, { charges, discount, method, bookNext: bookNext && next ? { day: next.day, time: next.time } : null, careCall: care }), `${p.name} · ${due > 0 ? money(due) + ' collected' : 'visit completed'}${bookNext && next ? ' · next visit ' + dayLabel(s, next.day, true) : ''}`); sh.close(); };
    return html`<${Panel} title="Collect balance" sub=${`${p.name} · ${token} · treatment done by ${doc(s, q.doctorId).short}`} footer=${html`<${Btn} icon="copy" onClick=${() => { try { navigator.clipboard.writeText(`Bill for ${p.name}: ` + charges.map((c) => `${c.label} ${money(c.amount)}`).join(', ') + `. Total ${money(due)}.`).catch(() => {}); } catch (e) {} sh.toast('Bill text copied'); }}>Copy bill</${Btn}><span className="grow"></span><${Btn} v="primary" icon="rupee" onClick=${go}>${due > 0 ? `Collect ${money(due)} & finish visit` : 'Finish visit'}</${Btn}>`}>
      <div className="box"><h4>Treatment charges</h4>
        <div className="kv"><span>Consultation fee <${Chip} tone="ok">Paid at check-in<//></span><s className="muted">${money(s.clinic.consultFee)}</s></div>
        ${charges.map((c, i) => html`<div className="kv" key=${i}><span>${c.label}</span><span className="row gap-sm"><b>${money(c.amount)}</b><${IconBtn} icon="x" title=${'Remove ' + c.label} onClick=${() => setCharges(charges.filter((_, j) => j !== i))} /></span></div>`)}
        ${discount > 0 && html`<div className="kv"><span>Discount</span><b className="ok">– ${money(discount)}</b></div>`}
        <div className="kv total"><span>Balance to collect</span><b>${money(due)}</b></div></div>
      <div className="stack-sm"><p className="eyebrow">Add charge</p><div className="row wrap gap-sm">${s.priceList.map((c) => html`<${Chip} key=${c.label} tone="neutral" onClick=${() => setCharges([...charges, c])}>+ ${c.label} · ${money(c.amount)}<//>`)}</div>
        <div className="row gap-sm"><${Chip} tone="lime" onClick=${() => setDiscount(discount ? 0 : 200)}>${discount ? 'Remove discount' : 'Senior citizen discount ₹200'}<//></div></div>
      <${Field} label="Payment method" id="co-m"><${Seg} items=${['UPI', 'Cash', 'Card']} value=${method} onChange=${setMethod} size="sm" /><//>
      ${method === 'Cash' && due > 0 && html`<div className="grid2"><${Field} label="Cash received" id="co-r"><input id="co-r" inputMode="numeric" value=${received} onInput=${(e) => setReceived(e.target.value)} placeholder=${String(Math.ceil(due / 500) * 500)} /><//><div className="box"><small className="muted">Return</small><b className="h3">${money(Math.max(0, (+received || 0) - due))}</b></div></div>`}
      <div className="box"><h4>Doctor’s follow-up plan</h4>
        ${next && html`<label className="check"><input type="checkbox" checked=${bookNext} onChange=${(e) => setBookNext(e.target.checked)} /> Book next visit · ${dayLabel(s, next.day, true)}, ${fmt(next.time)} with ${doc(s, q.doctorId).short}</label>`}
        <label className="check"><input type="checkbox" checked=${care} onChange=${(e) => setCare(e.target.checked)} /> 24-hour care call tomorrow (added to Follow-ups)</label></div>
    </${Panel}>`;
  }

  /* ---------- Manage queue (delay) ---------- */
  function ManageFlow({ doctorId }) {
    const { s, commit } = useStore(); const sh = useShell(); const d = doc(s, doctorId); const cur = D.inChair(s, doctorId); const over = D.overBy(s, cur); const est = D.estimates(s);
    const affected = D.waitingFor(s, doctorId); const others = s.doctors.filter((x) => x.id !== doctorId && hoursFor(s, x.id, 0) && s.now < hoursFor(s, x.id, 0)[1]);
    const [choice, setChoice] = useState({});
    const apply = () => {
      commit((n) => { for (const q of affected) { const c = choice[q.token]; if (c && c !== 'keep') ops.moveTo(n, q.token, c); } ops.notifyDelay(n, doctorId); }, `Queue updated · delay message sent to ${affected.length} patients`);
      sh.close();
    };
    return html`<${Panel} title="Manage queue" sub=${`${d.name} is ${Math.max(0, over)} min over the ${cur ? D.avgFor(s, cur.treatment) : 0} min average. Flow AI re-estimated the times below.`} footer=${html`<${Btn} v="ghost" onClick=${sh.close}>Cancel</${Btn}><span className="grow"></span><${Btn} v="primary" icon="send" disabled=${!affected.length} onClick=${apply}>Apply & notify ${affected.length}</${Btn}>`}>
      ${cur && html`<div className=${cx('note', over >= s.settings.hardDelay ? 'note-err' : 'note-warn')}><${Icon} name="danger" size=${20} /><div className="grow"><b>${over >= s.settings.hardDelay ? 'Delay alert sent to you and ' + d.short : 'Running over'}</b><small>${pat(s, cur.patientId).name} · ${cur.treatment} · started ${fmt(cur.startedAt)}</small></div></div>`}
      <h4 className="h4">Affected patients</h4>
      ${affected.length ? affected.map((q) => html`<div className="box" key=${q.token}><div className="row gap-sm"><${Token}>${q.token}<//><span className="grow left"><b>${pat(s, q.patientId).name}</b><small className="muted">Arrived ${fmt(q.arrivedAt)} · ${q.treatment}</small></span><${Chip} tone="lime">New ~${fmt(est[q.token])}<//></div>
        <div className="row wrap gap-sm">${[['keep', `Keep with ${d.short}`], ...others.map((o) => [o.id, `Move to ${o.short} · ${D.doctorStatus(s, o).note.toLowerCase()}`])].map(([k, l]) => html`<button type="button" key=${k} className=${cx('opt', (choice[q.token] || 'keep') === k && 'on')} onClick=${() => setChoice({ ...choice, [q.token]: k })}>${(choice[q.token] || 'keep') === k && html`<${Icon} name="check" size=${14} />`}${l}</button>`)}</div></div>`)
        : html`<${D.Empty} title="Nobody is waiting for ${d.short}" />`}
      <div className="box soft"><div className="row gap-sm"><${Icon} name="whatsapp" size=${18} className="ok" /><small className="grow muted">WhatsApp to ${affected.length} patients · drafted by Flow AI</small></div>
        <p>Hi {name}, ${d.short} is running about ${Math.max(5, over)} minutes late today. Your new estimated time is {new time}. Sorry for the wait. – ${s.clinic.name}</p></div>
    </${Panel}>`;
  }

  /* ---------- Appointment details ---------- */
  function ApptFlow({ apptId }) {
    const { s, commit } = useStore(); const sh = useShell(); const a = s.appts.find((x) => x.id === apptId); const p = pat(s, a.patientId);
    const [mode, setMode] = useState(null); const [day, setDay] = useState(a.day); const [time, setTime] = useState(null); const [doctorId, setDoctorId] = useState(a.doctorId);
    const live = ['unconfirmed', 'confirmed'].includes(a.status);
    return html`<${Panel} title=${p.name} sub=${`${dayLabel(s, a.day, true)} · ${fmt(a.time)} · ${a.treatment}`} footer=${live && !mode ? html`<${Btn} v="danger" onClick=${() => setMode('cancel')}>Cancel</${Btn}><${Btn} onClick=${() => setMode('move')}>Reschedule</${Btn}><span className="grow"></span>${a.status === 'unconfirmed' && html`<${Btn} onClick=${() => commit((n) => ops.confirm(n, a.id), `${p.name} confirmed`)}>Mark confirmed</${Btn}>`}${a.day === 0 && html`<${Btn} v="primary" icon="check" onClick=${() => sh.open('checkin', { apptId: a.id })}>Check in</${Btn}>`}` : null}>
      <div className="pcard"><${Avatar} name=${p.name} size=${44} /><span className="grow left"><b>${p.name}</b><small>${p.id} · ${p.phone}</small></span><${StatusChip} status=${a.status} /></div>
      <div className="box"><div className="kv"><span>Doctor</span><b>${doc(s, a.doctorId).name}</b></div><div className="kv"><span>Booked via</span><b>${{ call: 'Phone call', desk: 'Front desk', next: 'Next visit', lead: 'WhatsApp lead' }[a.source]}</b></div><div className="kv"><span>Reminder</span><b>${s.sentReminders.includes(a.id) ? 'Sent on WhatsApp' : 'Not sent yet'}</b></div></div>
      <div className="row gap-sm"><${Btn} icon="phone" onClick=${() => sh.open('call', { patientId: p.id, context: `About the ${fmt(a.time)} appointment` })}>Call</${Btn}><${Btn} icon="whatsapp" onClick=${() => commit((n) => ops.remind(n, [a.id]), `WhatsApp reminder sent to ${p.name}`)}>Send reminder</${Btn}><${Btn} v="ghost" onClick=${() => { sh.close(); sh.go('patients', p.id); }}>Open profile</${Btn}></div>
      ${mode === 'cancel' && html`<div className="note note-err"><${Icon} name="danger" size=${20} /><div className="grow"><b>Cancel this appointment?</b><small>Flow AI will suggest someone from the waiting list for this slot. Nobody is moved without your OK.</small></div><${Btn} onClick=${() => setMode(null)}>Keep</${Btn}><${Btn} v="danger" onClick=${() => { commit((n) => ops.cancel(n, a.id), `${p.name}'s ${fmt(a.time)} appointment cancelled`); sh.close(); }}>Cancel it</${Btn}></div>`}
      ${mode === 'move' && html`<div className="stack"><${Field} label="Doctor" id="mv-d"><select id="mv-d" value=${doctorId} onChange=${(e) => { setDoctorId(e.target.value); setTime(null); }}>${s.doctors.map((d) => html`<option key=${d.id} value=${d.id}>${d.name}</option>`)}</select><//>
        <${DayStrip} s=${s} doctorId=${doctorId} day=${day} setDay=${(d) => { setDay(d); setTime(null); }} />
        <div className="slots">${freeSlots(s, doctorId, day).map((t) => html`<button type="button" key=${t} className=${cx('slot', time === t && 'on')} onClick=${() => setTime(t)}>${fmt(t)}</button>`)}</div>
        <div className="row gap-sm"><span className="grow"></span><${Btn} onClick=${() => setMode(null)}>Back</${Btn}><${Btn} v="primary" disabled=${time == null} onClick=${() => { commit((n) => ops.reschedule(n, a.id, { day, time, doctorId }), `${p.name} moved to ${dayLabel(s, day, true)} ${fmt(time)} · WhatsApp sent`); sh.close(); }}>Reschedule & notify</${Btn}></div></div>`}
    </${Panel}>`;
  }

  /* ---------- Call helper (phone links are unreliable here, so show the number) ---------- */
  function CallFlow({ patientId, context, followupId }) {
    const { s, commit } = useStore(); const sh = useShell(); const p = pat(s, patientId);
    const f = followupId && s.followups.find((x) => x.id === followupId);
    return html`<${Panel} modal title="Call">
      <div className="stack"><div className="pcard"><${Avatar} name=${p.name} size=${44} /><span className="grow left"><b>${p.name}</b><small>${context || p.id}</small></span></div>
        <div className="callnum"><b>+91 ${p.phone}</b><${Btn} size="sm" icon="copy" onClick=${() => { try { navigator.clipboard.writeText('+91 ' + p.phone).catch(() => {}); } catch (e) {} sh.toast('Number copied'); }}>Copy</${Btn}></div>
        ${f && html`<div className="box soft"><small className="muted">Ask</small><p>${f.kind === 'care' ? 'Any bleeding or swelling? Is the pain under control? Taking the medicines as told?' : 'When can you come for your next visit? Morning or evening?'}</p></div>`}
        ${f ? html`<div className="row wrap gap-sm">${[['fine', 'Feeling fine', 'ok'], ['concern', 'Concern → flag doctor', 'err'], ['noanswer', 'No answer', 'neutral']].map(([k, l]) => html`<${Btn} key=${k} v=${k === 'concern' ? 'danger' : 'secondary'} onClick=${() => { commit((n) => { ops.outcome(n, f.id, k); if (k === 'concern') ops.message(n, f.doctorId, `${p.name} reported a concern on the care call. Please review.`, p.id); }, `${p.name}: ${l.toLowerCase()}`); sh.close(); }}>${l}</${Btn}>`)}</div>`
          : html`<div className="row gap-sm"><${Btn} full onClick=${sh.close}>Close</${Btn}><${Btn} full v="primary" icon="check" onClick=${() => { commit(() => {}, `Call to ${p.name} logged`); sh.close(); }}>Log call</${Btn}></div>`}</div>
    </${Panel}>`;
  }

  /* ---------- Request edit access ---------- */
  function RequestEditFlow({ patientId }) {
    const { s, commit } = useStore(); const sh = useShell(); const p = pat(s, patientId); const author = (p.clinical[0] && p.clinical[0].doc) || 'amritha';
    const [to, setTo] = useState(author); const [reason, setReason] = useState(''); const [access, setAccess] = useState('One-time edit');
    return html`<${Panel} modal title="Request edit access">
      <div className="stack"><div className="row gap-sm"><span className="tile tile-warn"><${Icon} name="lock" size=${20} /></span><div className="grow left"><b className="h3">Request edit access</b><small className="muted">Clinical notes change only with a doctor’s OK. Every change is logged.</small></div><${IconBtn} icon="x" title="Close" onClick=${sh.close} /></div>
        <${Field} label="Reason" id="re-r"><textarea id="re-r" rows="3" value=${reason} onInput=${(e) => setReason(e.target.value)} placeholder="Patient says she is allergic to penicillin. It is not on her record."></textarea><//>
        <p className="eyebrow">Send request to</p>
        ${s.doctors.filter((d) => d.id === author || d.id === 'amritha').map((d) => html`<button type="button" key=${d.id} className=${cx('prow', to === d.id && 'on')} onClick=${() => setTo(d.id)}><${Avatar} name=${d.name} size=${32} tone=${d.tone} /><span className="grow left"><b>${d.name}</b><small>${d.id === author ? 'Wrote the latest note' : d.role}</small></span><i className=${cx('radio', to === d.id && 'on')}></i></button>`)}
        <${Field} label="Access needed" id="re-a"><${Seg} items=${['One-time edit', '30 minutes', 'View history only']} value=${access} onChange=${setAccess} size="sm" /><//>
        <div className="row gap-sm"><span className="grow"></span><${Btn} onClick=${sh.close}>Cancel</${Btn}><${Btn} v="primary" icon="send" disabled=${reason.trim().length < 5} onClick=${() => { commit((n) => { ops.requestEdit(n, { patientId, doctorId: to, reason, access }); ops.message(n, to, `Edit request for ${p.name}'s clinical notes: ${reason}`, patientId); }, `Edit request sent to ${doc(s, to).short}`); sh.close(); }}>Send request</${Btn}></div></div>
    </${Panel}>`;
  }

  /* ---------- Edit basic details ---------- */
  function EditPatientFlow({ patientId }) {
    const { s, commit } = useStore(); const sh = useShell(); const p = pat(s, patientId);
    const [v, set] = useState({ name: p.name, phone: p.phone, age: p.age, address: p.address, allergies: p.allergies, family: p.family });
    return html`<${Panel} title="Basic details" sub="Receptionists can edit these. Clinical notes need a doctor." footer=${html`<span className="grow"></span><${Btn} onClick=${sh.close}>Cancel</${Btn}><${Btn} v="primary" icon="check" onClick=${() => { commit((n) => ops.updatePatient(n, patientId, v), `${v.name}'s details saved`); sh.close(); }}>Save</${Btn}>`}>
      ${[['name', 'Full name'], ['phone', 'Phone number'], ['age', 'Age'], ['address', 'Address'], ['family', 'Family / shared number'], ['allergies', 'Allergies (as told by patient)']].map(([k, l]) => html`<${Field} key=${k} label=${l} id=${'ep-' + k}><input id=${'ep-' + k} value=${v[k] || ''} onInput=${(e) => set({ ...v, [k]: e.target.value })} /><//>`)}
    </${Panel}>`;
  }

  /* ---------- Doctor unavailable → reschedule ---------- */
  function RescheduleFlow({ doctorId, day }) {
    const { s, commit } = useStore(); const sh = useShell(); const d = doc(s, doctorId);
    const affected = s.appts.filter((a) => a.doctorId === doctorId && a.day === day && ['unconfirmed', 'confirmed'].includes(a.status));
    const sugg = useMemo(() => { const out = {}; const fake = JSON.parse(JSON.stringify(s)); for (const a of affected) { const b = L.bestSlot(fake, a.patientId, doctorId, day + 1); if (b) { out[a.id] = b; fake.appts.push({ ...a, id: 'x' + a.id, day: b.day, time: b.time, status: 'confirmed' }); } } return out; }, [affected.length]);
    const [contact, setContact] = useState({});
    const apply = () => { commit((n) => { for (const a of affected) { const b = sugg[a.id]; if (b) ops.reschedule(n, a.id, { day: b.day, time: b.time, doctorId }); } }, `${affected.length} appointments moved · WhatsApp sent`); sh.close(); };
    return html`<${Panel} title=${`Reschedule ${affected.length} appointment${affected.length === 1 ? '' : 's'}`} sub=${`${d.name} is unavailable on ${dayLabel(s, day, true)}. Contact each patient, then move them.`} footer=${html`<span className="grow muted small">${Object.values(contact).filter((x) => x === 'agreed').length} of ${affected.length} agreed · others get a WhatsApp with options</span><${Btn} v="primary" icon="send" disabled=${!affected.length} onClick=${apply}>Reschedule & notify</${Btn}>`}>
      ${affected.length > 0 && html`<div className="ai-card"><div className="row gap-sm"><${AIBadge} /><b>Moved to ${d.short}’s next days, same time of day</b></div><p>I matched each patient to ${d.short}’s nearest free slot after ${dayLabel(s, day, true)}, close to their usual time.</p></div>`}
      ${affected.map((a) => { const b = sugg[a.id]; const st = contact[a.id] || 'none'; return html`<div className="box" key=${a.id}><div className="row gap-sm"><${Avatar} name=${pat(s, a.patientId).name} size=${32} /><span className="grow left"><b>${pat(s, a.patientId).name}</b><small><s className="muted">${fmt(a.time)} · ${a.treatment}</s> → <b className="blue">${b ? `${dayLabel(s, b.day, true)} · ${fmt(b.time)}` : 'No slot found'}</b></small></span>
        <${IconBtn} icon="phone" title="Call" onClick=${() => sh.open('call', { patientId: a.patientId, context: `Doctor unavailable on ${dayLabel(s, day, true)}` })} /></div>
        <${Seg} size="sm" items=${[{ value: 'none', label: 'Not contacted' }, { value: 'agreed', label: 'Agreed' }, { value: 'noanswer', label: 'No answer' }]} value=${st} onChange=${(x) => setContact({ ...contact, [a.id]: x })} /></div>`; })}
      ${!affected.length && html`<${D.Empty} title="No bookings to move" />`}
    </${Panel}>`;
  }

  /* ---------- Quick add (mobile +) ---------- */
  function QuickAdd() {
    const sh = useShell();
    return html`<${Panel} title="Quick add">
      <div className="quick">${[['walkin', 'walk', 'Add walk-in', 'No appointment · fit into the queue'], ['book', 'calendar', 'Book appointment', 'Phone call, front desk or next visit'], ['register', 'userplus', 'New registration', 'Basics only, duplicate check by phone'], ['ai', 'sparkles', 'Ask Flow AI', 'Suggestions and questions']].map(([f, ic, t, sub]) => html`<button type="button" key=${f} className="quick-item" onClick=${() => sh.open(f)}><span className=${cx('tile', f === 'ai' && 'tile-lime')}><${Icon} name=${ic} size=${22} /></span><span className="grow left"><b>${t}</b><small>${sub}</small></span><${Icon} name="chevronright" size=${18} className="muted" /></button>`)}</div>
    </${Panel}>`;
  }

  /* ---------- Flow AI panel: two calm tabs instead of one long scroll ---------- */
  const PROMPTS = ['Who is waiting longest?', 'Which doctor is late?', 'Free slots today', 'Today’s collection', 'Unconfirmed for tomorrow'];
  /* light markdown for Flow AI replies: **bold**, bullet lines, paragraphs */
  const md = (t) => String(t || '').split(/\n{2,}/).map((para, i) => {
    const lines = para.split('\n'); const bullets = lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l));
    const inline = (x) => x.split(/(\*\*[^*]+\*\*)/g).map((y, k) => (/^\*\*/.test(y) ? html`<b key=${k}>${y.slice(2, -2)}</b>` : y));
    return bullets ? html`<ul key=${i}>${lines.map((l, k) => html`<li key=${k}>${inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ''))}</li>`)}</ul>` : html`<p key=${i}>${lines.map((l, k) => html`${k > 0 && html`<br />`}${inline(l)}`)}</p>`;
  });
  const KIND = { followup: 'Follow-up', consent: 'Consent', lead: 'Enquiry', delay: 'Delay', fill: 'Free slot', remind: 'Reminder', calls: 'Care calls', bill: 'Billing' };
  const CHIP = (x) => (x.kind === 'followup' ? `Call ${x.title}` : x.kind === 'consent' ? 'Send consent links' : x.kind === 'lead' ? 'Reply to enquiry' : x.action);
  function AIPanel({ q: firstQ }) {
    const { s, commit, undo } = useStore(); const sh = useShell(); const sugg = L.suggestions(s);
    const first = (s.user.name || '').split(' ')[0];
    const hello = { me: false, text: sugg.length ? `Hi ${first}! **${sugg.length} suggestion${sugg.length > 1 ? 's' : ''}** need your OK.` : `Hi ${first}! Nothing needs your OK right now. Ask me anything about today, a patient, or the clinic.`, chips: true };
    const [chat, setChat] = useState([hello]); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false); const [tab, setTab] = useState('chat');
    const box = useRef(); const inp = useRef(); const alive = useRef(true);
    useEffect(() => () => { alive.current = false; }, []);
    useEffect(() => { if (box.current) box.current.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [chat.length, busy]);
    useEffect(() => { if (firstQ) ask(firstQ); else if (inp.current && !sh.mobile) inp.current.focus(); }, []);
    const ask = (text) => {
      text = (text || '').trim(); if (!text || busy) return; setQ(''); setTab('chat');
      const hist = [...chat.filter((m) => !m.chips && !m.sys), { me: true, text }];
      setChat((c) => [...c, { me: true, text }]); setBusy(true);
      const messages = hist.slice(-12).map((m) => ({ role: m.me ? 'user' : 'assistant', content: m.text }));
      D.askFlow(messages, L.context(s)).then((t) => ({ text: t }), () => L.answer(s, text)).then((a) => { if (!alive.current) return; setBusy(false); setChat((c) => [...c, { me: false, ...a }]); });
    };
    const runAction = (a) => { if (a.run) a.run(commit); else if (a.log) commit(() => {}, a.log, { ai: true }); else if (a.go) { sh.close(); sh.go(a.go, a.goId); } else if (a.open) sh.open(a.open.flow, a.open); };
    const approve = (x) => { setChat((c) => [...c, { me: true, text: CHIP(x) }, { me: false, sys: true, text: x.go ? `Opening **${KIND[x.kind] || 'it'}**…` : `Done: **${x.title}**. ${x.kind === 'consent' ? 'Each patient gets a WhatsApp link to sign.' : x.kind === 'followup' ? 'I marked the call as made.' : ''}` }]); setTimeout(() => runAction(x), x.go ? 350 : 0); };
    const review = (x) => { if (x.open) sh.open(x.open.flow, x.open); else if (x.go) { sh.close(); sh.go(x.go, x.goId); } else setChat((c) => [...c, { me: false, sys: true, text: x.body }]); };
    const skip = (x) => commit((n) => n.dismissed.push(x.id), null);
    const last = s.log.find((l) => l.ai);
    const chatPane = html`<section className="fx-chat"><h3>Chat with Flow</h3>
      <div className="fx-msgs" ref=${box} aria-live="polite">${chat.map((m, i) => m.me ? html`<div key=${i} className="fx-b me">${m.text}</div>`
        : html`<div key=${i} className="fx-row"><span className="fa-orb fx-av"></span><div className="grow left"><div className="fx-b">${md(m.text)}</div>
          ${m.chips && sugg.length > 0 && html`<div className="fx-chips">${sugg.slice(0, 3).map((x) => html`<button type="button" key=${x.id} onClick=${() => approve(x)}>${CHIP(x)}</button>`)}</div>`}
          ${m.chips && html`<div className="fx-chips fx-chips-q">${['What is Flow AI?', 'Who is waiting longest?', 'Free slots today'].map((x) => html`<button type="button" key=${x} onClick=${() => ask(x)}>${x}</button>`)}</div>`}
          ${m.actions && m.actions.length > 0 && html`<div className="fx-chips">${m.actions.map((a) => html`<button type="button" key=${a.label} onClick=${() => runAction(a)}>${a.label}</button>`)}</div>`}</div></div>`)}
        ${busy && html`<div className="fx-row"><span className="fa-orb fx-av"></span><div className="fx-b fx-typing"><i></i><i></i><i></i></div></div>`}</div>
      <form className="fx-ask" onSubmit=${(e) => { e.preventDefault(); ask(q); }}><span className="fa-orb sm"></span><input ref=${inp} value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Ask Flow anything…" aria-label="Ask Flow AI" /><button type="submit" className="fx-send" disabled=${!q.trim() || busy} aria-label="Send"><${Icon} name="send" size=${18} /></button></form></section>`;
    const okPane = html`<section className="fx-ok"><div className="row"><h3 className="grow">Needs your OK</h3>${sugg.length > 0 && html`<span className="fx-count">${sugg.length}</span>`}</div>
      <div className="fx-list">${sugg.map((x) => html`<article key=${x.id} className="fx-card"><div className="row gap-sm" style=${{ alignItems: 'flex-start' }}><span className="fx-ic"><${Icon} name=${x.icon || 'sparkles'} size=${22} /></span><div className="grow left"><small className="fx-kind">${KIND[x.kind] || 'Suggestion'}</small><b>${x.title}</b><span className="fx-sub">${x.sub || x.body.replace(/<[^>]+>/g, '')}</span></div></div>
          <div className="fx-acts"><button type="button" className="fx-go" onClick=${() => approve(x)}>${(x.action || 'Open').replace(/ \d+$/, '')}</button><button type="button" className="fx-rev" onClick=${() => review(x)}>Review</button><button type="button" className="fx-skip" onClick=${() => skip(x)}>Skip</button></div></article>`)}
        ${!sugg.length && html`<div className="fx-empty"><${Icon} name="checkcircle" size=${26} /><b>All caught up</b><small>New suggestions appear here as the day moves.</small></div>`}</div>
      ${last && html`<div className="fx-last"><${Icon} name="checkcircle" size=${16} /><small className="grow">Last approved: ${last.text}</small>${s.log[0] && s.log[0].id === last.id && html`<button type="button" onClick=${undo}>Undo</button>`}</div>`}</section>`;
    useEffect(() => { const k = (e) => { if (e.key === 'Escape') sh.close(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
    return html`<div className="fx-back" onMouseDown=${(e) => e.target === e.currentTarget && sh.close()}><div className="fx" role="dialog" aria-modal="true" aria-label="Flow AI">
      <header className="fx-head"><span className="fa-orb fx-orb"></span><div className="grow left"><b>Flow AI</b><small><i></i>Pending works · ${sugg.length}</small></div>
        <button type="button" className="fx-x" onClick=${sh.close} aria-label="Minimize Flow AI" title="Minimize"><${Icon} name="shrink" size=${19} /></button></header>
      ${sh.mobile && html`<div className="fx-tabs"><button type="button" className=${cx(tab === 'chat' && 'on')} onClick=${() => setTab('chat')}>Chat</button><button type="button" className=${cx(tab === 'ok' && 'on')} onClick=${() => setTab('ok')}>Needs your OK${sugg.length ? ' · ' + sugg.length : ''}</button></div>`}
      <div className="fx-body">${(!sh.mobile || tab === 'chat') && chatPane}${(!sh.mobile || tab === 'ok') && okPane}</div></div></div>`;
  }

  function Suggestion({ x }) {
    const { commit } = useStore(); const sh = useShell(); const [more, setMore] = useState(false);
    const approve = () => { if (x.run) x.run(commit); else if (x.go) { sh.close(); sh.go(x.go, x.goId); } else if (x.open) sh.open(x.open.flow, x.open); };
    const edit = () => { if (x.open) sh.open(x.open.flow, x.open); else if (x.go) { sh.close(); sh.go(x.go, x.goId); } else sh.open('ai'); };
    return html`<div className="ai-card ai-sug"><div className="ai-sug-h"><span className="ai-dot"><${Icon} name="sparkles" size=${13} /></span><b className="grow">${x.title}</b></div>
      <p className=${cx(!more && 'clamp')}>${x.body}</p>
      <div className="ai-sug-a"><${Btn} v="primary" size="sm" icon="check" onClick=${approve}>${x.action}</${Btn}>${(x.open || x.run) && html`<${Btn} size="sm" onClick=${edit}>${x.open ? 'Review' : 'Edit'}</${Btn}>`}<span className="grow"></span>
        <button type="button" className="ai-link" onClick=${() => setMore(!more)}>${more ? 'Less' : 'Details'}</button><${IconBtn} icon="x" title="Dismiss" onClick=${() => commit((n) => n.dismissed.push(x.id), null)} /></div></div>`;
  }

  const FLOWS = { search: SearchFlow, register: RegisterFlow, book: BookFlow, checkin: CheckInFlow, token: TokenFlow, walkin: WalkInFlow, collect: CollectFlow, manage: ManageFlow, appt: ApptFlow, call: CallFlow, requestEdit: RequestEditFlow, editPatient: EditPatientFlow, reschedule: RescheduleFlow, quick: QuickAdd, ai: AIPanel };
  function OverlayHost() { const sh = useShell(); if (!sh.overlay) return null; const C = FLOWS[sh.overlay.flow]; return C ? html`<${C} key=${sh.overlay.key} ...${sh.overlay.props} />` : null; }

  window.DFF = { OverlayHost, Suggestion, Panel, searchPatients };
})();
