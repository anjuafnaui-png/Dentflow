/* DentFlow clinic operations and the Flow AI rules. Ops mutate a draft copy of state. */
(function () {
  const D = window.DF;
  const { fmt, money, pat, doc, avgFor, freeSlots, waitingFor, inChair, overBy, estimates, delays, liveAppts, hoursFor, dayLabel } = D;

  const receipt = (n) => 'R-' + (n.nextReceipt++);
  const pay = (n, patientId, type, method, amount) => { const id = receipt(n); n.payments.unshift({ id, patientId, type, method, amount, time: n.now }); return id; };
  const tokenNo = (n) => 'T-' + String(n.nextToken++).padStart(2, '0');

  const ops = {
    createPatient(n, d) {
      const id = 'P' + (n.nextPatient++);
      n.patients.unshift({ id, name: d.name.trim(), phone: d.phone.trim(), age: +d.age || '', gender: d.gender || '', family: d.family || '', tags: [], balance: 0,
        allergies: 'None recorded', address: d.address || '', clinical: [], timeline: [], files: [], reason: d.reason || '', isNew: true, source: d.source || 'Walk-in' });
      return id;
    },
    book(n, { patientId, doctorId, day, time, treatment, source = 'desk', confirmed = false }) {
      const id = 'A' + (n.nextAppt++);
      n.appts.push({ id, patientId, doctorId, day, time, duration: Math.max(30, Math.ceil(avgFor(n, treatment) / 30) * 30), treatment, status: confirmed ? 'confirmed' : 'unconfirmed', source, bookedAt: n.now });
      return id;
    },
    checkIn(n, apptId, method) {
      const a = n.appts.find((x) => x.id === apptId); a.status = 'checked';
      const token = tokenNo(n);
      n.queue.push({ token, patientId: a.patientId, doctorId: a.doctorId, treatment: a.treatment, kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: n.now, charges: [], consultPaid: true, apptId, receipt: pay(n, a.patientId, 'Consultation', method, n.clinic.consultFee) });
      return token;
    },
    walkIn(n, { patientId, doctorId, treatment, urgency, priority, method, plannedAt }) {
      const token = tokenNo(n);
      n.queue.push({ token, patientId, doctorId, treatment, kind: 'walkin', urgency, priority: !!priority, plannedAt: plannedAt || null, status: 'waiting', arrivedAt: n.now, charges: [], consultPaid: true, receipt: pay(n, patientId, 'Consultation', method, n.clinic.consultFee) });
      return token;
    },
    callIn(n, token) { const q = n.queue.find((x) => x.token === token);
      const cur = n.queue.find((x) => x.status === 'in' && x.doctorId === q.doctorId && x.token !== token); if (cur) ops.markDone(n, cur.token);
      q.status = 'in'; q.startedAt = n.now; q.priority = false; if (n.busy) delete n.busy[q.doctorId]; if (n.arrived && !n.arrived.includes(q.doctorId)) n.arrived.push(q.doctorId); },
    arrived(n, id) { n.arrived = [...(n.arrived || []), id]; },
    markDone(n, token) {
      const q = n.queue.find((x) => x.token === token); q.status = 'billing'; q.doneAt = n.now;
      const p = n.patients.find((x) => x.id === q.patientId); if (p) p.timeline.unshift({ day: 0, t: q.treatment, doc: q.doctorId, paid: n.clinic.consultFee });
    },
    collect(n, token, { charges, discount = 0, method, bookNext, careCall }) {
      const q = n.queue.find((x) => x.token === token); q.charges = charges; q.discount = discount;
      const due = charges.reduce((a, c) => a + c.amount, 0) - discount;
      if (due > 0) q.balanceReceipt = pay(n, q.patientId, 'Treatment', method, due);
      q.status = 'done'; q.balancePaid = true;
      const p = n.patients.find((x) => x.id === q.patientId); if (p && p.timeline[0]) p.timeline[0].paid = n.clinic.consultFee + Math.max(0, due);
      if (bookNext) ops.book(n, { patientId: q.patientId, doctorId: q.doctorId, day: bookNext.day, time: bookNext.time, treatment: bookNext.treatment || q.treatment, source: 'next', confirmed: true });
      if (careCall) n.followups.unshift({ id: 'F' + D.uid(), patientId: q.patientId, kind: 'care', title: '24-hour care check', note: `${q.treatment} today · ${doc(n, q.doctorId).short}`, doctorId: q.doctorId, status: 'tomorrow' });
      return due;
    },
    undoCheckIn(n, token) {
      const q = n.queue.find((x) => x.token === token); n.queue = n.queue.filter((x) => x.token !== token);
      if (q.apptId) { const a = n.appts.find((x) => x.id === q.apptId); if (a) a.status = 'confirmed'; }
      if (q.receipt) n.payments = n.payments.filter((p) => p.id !== q.receipt);
    },
    moveTo(n, token, doctorId) { const q = n.queue.find((x) => x.token === token); q.doctorId = doctorId; },
    cancel(n, apptId) { const a = n.appts.find((x) => x.id === apptId); a.status = 'cancelled'; a.cancelledAt = n.now; },
    confirm(n, apptId) { const a = n.appts.find((x) => x.id === apptId); a.status = 'confirmed'; },
    reschedule(n, apptId, { day, time, doctorId }) {
      const a = n.appts.find((x) => x.id === apptId); a.status = 'moved';
      return ops.book(n, { patientId: a.patientId, doctorId: doctorId || a.doctorId, day, time, treatment: a.treatment, source: a.source, confirmed: true });
    },
    unavailable(n, doctorId, day) { if (!n.unavailable.some((u) => u.doctorId === doctorId && u.day === day)) n.unavailable.push({ doctorId, day }); },
    notifyDelay(n, doctorId, o = {}) { n.notified.push({ doctorId, time: n.now, minutes: o.minutes, count: o.count });
      if (o.minutes) { n.delaySet = { ...(n.delaySet || {}), [doctorId]: o.minutes }; ops.team(n, `${o.by || 'Reception'} set ${doc(n, doctorId).short}’s delay to ${o.minutes} min and told ${o.count || 0} patient${o.count === 1 ? '' : 's'} on WhatsApp`, doctorId, o.by); } },
    /* a notice every team member (doctor, assistants, manager) sees in Notifications */
    team(n, text, doctorId, by) { n.teamNotices = [{ id: D.uid(), text, time: n.now, doctorId, by }, ...(n.teamNotices || [])].slice(0, 30); },
    remind(n, ids) { for (const id of ids) if (!n.sentReminders.includes(id)) n.sentReminders.push(id); },
    fill(n, cancelledId, patientId, waitId) {
      const c = n.appts.find((x) => x.id === cancelledId); c.refilled = true;
      const id = ops.book(n, { patientId, doctorId: c.doctorId, day: c.day, time: c.time, treatment: c.treatment, source: 'call' });
      if (waitId) n.waitlist = n.waitlist.filter((w) => w.id !== waitId);
      return id;
    },
    outcome(n, id, status) { const f = n.followups.find((x) => x.id === id); f.status = status; f.at = n.now; },
    enquiry(n, id, patch) { const e = n.enquiries.find((x) => x.id === id); Object.assign(e, patch); },
    reply(n, id, text) { const e = n.enquiries.find((x) => x.id === id); e.messages.push({ from: 'us', text, time: n.now }); if (e.status === 'new') e.status = 'contacted'; },
    message(n, threadId, text, flag) { const t = n.threads.find((x) => x.id === threadId); t.messages.push({ from: 'us', text, time: n.now, flag }); t.unread = 0; },
    requestEdit(n, r) { n.editRequests.unshift({ id: 'R' + D.uid(), status: 'pending', time: n.now, ...r }); },
    updatePatient(n, id, patch) { Object.assign(n.patients.find((p) => p.id === id), patch); },
  };

  // edit requests are approved by the doctor a few minutes after they are sent (simulated)
  const requestStatus = (s, r) => (r.status === 'pending' && s.now - r.time >= 3 ? 'approved' : r.status);

  /* doctors 30+ minutes behind: not arrived yet, busy, or running over. Everyone still to see them is affected. */
  function bigDelays(s) {
    const lim = s.settings.managerAlert || 30; const out = [];
    for (const d of s.doctors) {
      const h = hoursFor(s, d.id, 0); if (!h || s.now >= h[1]) continue;
      const lt = D.lateDocs(s).find((x) => x.doctor.id === d.id); const q = inChair(s, d.id); const o = overBy(s, q);
      const mins = lt ? lt.late : o; if (mins < lim) continue;
      const waiting = waitingFor(s, d.id); const est = estimates(s);
      const later = s.appts.filter((a) => a.day === 0 && a.doctorId === d.id && a.time >= s.now && ['confirmed', 'unconfirmed'].includes(a.status) && !s.queue.some((x) => x.patientId === a.patientId && x.status !== 'done'));
      const people = [...waiting.map((w) => ({ id: w.token, patientId: w.patientId, when: est[w.token], what: 'Waiting · token ' + w.token.replace('T-', '') })), ...later.map((a) => ({ id: a.id, patientId: a.patientId, when: a.time + mins, what: 'Booked ' + fmt(a.time) }))];
      out.push({ doctor: d, mins, reason: lt ? 'not arrived' : 'running over', item: q, people });
    }
    return out;
  }

  /* ---------- Flow AI suggestions ---------- */
  function suggestions(s) {
    const out = [];
    /* the three everyday asks first: a follow-up call, unsigned consent forms, a new enquiry */
    const fu = s.followups.filter((f) => f.kind !== 'care' && f.status === 'due' && /today/.test(f.note));
    for (const f of fu.slice(0, 1)) { const p = pat(s, f.patientId);
      out.push({ id: 'fu-' + f.id, kind: 'followup', label: 'Follow-up', icon: 'phone', tone: 'info', title: p.name, sub: `${f.title} · due today`,
        body: `${p.name} (${p.phone}) is due for a ${f.title.toLowerCase()} today. ${f.note.split(' · ')[0]}. Call to book a time with ${doc(s, f.doctorId).short}.`,
        action: 'Call', confirm: { kind: 'call', to: [{ patientId: p.id }], why: `${f.title} · ${f.note}` },
        run: (c) => c((n) => { const x = n.followups.find((y) => y.id === f.id); if (x) x.status = 'called'; }, `Call to ${p.name} logged`, { ai: true }) }); }
    const cons = s.patients.filter((p) => p.consentPending);
    if (cons.length) out.push({ id: 'consent-' + cons.length, kind: 'consent', label: 'Consent', icon: 'file', tone: 'info', title: `${cons.length} consent form${cons.length > 1 ? 's' : ''} unsigned`, sub: cons.map((p) => p.name).join(', '),
      body: `${cons.map((p) => p.name).join(' and ')} ${cons.length > 1 ? 'have' : 'has'} a consent form to sign before treatment. I can send each a WhatsApp link to sign on their phone.`,
      action: 'Send', confirm: { kind: 'send', to: cons.map((p) => ({ patientId: p.id, sub: 'Consent form · treatment' })), msg: 'Hi {name}, please sign your consent form before your treatment at ' + s.clinic.name + ': https://dentflow.app/c/{code}. Takes 1 minute.', what: 'A WhatsApp link to sign the consent form' },
      run: (c) => c((n) => { n.patients.forEach((p) => { if (p.consentPending) { p.consentPending = false; p.consentSent = true; } }); }, `Consent links sent to ${cons.length} patient${cons.length > 1 ? 's' : ''} on WhatsApp`, { ai: true }) });
    const lead0 = s.enquiries.filter((e) => e.status === 'new').sort((a, b) => b.time - a.time)[0];
    if (lead0) out.push({ id: 'lead-' + lead0.id, kind: 'lead', label: 'Enquiry', icon: 'chat', tone: 'info', title: 'New enquiry', sub: `${lead0.topic} · ${Math.max(1, s.now - lead0.time)} min ago`,
      body: `${lead0.name} asked on ${lead0.source} about ${lead0.topic.toLowerCase()}. I drafted a reply with real free slots.`, action: 'Reply', go: 'enquiries', goId: lead0.id });
    const est = estimates(s);
    for (const dl of bigDelays(s)) {
      const already = s.notified.some((x) => x.doctorId === dl.doctor.id && s.now - x.time < 30);
      if (already || !dl.people.length) continue;
      out.push({ id: 'delay-' + dl.doctor.id, kind: 'delay', label: 'Delay', icon: 'clock', tone: 'err', title: `${dl.doctor.short} is ${D.fmtDur(dl.mins)} late`, sub: `${dl.people.length} patients to inform`,
        body: `${dl.doctor.short} is ${dl.reason === 'not arrived' ? 'not in yet' : 'running over'} by ${D.fmtDur(dl.mins)}. I worked out new times for ${dl.people.length} patient${dl.people.length > 1 ? 's' : ''} still to see ${dl.doctor.short}.`,
        action: 'Inform', delay: dl.doctor.id });
    }
    const cancelled = s.appts.filter((a) => a.day === 0 && a.status === 'cancelled' && !a.refilled && a.time > s.now);
    for (const c of cancelled) {
      const w = s.waitlist.find((x) => x.doctorId === c.doctorId) || s.waitlist.find((x) => x.doctorId === 'any');
      if (!w) continue;
      out.push({ id: 'fill-' + c.id, kind: 'fill', icon: 'calendar', tone: 'info',
        title: `Fill the ${fmt(c.time)} gap`,
        body: `${pat(s, c.patientId).name} cancelled ${doc(s, c.doctorId).short}'s ${fmt(c.time)} slot. ${pat(s, w.patientId).name} is on the waiting list (${w.note.toLowerCase()}). Nobody moves until you approve.`,
        action: `Offer to ${pat(s, w.patientId).name.split(' ')[0]}`, confirm: { kind: 'whatsapp', to: [{ patientId: w.patientId }], msg: `Hi {name}, a ${fmt(c.time)} slot with ${doc(s, c.doctorId).short} opened up today. Shall I book it for you? Reply YES.` },
        run: (cm) => cm((n) => ops.fill(n, c.id, w.patientId, w.id), `${fmt(c.time)} slot offered to ${pat(s, w.patientId).name} on WhatsApp`, { ai: true }) });
    }
    for (const g of gapFills(s).slice(0, 1)) out.push({ id: 'gap-' + g.doctor.id + g.time, kind: 'gap', label: 'Free slot', icon: 'sparkles', tone: 'info', title: `Fill ${g.doctor.short}’s ${fmt(g.time)} gap`, sub: `Offer to ${pat(s, g.patientId).name} · ${g.why}`,
      body: `${g.doctor.short} is free at ${fmt(g.time)}. ${pat(s, g.patientId).name} ${g.why}. I drafted a WhatsApp offering the slot. Nothing is booked until they reply YES.`,
      action: 'Offer slot', confirm: { kind: 'whatsapp', to: [{ patientId: g.patientId }], msg: `Hi {name}, ${g.doctor.short} has a free slot today at ${fmt(g.time)}. Would you like it? Reply YES and I’ll book it.` },
      run: (c) => c((n) => { n.offered = [...(n.offered || []), g.doctor.id + g.time]; }, `${fmt(g.time)} slot offered to ${pat(s, g.patientId).name} on WhatsApp`, { ai: true }) });
    const tom = s.appts.filter((a) => a.day === 1 && a.status === 'unconfirmed' && !s.sentReminders.includes(a.id));
    if (tom.length) out.push({ id: 'remind-' + tom.length, kind: 'remind', icon: 'send', tone: 'lime',
      title: `Remind ${tom.length} unconfirmed for tomorrow`,
      body: `WhatsApp: “Hi {name}, please reply YES to confirm your visit tomorrow at {time} with {doctor}.” No reply by 6 PM puts them on your call list.`,
      action: `Send to ${tom.length}`, confirm: { kind: 'send', to: tom.map((a) => ({ patientId: a.patientId, sub: `${fmt(a.time)} · ${doc(s, a.doctorId).short}` })), msg: 'Hi {name}, please reply YES to confirm your visit tomorrow at {time} with {doctor}. – ' + s.clinic.name, what: 'A WhatsApp reminder for tomorrow' }, run: (c) => c((n) => ops.remind(n, tom.map((a) => a.id)), `Reminders sent to ${tom.length} patients for tomorrow`, { ai: true }) });
    const today = s.appts.filter((a) => a.day === 0 && a.status === 'unconfirmed' && a.time > s.now && !s.sentReminders.includes(a.id));
    if (today.length) out.push({ id: 'today-' + today.length, kind: 'remind', icon: 'whatsapp', tone: 'lime',
      title: `${today.length} later today not confirmed`,
      body: today.map((a) => `${pat(s, a.patientId).name} ${fmt(a.time)}`).join(' · ') + '. I can send a confirm-or-reschedule message now.',
      action: 'Send message', confirm: { kind: 'send', to: today.map((a) => ({ patientId: a.patientId, sub: `${fmt(a.time)} · ${doc(s, a.doctorId).short}` })), msg: 'Hi {name}, can you confirm your visit today at {time} with {doctor}? Reply YES, or tell us a better time.', what: 'A confirm-or-reschedule WhatsApp' }, run: (c) => c((n) => ops.remind(n, today.map((a) => a.id)), `Confirmation request sent to ${today.length} patients for today`, { ai: true }) });
    const care = s.followups.filter((f) => f.kind === 'care' && f.status === 'due');
    if (care.length) out.push({ id: 'care-' + care.length, kind: 'calls', icon: 'phone', tone: 'info',
      title: `${care.length} care-check calls due`,
      body: `24-hour checks for yesterday’s treatments: ${care.map((f) => pat(s, f.patientId).name).join(', ')}. I opened them as a call list with what to ask.`,
      action: 'Open call list', go: 'followups' });
    for (const q of D.pendingBills(s)) out.push({ id: 'bill-' + q.token, kind: 'bill', icon: 'rupee', tone: 'warn',
      title: `Collect ${money(D.balanceOf(q))} from ${pat(s, q.patientId).name.split(' ')[0]}`,
      body: `${doc(s, q.doctorId).short} added ${q.charges.map((c) => c.label.toLowerCase()).join(', ') || 'treatment charges'}. Consultation fee already paid.`,
      action: 'Collect', open: { flow: 'collect', token: q.token } });
    return out.filter((x) => !s.dismissed.includes(x.id));
  }

  /* free slots soon, matched with people who want an earlier visit (waiting list, due follow-ups) */
  function gapFills(s) {
    const out = []; const used = new Set();
    const wants = [...s.waitlist.map((w) => ({ patientId: w.patientId, doctorId: w.doctorId, why: 'is on the waiting list (' + w.note.toLowerCase() + ')' })),
      ...s.followups.filter((f) => f.status === 'due' && f.kind !== 'care').map((f) => ({ patientId: f.patientId, doctorId: f.doctorId, why: 'is due for a ' + f.title.toLowerCase() }))];
    for (const d of s.doctors) {
      const t = freeSlots(s, d.id, 0).find((x) => x >= s.now + 20 && x <= s.now + 150); if (t == null || (s.offered || []).includes(d.id + t)) continue;
      const w = wants.find((x) => !used.has(x.patientId) && (x.doctorId === d.id || x.doctorId === 'any') && !s.appts.some((a) => a.patientId === x.patientId && a.day === 0 && a.status !== 'cancelled'));
      if (w) { used.add(w.patientId); out.push({ doctor: d, time: t, patientId: w.patientId, why: w.why }); }
    }
    return out;
  }

  function draftReply(s, e) {
    const slots = [];
    for (let d = 1; d < 6 && slots.length < 2; d++) for (const dc of s.doctors) { const f = freeSlots(s, dc.id, d).filter((t) => t >= 11 * 60); if (f.length && slots.length < 2 && dc.id !== 'rahul') slots.push(`${dayLabel(s, d, true)} at ${fmt(f[0])} with ${dc.short}`); }
    const topic = e.topic.toLowerCase();
    const price = topic.includes('whiten') ? 'In-clinic whitening takes about an hour and starts from ₹6,000. A quick check-up comes first.' : topic.includes('brace') ? 'Metal braces start from ₹35,000 and clear aligners from ₹45,000. EMI is available.' : topic.includes('implant') ? 'An implant consultation is ₹300 and includes an X-ray review.' : 'A consultation is ₹300.';
    return `Hi ${e.name.split(' ')[0].replace('@', '')}! ${price} We have ${slots.join(' or ')}. Shall I book one for you?`;
  }

  /* best slot for a patient with a doctor: prefer the patient's usual time of day */
  function bestSlot(s, patientId, doctorId, fromDay = 0) {
    const p = pat(s, patientId);
    const past = s.appts.filter((a) => a.patientId === patientId);
    const pref = past.length ? past.reduce((a, b) => a + b.time, 0) / past.length : 11 * 60;
    for (let d = fromDay; d < fromDay + 14; d++) {
      const f = freeSlots(s, doctorId, d); if (!f.length) continue;
      const t = f.slice().sort((a, b) => Math.abs(a - pref) - Math.abs(b - pref))[0];
      return { day: d, time: t, why: past.length ? `${p.name.split(' ')[0]} usually comes around ${fmt(Math.round(pref / 30) * 30)}, and this is ${doc(s, doctorId).short}'s nearest free slot to that.` : `This is ${doc(s, doctorId).short}'s earliest free slot.` };
    }
    return null;
  }

  /* walk-in placement */
  function walkinPlan(s, urgency, doctorId) {
    const docs = doctorId && doctorId !== 'any' ? [doc(s, doctorId)] : s.doctors.filter((d) => hoursFor(s, d.id, 0) && /^(Dentist|Surgeon|General)/.test(d.role));
    const est = estimates(s);
    const options = docs.map((d) => {
      const cur = inChair(s, d.id); const curEnd = cur ? Math.max(s.now, cur.startedAt + avgFor(s, cur.treatment)) : s.now;
      const w = waitingFor(s, d.id); const last = w.length ? est[w[w.length - 1].token] + avgFor(s, w[w.length - 1].treatment) : curEnd;
      return { d, next: curEnd, end: last, waiting: w.length, gap: freeSlots(s, d.id, 0)[0] };
    }).filter((o) => hoursFor(s, o.d.id, 0));
    if (!options.length) return null;
    if (urgency !== 'routine') { const o = options.sort((a, b) => a.next - b.next)[0]; const bumped = waitingFor(s, o.d.id).filter((q) => q.urgency === 'routine')[0];
      return { kind: 'priority', doctorId: o.d.id, at: o.next, text: `${urgency === 'emergency' ? 'Emergency' : 'Pain'} case. ${o.d.short} is free in about ${Math.max(0, o.next - s.now)} min. ${bumped ? pat(s, bumped.patientId).name + ' (routine) moves back about ' + avgFor(s, 'Consultation') + ' min and gets a WhatsApp update.' : 'Nobody else is waiting.'}` }; }
    const o = options.sort((a, b) => (a.gap ?? 9999) - (b.gap ?? 9999))[0];
    if (o.gap != null && o.gap - s.now < 90) return { kind: 'gap', doctorId: o.d.id, at: o.gap, text: `Routine visit. ${o.d.short} has a free gap at ${fmt(o.gap)}. Expected wait about ${Math.max(5, o.gap - s.now)} min.` };
    const q = options.sort((a, b) => a.end - b.end)[0];
    return { kind: 'queue', doctorId: q.d.id, at: q.end, text: `No free gap soon. Joining ${q.d.short}'s queue means about ${Math.max(5, q.end - s.now)} min wait. Offer a later slot if that is too long.` };
  }

  /* ---------- Flow AI chat (answers come from the clinic data in this app) ---------- */
  function answer(s, q) {
    const t = q.toLowerCase(); const est = estimates(s);
    if (/what is flow|who are you|what can you|purpose|what do you do|flow ai\??$/.test(t)) return { text: 'I’m **Flow AI**, the front-desk assistant in DentFlow. I watch the queue and the doctors’ schedules, spot delays and free slots, draft WhatsApp messages and answer questions about patients, appointments and payments.\n\nI only **suggest**. Nothing is sent or changed until you approve it.' };
    if (/summar|my day|overview|brief/.test(t)) {
      const w = s.queue.filter((x) => x.status === 'waiting').length; const left = s.appts.filter((a) => a.day === 0 && a.time >= s.now && ['confirmed', 'unconfirmed'].includes(a.status));
      const dl = bigDelays(s); const due = D.pendingBills(s).reduce((a, q) => a + D.balanceOf(q), 0);
      return { text: `**Your day so far (${fmt(s.now)})**\n- ${w} waiting now, ${left.length} more booked today (${left.filter((a) => a.status === 'unconfirmed').length} not confirmed)\n- Collected ${money(D.collected(s))}, ${money(due)} still to collect\n${dl.length ? dl.map((x) => `- ${x.doctor.short} is ${D.fmtDur(x.mins)} late · ${x.people.length} patients to inform`).join('\n') : '- Every doctor is on time'}\n- ${s.followups.filter((f) => f.status === 'due').length} follow-up calls due, ${s.enquiries.filter((e) => e.status === 'new').length} new enquiries`,
        actions: [...(dl.length ? [{ label: `Inform ${dl[0].doctor.short}’s patients`, delay: dl[0].doctor.id }] : []), { label: 'Fill free slots', ask: 'Fill today’s free slots' }] };
    }
    if (/fill|gap/.test(t)) {
      const g = gapFills(s);
      if (!g.length) return { text: 'No free slots in the next two hours have a good match right now. I’ll tell you when one opens up.' };
      return { text: 'I matched free slots with patients who want an earlier visit:\n' + g.map((x) => `- **${fmt(x.time)} · ${x.doctor.short}** → ${pat(s, x.patientId).name}, who ${x.why}`).join('\n') + '\n\nEach one gets a WhatsApp offer. Nothing is booked until they reply YES.',
        actions: g.map((x) => ({ label: `Offer ${fmt(x.time)} to ${pat(s, x.patientId).name.split(' ')[0]}`, confirm: { kind: 'whatsapp', to: [{ patientId: x.patientId }], msg: `Hi {name}, ${x.doctor.short} has a free slot today at ${fmt(x.time)}. Would you like it? Reply YES and I’ll book it.` }, log: `${fmt(x.time)} slot offered to ${pat(s, x.patientId).name} on WhatsApp` })) };
    }
    if (/who should i call|call list|calls? (today|due)/.test(t)) {
      const fu = s.followups.filter((f) => f.status === 'due');
      return { text: fu.length ? 'Calls due today, most important first:\n' + fu.map((f) => `- **${pat(s, f.patientId).name}** · ${f.title} (${f.note})`).join('\n') : 'No calls due today.', actions: fu.slice(0, 3).map((f) => ({ label: `Call ${pat(s, f.patientId).name.split(' ')[0]}`, confirm: { kind: 'call', to: [{ patientId: f.patientId }], why: f.title }, log: `Call to ${pat(s, f.patientId).name} logged` })) };
    }
    if (/^sent |\[attached/.test(t)) return { text: 'Got it. I can keep this with today’s notes, add it to a patient’s file, or read the details from it. Who is it for?' };
    if (/long|longest|waiting/.test(t)) {
      const w = s.queue.filter((x) => x.status === 'waiting').sort((a, b) => a.arrivedAt - b.arrivedAt)[0];
      if (!w) return { text: 'Nobody is waiting right now.' };
      const p = pat(s, w.patientId);
      return { text: `${p.name} (${w.token}) has waited ${D.fmtDur(s.now - w.arrivedAt)} for ${doc(s, w.doctorId).short}. Estimated to go in at ${fmt(est[w.token])}.`, actions: [{ label: `WhatsApp ${p.name.split(' ')[0]}`, confirm: { kind: 'whatsapp', to: [{ patientId: p.id }], msg: `Hi {name}, thanks for waiting. ${doc(s, w.doctorId).short} will see you at about ${fmt(est[w.token])}.` }, log: `Wait-time update sent to ${p.name}` }, { label: 'Open queue', go: 'queue' }] };
    }
    if (/late|delay/.test(t)) {
      const d = bigDelays(s); const soft = D.delays(s);
      if (!d.length) return { text: soft.length ? soft.map((x) => `${x.doctor.short} is ${x.over} min over with ${pat(s, x.item.patientId).name}. That’s under 30 min, so patients don’t need a message yet.`).join(' ') : 'Every doctor is on time right now.' };
      return { text: d.map((x) => `**${x.doctor.short}** is ${D.fmtDur(x.mins)} late (${x.reason}). ${x.people.length} patients still to see them.`).join('\n'), actions: [{ label: `Inform ${d[0].doctor.short}’s patients`, delay: d[0].doctor.id }] };
    }
    if (/free|slot|gap|available/.test(t)) {
      const lines = s.doctors.map((d) => { const f = freeSlots(s, d.id, 0); return f.length ? `${d.short}: ${f.slice(0, 3).map(fmt).join(', ')}` : null; }).filter(Boolean);
      return { text: lines.length ? 'Free slots today: ' + lines.join(' · ') : 'No free slots left today. Tomorrow has openings.', actions: [{ label: 'Book appointment', open: { flow: 'book' } }] };
    }
    if (/collect|money|payment|cash|revenue/.test(t)) {
      const by = {}; for (const p of s.payments) by[p.method] = (by[p.method] || 0) + p.amount;
      const due = D.pendingBills(s).reduce((a, q) => a + D.balanceOf(q), 0);
      return { text: `Collected today: ${money(D.collected(s))} (${Object.entries(by).map(([k, v]) => `${k} ${money(v)}`).join(', ')}). Still due: ${money(due)}.`, actions: [{ label: 'Open billing', go: 'billing' }] };
    }
    if (/unconfirm|confirm|tomorrow/.test(t)) {
      const tom = s.appts.filter((a) => a.day === 1 && a.status === 'unconfirmed');
      return { text: tom.length ? `${tom.length} not confirmed for tomorrow: ` + tom.map((a) => `${pat(s, a.patientId).name} ${fmt(a.time)}`).join(', ') + '.' : 'Everyone tomorrow has confirmed.', actions: tom.length ? [{ label: `Remind ${tom.length}`, confirm: { kind: 'send', to: tom.map((a) => ({ patientId: a.patientId, sub: fmt(a.time) })), msg: 'Hi {name}, please reply YES to confirm your visit tomorrow at {time} with {doctor}.', what: 'A WhatsApp reminder' }, run: (c) => c((n) => ops.remind(n, tom.map((a) => a.id)), `Reminders sent to ${tom.length} patients`, { ai: true }) }] : [] };
    }
    if (/next|queue/.test(t)) {
      const lines = s.doctors.map((d) => { const w = waitingFor(s, d.id)[0]; return w ? `${d.short}: ${pat(s, w.patientId).name} (${w.token})` : null; }).filter(Boolean);
      return { text: lines.length ? 'Next in line · ' + lines.join(' · ') : 'The queue is empty.', actions: [{ label: 'Open queue', go: 'queue' }] };
    }
    const p = s.patients.find((x) => t.includes(x.name.toLowerCase().split(' ')[0].toLowerCase()));
    if (p) {
      const up = s.appts.filter((a) => a.patientId === p.id && a.status !== 'cancelled' && a.status !== 'moved' && (a.day > 0 || a.time >= s.now)).sort((a, b) => a.day - b.day || a.time - b.time)[0];
      return { text: `${p.name} (${p.id}, ${p.phone}). ${up ? `Next visit ${dayLabel(s, up.day)} at ${fmt(up.time)} with ${doc(s, up.doctorId).short}.` : 'No upcoming visit booked.'}${p.balance ? ` Balance due ${money(p.balance)}.` : ''}`, actions: [{ label: 'Open profile', go: 'patients', goId: p.id }, { label: 'Book', open: { flow: 'book', patientId: p.id } }] };
    }
    return { text: 'That question needs the **live AI**, which isn’t switched on yet. Until then I can answer from today’s clinic data: who is waiting longest, which doctor is late, free slots, today’s collection, unconfirmed visits, or any patient by name.' };
  }

  /* everything Flow AI may need to answer questions about today, as plain text for the model */
  function context(s) {
    const st = (a) => a.status; const L2 = [];
    L2.push(`Clinic: ${s.clinic.name}. Today is ${dayLabel(s, 0, true)}. Time now: ${fmt(s.now)}. Consultation fee: ₹${s.clinic.consultFee || 300}.`);
    L2.push(`Receptionist using the app: ${s.user.name} (${s.user.role}).`);
    L2.push('DOCTORS TODAY:');
    for (const d of s.doctors) { const h = D.hoursFor(s, d.id, 0); const ds = D.doctorStatus(s, d); const late = D.lateDocs(s).find((x) => x.doctor.id === d.id); const b = D.busyWith(s, d.id);
      L2.push(`- ${d.name} (${d.role}, ${d.chair}): ${h ? `${fmt(h[0])}–${fmt(h[1])}` : 'not working today'}. Status: ${late ? `not arrived yet, ${late.late} min late` : b ? `busy (${b.what}) until ${fmt(b.until)}` : `${ds.label}${ds.note ? ', ' + ds.note : ''}`}.`); }
    const est = estimates(s);
    L2.push('QUEUE (tokens today):');
    for (const q of s.queue.filter((x) => x.status !== 'done')) L2.push(`- ${q.token} ${pat(s, q.patientId).name} · ${q.treatment} · ${doc(s, q.doctorId).short} · ${q.status === 'waiting' ? `waiting since ${fmt(q.arrivedAt)} (${s.now - q.arrivedAt} min), estimated in at ${fmt(est[q.token] || s.now)}` : q.status === 'in' ? `in the chair since ${fmt(q.startedAt)}` : q.status}${q.urgency === 'pain' ? ' · in pain, priority' : ''}`);
    L2.push('APPOINTMENTS TODAY:');
    for (const a of s.appts.filter((x) => x.day === 0).sort((x, y) => x.time - y.time)) L2.push(`- ${fmt(a.time)} ${pat(s, a.patientId).name} · ${a.treatment} · ${doc(s, a.doctorId).short} · ${st(a)}`);
    const tom = s.appts.filter((x) => x.day === 1);
    if (tom.length) { L2.push(`APPOINTMENTS TOMORROW (${dayLabel(s, 1, true)}):`); for (const a of tom.sort((x, y) => x.time - y.time)) L2.push(`- ${fmt(a.time)} ${pat(s, a.patientId).name} · ${a.treatment} · ${doc(s, a.doctorId).short} · ${st(a)}`); }
    const free = s.doctors.filter((d) => D.hoursFor(s, d.id, 0)).map((d) => `${d.short}: ${freeSlots(s, d.id, 0).filter((t) => t > s.now).slice(0, 6).map(fmt).join(', ') || 'none'}`);
    L2.push('FREE SLOTS LATER TODAY: ' + free.join(' | '));
    const bills = D.pendingBills(s); if (bills.length) L2.push('BILLS TO COLLECT: ' + bills.map((q) => `${pat(s, q.patientId).name} ₹${D.balanceOf(q)}`).join(', '));
    L2.push(`COLLECTED TODAY: ₹${D.collected(s)}`);
    const fu = s.followups.filter((f) => f.status === 'due'); if (fu.length) L2.push('FOLLOW-UPS DUE: ' + fu.map((f) => `${pat(s, f.patientId).name} (${f.title}, ${f.note})`).join('; '));
    const en = s.enquiries.filter((e) => e.status === 'new'); if (en.length) L2.push('NEW ENQUIRIES: ' + en.map((e) => `${e.name} via ${e.source} about ${e.topic}: "${(e.messages[0] || {}).text || ''}"`).join('; '));
    const sug = suggestions(s); if (sug.length) L2.push('PENDING SUGGESTIONS (need the receptionist’s OK): ' + sug.map((x) => x.title).join('; '));
    L2.push('PRICE LIST: ' + s.priceList.map((x) => `${x.label} ₹${x.amount}`).join(', '));
    L2.push('PATIENTS (name · age · phone · notes):');
    for (const p of s.patients) L2.push(`- ${p.name} · ${p.age} ${p.gender} · ${p.phone}${p.plan ? ` · ${p.plan.name} step ${p.plan.step}/${p.plan.of}` : ''}${p.balance ? ` · balance ₹${p.balance}` : ''}${p.consentPending ? ' · consent form unsigned' : ''}${p.allergies && p.allergies !== 'None recorded' ? ' · allergies: ' + p.allergies : ''}${p.timeline[0] ? ` · last: ${p.timeline[0].t}` : ''}`);
    return L2.join('\n').slice(0, 15500);
  }

  window.DFL = { ops, context, bigDelays, gapFills, suggestions, draftReply, bestSlot, walkinPlan, answer, requestStatus };
})();
