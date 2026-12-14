/* DentFlow sample clinic data. Everything here is example data for the demo clinic. */
(function () {
  const H = (h, m = 0) => h * 60 + m;

  const doctors = [
    { id: 'amritha', name: 'Dr Amritha KV', short: 'Dr Amritha', role: 'Dentist', tone: 'blue', chair: 'Chair 1',
      days: { 1: [H(9), H(18)], 2: [H(9), H(18)], 3: [H(9), H(18)], 4: [H(9), H(18)], 5: [H(9), H(18)], 6: [H(9), H(14)] } },
    { id: 'arun', name: 'Dr Arun Dev', short: 'Dr Arun', role: 'Surgeon', tone: 'green', chair: 'Chair 2',
      days: { 1: [H(9), H(17)], 2: [H(9), H(17)], 3: [H(9), H(17)], 4: [H(9), H(17)], 5: [H(9), H(17)] } },
    { id: 'rahul', name: 'Dr Rahul John', short: 'Dr Rahul', role: 'Orthodontist · visiting', tone: 'lime', chair: 'Chair 3',
      days: { 2: [H(10), H(14)], 4: [H(10), H(14)], 6: [H(10), H(14)] } },
    { id: 'priya', name: 'Dr Priya Mohan', short: 'Dr Priya', role: 'Kids dentist', tone: 'warm', chair: 'Chair 4',
      days: { 1: [H(13), H(18)], 2: [H(10, 5), H(18)], 3: [H(13), H(18)], 5: [H(13), H(18)] } },
    { id: 'meera', name: 'Dr Meera Nair', short: 'Dr Meera Nair', role: 'Periodontist · visiting', tone: 'blue', chair: 'Chair 5',
      days: { 2: [H(14), H(19)], 4: [H(14), H(19)] } },
    { id: 'sanjay', name: 'Dr Sanjay Kumar', short: 'Dr Sanjay Kumar', role: 'Prosthodontist · visiting', tone: 'green', chair: 'Chair 6',
      days: { 2: [H(16, 30), H(20)], 5: [H(16, 30), H(20)] } },
  ];

  const treatments = [
    { id: 'consult', name: 'Consultation', avg: 20 },
    { id: 'checkup', name: 'Check-up', avg: 20 },
    { id: 'scaling', name: 'Scaling', avg: 30 },
    { id: 'filling', name: 'Filling', avg: 30 },
    { id: 'rct', name: 'Root canal', avg: 45 },
    { id: 'rctreview', name: 'Root canal review', avg: 30 },
    { id: 'extraction', name: 'Extraction', avg: 30 },
    { id: 'braces', name: 'Braces review', avg: 30 },
    { id: 'aligner', name: 'Aligner check', avg: 20 },
    { id: 'crown', name: 'Crown fitting', avg: 40 },
    { id: 'implant', name: 'Implant review', avg: 30 },
    { id: 'pain', name: 'Pain & swelling', avg: 30 },
    { id: 'whitening', name: 'Teeth whitening', avg: 60 },
    { id: 'cleaning', name: 'Cleaning', avg: 30 },
    { id: 'kids', name: 'Kids check-up', avg: 20 },
    { id: 'fluoride', name: 'Fluoride varnish', avg: 15 },
    { id: 'gum', name: 'Gum treatment', avg: 40 },
    { id: 'wisdom', name: 'Wisdom tooth removal', avg: 60 },
    { id: 'bracesfit', name: 'Braces fitting', avg: 60 },
    { id: 'denture', name: 'Dentures', avg: 45 },
    { id: 'bridge', name: 'Bridge fitting', avg: 45 },
    { id: 'veneer', name: 'Veneers', avg: 60 },
    { id: 'xray', name: 'X-ray', avg: 10 },
    { id: 'guard', name: 'Night guard', avg: 20 },
    { id: 'filling-r', name: 'Filling review', avg: 20 },
  ];

  const priceList = [
    { label: 'Filling', amount: 900 },
    { label: 'Extraction', amount: 1200 },
    { label: 'IOPA X-ray', amount: 200 },
    { label: 'Scaling & polishing', amount: 800 },
    { label: 'Root canal sitting', amount: 2400 },
    { label: 'Crown', amount: 6000 },
    { label: 'Aligner refinement', amount: 1500 },
    { label: 'Medicines', amount: 150 },
  ];

  const P = (id, name, phone, age, gender, extra = {}) => ({ id, name, phone, age, gender, family: '', tags: [], balance: 0,
    allergies: 'None recorded', address: 'Kochi', clinical: [], timeline: [], files: [], ...extra });

  const patients = [
    P('P10034', 'Rajesh Kumar', '98470 55120', 42, 'Male', { timeline: [{ day: -30, t: 'Consultation · cavity found', doc: 'amritha', paid: 300 }],
      clinical: [{ day: -30, doc: 'amritha', note: 'Deep caries on 36. Filling planned. Mild sensitivity to cold.', rx: 'Sensodyne · twice daily' }] }),
    P('P10035', 'Surya Reka', '94470 33018', 27, 'Female', { tags: ['Aligners'], plan: { name: 'Clear aligners', step: 7, of: 14 },
      timeline: [{ day: -28, t: 'Aligner check · set 6', doc: 'rahul', paid: 300 }, { day: -120, t: 'Aligners started', doc: 'rahul', paid: 45000 }],
      clinical: [{ day: -28, doc: 'rahul', note: 'Tracking well on set 6. Move to set 7. Attachments intact.', rx: '' }], consentPending: true }),
    P('P10036', 'Anjali Menon', '98950 77231', 36, 'Female', { tags: ['Root canal'], plan: { name: 'Root canal', step: 2, of: 3 }, balance: 0,
      timeline: [{ day: -7, t: 'Root canal · sitting 2', doc: 'amritha', paid: 2400 }, { day: -21, t: 'Root canal · sitting 1', doc: 'amritha', paid: 2400 }],
      clinical: [{ day: -7, doc: 'amritha', note: 'Canal shaping done on 46. Temporary filling placed. Review in 1 week.', rx: 'Ibuprofen 400 mg · SOS' }] }),
    P('P10037', 'Anil Kumar', '97440 10982', 51, 'Male', { consentPending: true, timeline: [{ day: -180, t: 'Scaling', doc: 'amritha', paid: 800 }] }),
    P('P10038', 'Dev Raj K', '90370 44521', 33, 'Male', { timeline: [{ day: -200, t: 'Scaling', doc: 'arun', paid: 800 }] }),
    P('P10039', 'Arun V', '98950 30044', 29, 'Male', { timeline: [] }),
    P('P10040', 'Aravind Krish', '94460 71230', 24, 'Male', { tags: ['Aligners'], plan: { name: 'Clear aligners', step: 3, of: 12 }, timeline: [{ day: -1, t: 'Extraction · 18', doc: 'arun', paid: 1200 }] }),
    P('P10041', 'Kalyan Kumar', '99460 22781', 31, 'Male', { tags: ['Aligners'], plan: { name: 'Clear aligners', step: 10, of: 12 }, timeline: [{ day: -30, t: 'Aligner check', doc: 'rahul', paid: 300 }] }),
    P('P10042', 'Ann Joseph', '98470 12345', 16, 'Female', { tags: ['Braces'], family: 'Joseph Mathew (father)', plan: { name: 'Braces', step: 9, of: 18 },
      timeline: [{ day: -26, t: 'Braces adjustment · upper wire changed', doc: 'rahul', paid: 1500 }, { day: -54, t: 'Braces review', doc: 'rahul', paid: 300 }, { day: -90, t: 'Tooth pain · referred to orthodontist', doc: 'amritha', paid: 300 }],
      clinical: [{ day: -26, doc: 'rahul', note: 'Upper arch 0.016 NiTi replaced with 0.018. Mild gum irritation lower left. Review in 4 weeks.', rx: 'Chlorhexidine mouthwash 0.2% · twice daily · 7 days' }] }),
    P('P10043', 'Joseph Mathew', '98470 12345', 48, 'Male', { family: 'Ann Joseph (daughter)', tags: ['Crown'], balance: 6000, timeline: [{ day: -10, t: 'Crown preparation', doc: 'arun', paid: 0 }] }),
    P('P10044', 'Meera Nair', '98950 31207', 52, 'Female', { timeline: [{ day: -19, t: 'Implant consultation', doc: 'arun', paid: 300 }] }),
    P('P10045', 'Faizal Rahman', '98950 22811', 37, 'Male', { timeline: [{ day: -119, t: 'Scaling', doc: 'amritha', paid: 800 }] }),
    P('P10046', 'Karthika Suresh', '90370 81122', 25, 'Female', { timeline: [] }),
    P('P10047', 'Soya Manas', '96330 40021', 30, 'Female', { timeline: [{ day: -1, t: 'Filling · 26', doc: 'amritha', paid: 900 }] }),
    P('P10048', 'Lakshmi Menon', '94950 66012', 58, 'Female', { timeline: [{ day: -40, t: 'Implant placed', doc: 'arun', paid: 25000 }] }),
    P('P10049', 'Nikhil Das', '97450 88210', 14, 'Male', { tags: ['Braces'], plan: { name: 'Braces', step: 4, of: 20 }, timeline: [] }),
    P('P10050', 'Riya Sam', '98460 11902', 22, 'Female', { timeline: [] }),
    P('P10051', 'Aparna Dhas', '94470 55901', 34, 'Female', { timeline: [] }),
    P('P10052', 'Arjun Krishna', '97440 33190', 28, 'Male', { timeline: [] }),
    P('P10053', 'Vinod Kumar', '98950 44112', 45, 'Male', { timeline: [] }),
    P('P10054', 'Fathima Rasheed', '96560 21187', 39, 'Female', { timeline: [{ day: -180, t: 'Cleaning', doc: 'priya', paid: 800 }] }),
    P('P10055', 'Neha Pillai', '98471 20115', 26, 'Female', { timeline: [] }),
    P('P10056', 'Rahul Varma', '94472 66310', 34, 'Male', { timeline: [] }),
    P('P10057', 'Deepa Nair', '98953 11024', 41, 'Female', { timeline: [] }),
    P('P10058', 'Sreejith Menon', '97445 90213', 38, 'Male', { timeline: [] }),
    P('P10059', 'Anitha George', '98462 40871', 47, 'Female', { timeline: [] }),
    P('P10060', 'Abdul Salam', '96561 33092', 55, 'Male', { timeline: [] }),
    P('P10061', 'Gopika Das', '90374 58126', 19, 'Female', { tags: ['Braces'], plan: { name: 'Braces', step: 2, of: 18 }, timeline: [{ day: -28, t: 'Braces fitting', doc: 'rahul', paid: 35000 }] }),
    P('P10062', 'Thomas Kurian', '98470 81530', 62, 'Male', { timeline: [] }),
    P('P10063', 'Shalini Raj', '94951 27764', 33, 'Female', { timeline: [] }),
    P('P10064', 'Vishnu Prasad', '97452 14408', 27, 'Male', { tags: ['Aligners'], plan: { name: 'Clear aligners', step: 5, of: 14 }, timeline: [{ day: -30, t: 'Aligner check', doc: 'rahul', paid: 300 }] }),
    P('P10065', 'Mariam Basheer', '96562 70931', 31, 'Female', { timeline: [] }),
    P('P10066', 'Hari Shankar', '98954 61207', 44, 'Male', { timeline: [] }),
    P('P10067', 'Revathi Iyer', '94473 52018', 50, 'Female', { tags: ['Gum care'], timeline: [{ day: -35, t: 'Gum treatment · stage 1', doc: 'meera', paid: 2500 }] }),
    P('P10068', 'Jithin Paul', '98463 39920', 30, 'Male', { timeline: [] }),
    P('P10069', 'Asha Kumari', '90375 22841', 36, 'Female', { timeline: [] }),
    P('P10070', 'Suresh Babu', '98955 70316', 58, 'Male', { tags: ['Crown'], balance: 2000, timeline: [{ day: -12, t: 'Crown preparation', doc: 'sanjay', paid: 4000 }] }),
    P('P10071', 'Nandana S', '98471 20116', 12, 'Female', { family: 'Neha Pillai (mother)', timeline: [{ day: -90, t: 'Kids check-up', doc: 'priya', paid: 300 }] }),
    P('P10072', 'Ajay Mohan', '97446 81135', 23, 'Male', { timeline: [] }),
    P('P10073', 'Bindu Joseph', '94474 16290', 45, 'Female', { timeline: [] }),
    P('P10074', 'Kiran Thomas', '98464 55021', 40, 'Male', { timeline: [] }),
    P('P10075', 'Swathi Menon', '96563 49817', 28, 'Female', { timeline: [] }),
    P('P10076', 'Manoj Pillai', '98956 31470', 49, 'Male', { timeline: [] }),
    P('P10077', 'Divya Krishnan', '94952 88106', 35, 'Female', { timeline: [] }),
    P('P10078', 'Adarsh R', '97453 60294', 17, 'Male', { timeline: [] }),
    P('P10079', 'Sneha Varghese', '98472 93518', 24, 'Female', { timeline: [] }),
    P('P10080', 'Rajan Nair', '94475 10632', 66, 'Male', { tags: ['Dentures'], timeline: [{ day: -14, t: 'Denture impressions', doc: 'sanjay', paid: 1500 }] }),
    P('P10081', 'Lekha Suresh', '90376 47751', 43, 'Female', { timeline: [] }),
    P('P10082', 'Akhil Dev', '98465 22389', 32, 'Male', { timeline: [] }),
    P('P10083', 'Shabna Ali', '96564 81020', 29, 'Female', { timeline: [] }),
    P('P10084', 'Pradeep Kumar', '98957 64413', 52, 'Male', { timeline: [] }),
  ];

  // day 0 = today (Tue 1 Dec 2026). time in minutes after midnight.
  let a = 1;
  const A = (patientId, doctorId, day, time, treatment, status, source = 'call', extra = {}) =>
    ({ id: 'A' + (a++), patientId, doctorId, day, time, duration: 30, treatment, status, source, ...extra });

  const appts = [
    // today – already handled
    A('P10051', 'amritha', 0, H(9), 'Consultation', 'checked', 'desk'),
    A('P10052', 'arun', 0, H(9, 30), 'Scaling', 'checked', 'call'),
    A('P10034', 'amritha', 0, H(9, 30), 'Filling', 'checked', 'next'),
    A('P10035', 'arun', 0, H(9), 'Pain & swelling', 'checked', 'call'),
    A('P10036', 'amritha', 0, H(10), 'Root canal review', 'checked', 'next'),
    A('P10037', 'rahul', 0, H(10, 30), 'Check-up', 'checked', 'call'),
    A('P10041', 'rahul', 0, H(10), 'Aligner check', 'checked', 'next'),
    A('P10039', 'arun', 0, H(10, 15), 'Check-up', 'checked', 'lead'),
    // today – still to come
    A('P10038', 'rahul', 0, H(11), 'Scaling', 'unconfirmed', 'call'),
    A('P10044', 'amritha', 0, H(11, 30), 'Implant review', 'confirmed', 'call'),
    A('P10049', 'rahul', 0, H(12), 'Braces review', 'confirmed', 'next'),
    A('P10048', 'arun', 0, H(12, 30), 'Implant review', 'cancelled', 'call', { cancelledAt: H(10, 20) }),
    A('P10050', 'amritha', 0, H(14), 'Consultation', 'unconfirmed', 'lead'),
    A('P10054', 'priya', 0, H(10, 30), 'Cleaning', 'checked', 'call'),
    A('P10053', 'priya', 0, H(15), 'Check-up', 'confirmed', 'desk'),
    A('P10046', 'arun', 0, H(15, 30), 'Filling', 'unconfirmed', 'call'),
    A('P10071', 'priya', 0, H(10, 15), 'Kids check-up', 'checked', 'call'),
    A('P10078', 'priya', 0, H(10, 45), 'Fluoride varnish', 'checked', 'desk'),
    A('P10075', 'priya', 0, H(11, 30), 'Cleaning', 'confirmed', 'call'),
    A('P10077', 'priya', 0, H(13), 'Filling', 'unconfirmed', 'lead'),
    A('P10063', 'priya', 0, H(16), 'Kids check-up', 'confirmed', 'next'),
    A('P10079', 'priya', 0, H(17), 'Cleaning', 'unconfirmed', 'call'),
    A('P10055', 'amritha', 0, H(12, 30), 'Check-up', 'confirmed', 'call'),
    A('P10057', 'amritha', 0, H(15), 'Filling', 'confirmed', 'next'),
    A('P10069', 'amritha', 0, H(16), 'Scaling', 'unconfirmed', 'call'),
    A('P10081', 'amritha', 0, H(17), 'Consultation', 'confirmed', 'lead'),
    A('P10056', 'arun', 0, H(11, 30), 'Extraction', 'confirmed', 'call'),
    A('P10060', 'arun', 0, H(13, 30), 'Wisdom tooth removal', 'confirmed', 'next'),
    A('P10074', 'arun', 0, H(16, 15), 'Implant review', 'unconfirmed', 'call'),
    A('P10061', 'rahul', 0, H(12, 30), 'Braces review', 'confirmed', 'next'),
    A('P10064', 'rahul', 0, H(13, 30), 'Aligner check', 'confirmed', 'next'),
    A('P10067', 'meera', 0, H(14), 'Gum treatment', 'confirmed', 'next'),
    A('P10062', 'meera', 0, H(14, 45), 'Scaling', 'confirmed', 'call'),
    A('P10059', 'meera', 0, H(15, 30), 'Gum treatment', 'unconfirmed', 'call'),
    A('P10083', 'meera', 0, H(16, 30), 'Consultation', 'confirmed', 'lead'),
    A('P10073', 'meera', 0, H(17, 30), 'Scaling', 'unconfirmed', 'desk'),
    A('P10080', 'sanjay', 0, H(16, 30), 'Dentures', 'confirmed', 'next'),
    A('P10070', 'sanjay', 0, H(17, 15), 'Crown fitting', 'confirmed', 'next'),
    A('P10084', 'sanjay', 0, H(18), 'Bridge fitting', 'unconfirmed', 'call'),
    A('P10066', 'sanjay', 0, H(19), 'Consultation', 'confirmed', 'call'),
    // tomorrow – mostly unconfirmed
    A('P10044', 'arun', 1, H(9, 30), 'Implant review', 'unconfirmed', 'call'),
    A('P10043', 'amritha', 1, H(11, 30), 'Crown fitting', 'unconfirmed', 'next'),
    A('P10050', 'amritha', 1, H(12), 'Consultation', 'unconfirmed', 'lead'),
    A('P10047', 'amritha', 1, H(10), 'Filling review', 'confirmed', 'next'),
    A('P10053', 'arun', 1, H(14), 'Extraction', 'unconfirmed', 'call'),
    A('P10046', 'priya', 1, H(15), 'Check-up', 'unconfirmed', 'desk'),
    A('P10052', 'arun', 1, H(16), 'Scaling', 'unconfirmed', 'call'),
    A('P10058', 'amritha', 1, H(9, 30), 'Root canal', 'confirmed', 'next'),
    A('P10065', 'amritha', 1, H(14, 30), 'Cleaning', 'unconfirmed', 'call'),
    A('P10068', 'arun', 1, H(11), 'Extraction', 'confirmed', 'call'),
    A('P10072', 'priya', 1, H(13, 30), 'Check-up', 'unconfirmed', 'lead'),
    A('P10076', 'amritha', 1, H(16, 30), 'Crown fitting', 'confirmed', 'next'),
    A('P10082', 'arun', 1, H(10, 30), 'Scaling', 'unconfirmed', 'desk'),
    A('P10079', 'priya', 3, H(14), 'Cleaning', 'confirmed', 'call'),
    A('P10062', 'meera', 2, H(15), 'Gum treatment', 'confirmed', 'next'),
    A('P10070', 'sanjay', 3, H(17), 'Crown fitting', 'confirmed', 'next'),
    A('P10057', 'amritha', 5, H(11), 'Filling review', 'confirmed', 'next'),
    A('P10064', 'rahul', 6, H(11, 30), 'Aligner check', 'confirmed', 'next'),
    // later this week
    A('P10042', 'rahul', 2, H(10, 30), 'Braces review', 'confirmed', 'next'),
    A('P10043', 'amritha', 3, H(10), 'Crown fitting', 'confirmed', 'next'),
    A('P10035', 'rahul', 4, H(11), 'Aligner check', 'confirmed', 'next'),
  ];
  /* fill the next two weeks so every doctor has a believable diary (same result on every load) */
  (() => {
    const hash = (k) => { let h = 2166136261; for (const c of k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
    const byDoc = { amritha: ['Check-up', 'Filling', 'Root canal review', 'Crown fitting', 'Consultation', 'Cleaning'], arun: ['Extraction', 'Implant review', 'Wisdom tooth removal', 'Consultation', 'Check-up'], rahul: ['Aligner check', 'Braces adjustment', 'Braces fitting', 'Consultation'], priya: ['Kids check-up', 'Fluoride varnish', 'Filling', 'Cleaning'], meera: ['Scaling', 'Gum treatment', 'Cleaning', 'Check-up'], sanjay: ['Veneers', 'Teeth whitening', 'Consultation', 'Bridge fitting'] };
    const t0 = new Date(2026, 11, 1);
    for (let day = 1; day <= 13; day++) {
      const wd = new Date(2026, 11, 1 + day).getDay(); const fill = day <= 3 ? 0.55 : day <= 7 ? 0.4 : 0.25;
      for (const d of doctors) {
        const h = (d.days || {})[wd]; if (!h) continue;
        for (let t = h[0]; t + 30 <= h[1]; t += 30) {
          if (t >= H(13) && t < H(14) && d.id !== 'meera') continue; // lunch
          if (appts.some((x) => x.doctorId === d.id && x.day === day && x.time === t)) continue;
          const r = hash(`${day}-${d.id}-${t}`); if (r > fill) continue;
          const pt = patients[Math.floor(hash(`p${day}${d.id}${t}`) * patients.length)];
          const list = byDoc[d.id] || ['Consultation'];
          appts.push(A(pt.id, d.id, day, t, list[Math.floor(hash(`t${t}${day}`) * list.length)], day <= 2 && r < fill * 0.45 ? 'unconfirmed' : day <= 6 ? (r < fill * 0.25 ? 'unconfirmed' : 'confirmed') : 'confirmed', ['call', 'next', 'desk', 'lead'][Math.floor(r * 40) % 4]));
        }
      }
    }
  })();

  // queue tokens for today
  const queue = [
    { token: 'T-01', patientId: 'P10051', doctorId: 'amritha', treatment: 'Consultation', kind: 'appointment', urgency: 'routine', status: 'done', arrivedAt: H(8, 52), startedAt: H(9), doneAt: H(9, 18), charges: [], consultPaid: true },
    { token: 'T-02', patientId: 'P10052', doctorId: 'arun', treatment: 'Scaling', kind: 'appointment', urgency: 'routine', status: 'done', arrivedAt: H(9, 20), startedAt: H(9, 31), doneAt: H(10, 2), charges: [{ label: 'Scaling & polishing', amount: 800 }], consultPaid: true, balancePaid: true },
    { token: 'T-03', patientId: 'P10047', doctorId: 'amritha', treatment: 'Consultation', kind: 'walkin', urgency: 'routine', status: 'done', arrivedAt: H(9, 10), startedAt: H(9, 20), doneAt: H(9, 38), charges: [], consultPaid: true },
    { token: 'T-04', patientId: 'P10040', doctorId: 'arun', treatment: 'Check-up', kind: 'walkin', urgency: 'routine', status: 'done', arrivedAt: H(8, 40), startedAt: H(9, 5), doneAt: H(9, 20), charges: [], consultPaid: true },
    { token: 'T-08', patientId: 'P10041', doctorId: 'rahul', treatment: 'Aligner check', kind: 'appointment', urgency: 'routine', status: 'billing', arrivedAt: H(9, 55), startedAt: H(10, 2), doneAt: H(10, 24), charges: [{ label: 'Aligner refinement', amount: 1500 }], consultPaid: true },
    { token: 'T-09', patientId: 'P10039', doctorId: 'arun', treatment: 'Check-up', kind: 'appointment', urgency: 'routine', status: 'billing', arrivedAt: H(10, 10), startedAt: H(10, 12), doneAt: H(10, 30), charges: [{ label: 'IOPA X-ray', amount: 200 }], consultPaid: true },
    { token: 'T-10', patientId: 'P10034', doctorId: 'amritha', treatment: 'Filling', kind: 'appointment', urgency: 'routine', status: 'in', arrivedAt: H(9, 28), startedAt: H(10, 18), charges: [], consultPaid: true },
    { token: 'T-11', patientId: 'P10035', doctorId: 'arun', treatment: 'Pain & swelling', kind: 'appointment', urgency: 'pain', status: 'waiting', arrivedAt: H(9, 58), charges: [], consultPaid: true },
    { token: 'T-12', patientId: 'P10036', doctorId: 'amritha', treatment: 'Root canal review', kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: H(9, 52), charges: [], consultPaid: true },
    { token: 'T-13', patientId: 'P10037', doctorId: 'rahul', treatment: 'Check-up', kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 25), charges: [], consultPaid: true },
    { token: 'T-14', patientId: 'P10046', doctorId: 'amritha', treatment: 'Consultation', kind: 'walkin', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 28), charges: [], consultPaid: true },
    { token: 'T-15', patientId: 'P10054', doctorId: 'priya', treatment: 'Cleaning', kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 20), charges: [], consultPaid: true },
    { token: 'T-16', patientId: 'P10050', doctorId: 'arun', treatment: 'Consultation', kind: 'walkin', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 31), charges: [], consultPaid: true },
    { token: 'T-17', patientId: 'P10045', doctorId: 'rahul', treatment: 'Scaling', kind: 'walkin', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 33), charges: [], consultPaid: true },
    { token: 'T-19', patientId: 'P10071', doctorId: 'priya', treatment: 'Kids check-up', kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 9), charges: [], consultPaid: true },
    { token: 'T-20', patientId: 'P10078', doctorId: 'priya', treatment: 'Fluoride varnish', kind: 'appointment', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 34), charges: [], consultPaid: true },
    { token: 'T-18', patientId: 'P10052', doctorId: 'amritha', treatment: 'Check-up', kind: 'walkin', urgency: 'routine', status: 'waiting', arrivedAt: H(10, 36), charges: [], consultPaid: true },    { token: 'T-08', patientId: 'P10058', doctorId: 'arun', treatment: 'Wisdom tooth removal', kind: 'appointment', urgency: 'routine', status: 'in', arrivedAt: H(9, 50), startedAt: H(10, 5), charges: [], consultPaid: true },
    { token: 'T-09', patientId: 'P10055', doctorId: 'rahul', treatment: 'Braces fitting', kind: 'appointment', urgency: 'routine', status: 'in', arrivedAt: H(10, 5), startedAt: H(10, 20), charges: [], consultPaid: true },
  ];
  // doctors busy with a procedure that isn't a queue token (surgery, ortho work), and doctors who haven't arrived yet
  const busy = {};

  const payments = [
    { id: 'R-1176', patientId: 'P10051', type: 'Consultation', method: 'UPI', amount: 300, time: H(8, 53) },
    { id: 'R-1177', patientId: 'P10040', type: 'Consultation', method: 'Cash', amount: 300, time: H(8, 41) },
    { id: 'R-1178', patientId: 'P10047', type: 'Consultation', method: 'UPI', amount: 300, time: H(9, 11) },
    { id: 'R-1179', patientId: 'P10052', type: 'Consultation', method: 'Card', amount: 300, time: H(9, 21) },
    { id: 'R-1180', patientId: 'P10034', type: 'Consultation', method: 'UPI', amount: 300, time: H(9, 29) },
    { id: 'R-1181', patientId: 'P10036', type: 'Consultation', method: 'Cash', amount: 300, time: H(9, 53) },
    { id: 'R-1182', patientId: 'P10041', type: 'Consultation', method: 'UPI', amount: 300, time: H(9, 56) },
    { id: 'R-1183', patientId: 'P10035', type: 'Consultation', method: 'UPI', amount: 300, time: H(9, 59) },
    { id: 'R-1184', patientId: 'P10052', type: 'Treatment', method: 'UPI', amount: 800, time: H(10, 4) },
    { id: 'R-1185', patientId: 'P10039', type: 'Consultation', method: 'Cash', amount: 300, time: H(10, 11) },
    { id: 'R-1186', patientId: 'P10037', type: 'Consultation', method: 'UPI', amount: 300, time: H(10, 26) },
  ];

  const followups = [
    { id: 'F1', patientId: 'P10047', kind: 'care', title: '24-hour care check', note: 'Filling yesterday · ask about sensitivity', doctorId: 'amritha', status: 'due' },
    { id: 'F2', patientId: 'P10040', kind: 'care', title: '24-hour care check', note: 'Extraction yesterday · bleeding or swelling?', doctorId: 'arun', status: 'due' },
    { id: 'F3', patientId: 'P10035', kind: 'repeat', title: 'Aligner check', note: 'Set 7 · due today', doctorId: 'rahul', status: 'due' },
    { id: 'F4', patientId: 'P10040', kind: 'repeat', title: 'Aligner check', note: 'Set 3 · due today', doctorId: 'rahul', status: 'due' },
    { id: 'F5', patientId: 'P10041', kind: 'repeat', title: 'Aligner check', note: 'Set 10 · due today', doctorId: 'rahul', status: 'due' },
    { id: 'F6', patientId: 'P10049', kind: 'plan', title: 'Braces adjustment', note: 'Every 4 weeks · stage 4 of 20', doctorId: 'rahul', status: 'booked' },
    { id: 'F7', patientId: 'P10042', kind: 'plan', title: 'Braces review', note: 'Every 4 weeks · month 9 of 18', doctorId: 'rahul', status: 'booked' },
    { id: 'F8', patientId: 'P10043', kind: 'repeat', title: 'Crown review', note: '10 days after preparation', doctorId: 'amritha', status: 'due' },
  ];

  const enquiries = [
    { id: 'E1', name: 'Priya Thomas', phone: '97456 30021', source: 'WhatsApp', time: H(10, 15), status: 'new', topic: 'Implant cost',
      messages: [{ from: 'them', text: 'Hi, how much does a dental implant cost? My father lost a molar. Do you have EMI?', time: H(10, 15) }] },
    { id: 'E2', name: '@faiz_kochi', phone: '', source: 'Instagram', time: H(9, 50), status: 'new', topic: 'Braces cost',
      messages: [{ from: 'them', text: 'Braces cost for a 14 year old? Do you have EMI?', time: H(10, 22) }] },
    { id: 'E3', name: 'Rohan George', phone: '98460 77123', source: 'Website', time: H(9, 40), status: 'contacted', topic: 'Implant consultation',
      messages: [{ from: 'them', text: 'Need an implant consultation. Evening slots possible?', time: H(9, 40) }, { from: 'us', text: 'Yes, Dr Arun Dev sees implant cases till 5 PM. Shall I book Thursday 4:30?', time: H(9, 52) }] },
    { id: 'E4', name: 'Missed call', phone: '98950 66120', source: 'Call', time: H(8, 50), status: 'contacted', topic: 'No voicemail', messages: [] },
  ];

  const threads = [
    { id: 'amritha', name: 'Dr Amritha KV', role: 'General dentist · Chair 1', unread: 2, messages: [
      { from: 'them', text: 'Anjali Menon needs an IOPA X-ray before her last sitting. Please book it.', time: H(10, 12), flag: 'P10036' },
      { from: 'them', text: 'Rajesh’s filling is taking longer. Please let my next patients know.', time: H(10, 31) } ] },
    { id: 'rahul', name: 'Dr Rahul John', role: 'Orthodontist · visiting', unread: 0, messages: [
      { from: 'us', text: 'Kalyan’s aligner refinement is ₹1,500, right?', time: H(10, 26) },
      { from: 'them', text: 'Yes. Also book his next check in 4 weeks.', time: H(10, 27) } ] },
    { id: 'arun', name: 'Dr Arun Dev', role: 'Dental surgeon · Chair 2', unread: 0, messages: [
      { from: 'them', text: 'Send Surya in after Arun V. She has swelling, so she goes first.', time: H(10, 28) } ] },
    { id: 'assist', name: 'Priya · Dental assistant', role: 'Sterilisation and chairs', unread: 0, messages: [
      { from: 'them', text: 'Chair 4 is sterilised and ready for Dr Priya at 1 PM.', time: H(10, 5) } ] },
    { id: 'manager', name: 'Nisha · Clinic manager', role: 'Operations', unread: 0, messages: [
      { from: 'them', text: 'Please close cash by 7:30 today.', time: H(9, 2) } ] },
  ];

  const waitlist = [
    { id: 'W1', patientId: 'P10044', doctorId: 'arun', treatment: 'Implant review', note: 'Asked for an earlier slot this week' },
    { id: 'W2', patientId: 'P10045', doctorId: 'any', treatment: 'Scaling', note: 'Flexible · any day after 12 PM' },
  ];

  window.DF_SEED = {
    clinic: { name: 'SmileCore Dental Clinic', today: { y: 2026, m: 11, d: 1 }, consultFee: 300 },
    user: { name: 'Iva Smith', role: 'Receptionist', email: 'iva@smilecore.clinic' },
    now: H(10, 40),
    doctors, treatments, priceList, patients, appts, queue, busy, arrived: ['amritha', 'arun', 'rahul'], payments, followups, enquiries, threads, waitlist,
    unavailable: [], // { doctorId, day }
    editRequests: [],
    sentReminders: [],
    notified: [],
    dismissed: [],
    log: [],
    nextToken: 21, nextPatient: 10085, nextReceipt: 1187, nextAppt: a,
    settings: { softDelay: 5, hardDelay: 15, managerAlert: 30, askFirst: true, aiRefill: true, aiDrafts: true, aiWait: true, clockRunning: false, speed: 60, chairs: 6 },
    teamNotices: [],
  };
})();
