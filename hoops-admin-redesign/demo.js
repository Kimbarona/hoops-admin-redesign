/* Makes the redesign screens work together for a demo.
   Everything is kept in this browser only (localStorage). No SMS, email or file is ever sent. */
(() => {
  'use strict';
  const KEY = 'hoopsDemo';
  const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const leaves = el => $$('*', el).filter(x => !x.children.length && !x.closest('svg') && txt(x));
  const show = (el, on) => {
    el.classList.toggle('demo-hidden', !on);
    if (on && el.style.display === 'none') el.style.display = '';
  };
  const fresh = () => ({ who: null, peme: {}, done: {}, consults: {}, app: null, audit: [], forms: {}, companies: [], logos: [], staff: [], contacts: [], lab: {}, cm: {}, view: 'Admin', clinics: null, off: [], contact: {} });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY))); } catch { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked: each page still works by itself */ } };
  const go = p => { save(); location.href = p + '.html'; };

  /* ---------- sample people ---------- */
  const P = {
    'Liza Marasigan': { as: '33, female', id: 'SF-10475', co: 'Northwind Shipping', phone: '0900 555 0156', clinic: 'Harborview Clinic', ref: '8 January 2027', refS: '8 Jan 2027', day: 'day 10', exam: '14 Jan 2027', until: '13 Feb 2027', left: '26 days left', status: 'Scheduled' },
    'Paolo Simbulan': { as: '27, male', id: 'SF-10490', co: 'Northwind Shipping', phone: '', clinic: 'Southport Medical', ref: '14 January 2027', refS: '14 Jan 2027', day: 'day 4', exam: '15 Jan 2027', until: '14 Feb 2027', left: '27 days left', status: 'Scheduled' },
    'Dennis Arroyo': { as: '29, male', id: 'SF-10493', co: 'Bluewater Crewing', phone: '0900 555 0140', clinic: 'Harborview Clinic', ref: '31 December 2026', refS: '31 Dec 2026', day: 'day 18', exam: '16 Jan 2027', until: '15 Feb 2027', left: '28 days left', status: 'On-going' },
    'Jerome Pascual': { as: '36, male', id: 'SF-10451', co: 'Bluewater Crewing', phone: '0900 555 0173', clinic: 'Southport Medical', ref: '22 December 2026', refS: '22 Dec 2026', day: 'day 27', exam: '26 Dec 2026', until: '25 Jan 2027', left: '7 days left', status: 'Pending' },
    'Grace Olivares': { as: '39, female', id: 'SF-10433', co: 'Bluewater Crewing', phone: '0900 555 0149', clinic: 'Harborview Clinic', ref: '14 December 2026', refS: '14 Dec 2026', day: 'day 35', exam: '17 Dec 2026', until: '16 Jan 2027', left: '0 days left', status: 'Unfinished' },
    'Arturo Villanueva': { as: '51, male', id: 'SF-10467', co: 'Bluewater Crewing', phone: '0900 555 0101', flag: 'Very high blood sugar', reason: 'HbA1c 10.2%. The patient has no diabetes medicine yet. Please advise on treatment.', res: [['HbA1c', '10.2%, very high'], ['Alert limit', '6.5%'], ['Date', '18 Jan 2027']] },
    'Benito Salcedo': { as: '47, male', id: 'SF-10471', co: 'Northwind Shipping', phone: '0900 555 0118', flag: 'ECG needs a doctor', reason: 'ECG report from the PEME says atrial fibrillation. Please advise on the next tests.', res: [['ECG', 'Atrial fibrillation'], ['Normal', 'Sinus rhythm'], ['Date', '18 Jan 2027']] },
    'Wilma Ocampo': { as: '45, female', id: 'SF-10455', co: 'Northwind Shipping', phone: '0900 555 0127' },
    'Ramon Delgado': { as: '42, male', id: 'SF-10482', co: 'Northwind Shipping', phone: '0900 555 0142', flag: '5 results are high', reason: 'Headache and high blood pressure for 3 days', res: [['Blood pressure', '138/88, high'], ['Normal', 'Below 120/80'], ['Date', '15 Jan 2027']] },
    'Carmela Ignacio': { as: '44, female', id: 'SF-10460', co: 'Bluewater Crewing', phone: '0900 555 0164' },
    'Oscar Magno': { as: '48, male', id: 'SF-10438', co: 'Northwind Shipping', phone: '0900 555 0131' },
    'Rodel Bautista': { as: '35, male', id: 'SF-10486', co: 'Bluewater Crewing', phone: '0900 555 0177' },
    'Teresa Lim': { as: '28, female', id: 'SF-10477', co: 'Northwind Shipping', phone: '0900 555 0185' },
    'Noel Catindig': { as: '38, male', id: 'SF-10440', co: 'Bluewater Crewing', phone: '0900 555 0192' }
  };
  const DOCTORS = {
    'Dr. Nina Robles': { spec: 'General physician', years: '12', email: 'nina@example.com', phone: '0900 555 0110' },
    'Dr. Victor Manalo': { spec: 'Cardiologist', years: '18', email: 'victor@example.com', phone: '0900 555 0111' },
    'Dr. Elena Cruz': { spec: 'Dermatologist', years: '9', email: 'elena@example.com', phone: '0900 555 0112' },
    'Dr. Samuel Ong': { spec: 'Nutritionist', years: '7', email: 'samuel@example.com', phone: '0900 555 0113' }
  };
  const initials = n => n.replace('Dr. ', '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  /* ---------- result colours: approved criteria, mg/dL. [orange from, red from, CR from] ----------
     CR is an extra flag. It never replaces the colour. The real limits will be kept in Setup. */
  const LIMITS = {
    'Fasting glucose': [100, 110, 126, 70], HbA1c: [5.7, 6.5, 6.5], 'Total cholesterol': [200, 240, 300], 'LDL cholesterol': [130, 160, 190],
    Triglycerides: [150, 200, 500], Creatinine: [1.2, 1.4, 1.6], 'Uric acid': [7.1, 9, 11]
  };
  /* Each clinic has its own set. Lakeside has none, so its results are not graded. */
  const CLINICS0 = [
    { name: 'Harborview Clinic', names: ['harborview clinic', 'harborview medical clnic'], bookings: 812, accounts: 1, on: true },
    { name: 'Southport Medical', names: ['southport medical'], bookings: 231, accounts: 0, on: true },
    { name: 'Lakeside Diagnostics', names: ['lakeside diagnostics'], bookings: 0, accounts: 0, on: true }
  ];
  const clinicList = () => S.clinics || CLINICS0;
  const LAB = {
    'Harborview Clinic': { state: 'Approved by Dr. Nina Robles, used since 1 January 2027', limits: LIMITS },
    'Southport Medical': { state: 'Approved by Dr. Nina Robles, used since 4 January 2027', limits: { ...LIMITS, 'Uric acid': [7.1, 9, 10.5] } },
    'Lakeside Diagnostics': { state: 'Not set', limits: null }
  };
  const labSet = clinic => S.lab[clinic]?.live || LAB[clinic] || { state: 'Not set', limits: null };
  function gradeOf(test, v) {
    if (test === 'HDL cholesterol') return [v < 40 ? 'Orange' : 'Green', false];
    if (test === 'Platelet count') return [v >= 150 && v <= 400 ? 'Green' : 'Not graded', v < 100 || v > 450];
    const [orange, red, cr, low] = labSet('Harborview Clinic').limits[test];
    if (low && v < low) return ['Red', true];
    return [v >= red ? 'Red' : v >= orange ? 'Orange' : 'Green', v >= cr];
  }
  const levelHtml = ([level, cr]) => `<span class="lv lv-${level === 'Not graded' ? 'none' : level.toLowerCase()}"><span>${level}</span></span>` + (cr ? `<span class="cr" title="Clinical review: a doctor needs to check this result"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3 7 4-14 3 7h4"></path></svg><span>CR</span></span>` : '');
  const LEVEL = {
    'Arturo Villanueva': ['Red', true], 'Benito Salcedo': ['Orange', true], 'Wilma Ocampo': ['Red', true], 'Ramon Delgado': ['Red', false],
    'Oscar Magno': ['Orange', false], 'Jerome Pascual': ['Orange', false]
  };

  /* ---------- small tools ---------- */
  function toast(message, link) {
    $('.demo-toast')?.remove();
    const t = document.createElement('div');
    t.className = 'demo-toast';
    t.setAttribute('role', 'status');
    t.append(message);
    if (link) {
      const a = document.createElement('a');
      a.href = link[1] + '.html';
      a.textContent = link[0];
      t.append(a);
    }
    document.body.append(t);
    setTimeout(() => t.remove(), link ? 9000 : 4500);
  }
  /* A message that shows on the next page */
  const flash = (...args) => { try { sessionStorage.setItem(KEY + 'Flash', JSON.stringify(args)); } catch { /* no message */ } };
  function showFlash() {
    try {
      const f = JSON.parse(sessionStorage.getItem(KEY + 'Flash'));
      sessionStorage.removeItem(KEY + 'Flash');
      if (f) toast(...f);
    } catch { /* no message */ }
  }
  function ask({ title, text = [], ok = 'OK', cancel = 'Cancel', field, pick }) {
    return new Promise(done => {
      const d = document.createElement('dialog');
      d.className = 'demo-dialog';
      const h = document.createElement('h2');
      h.textContent = title;
      d.append(h);
      for (const line of [].concat(text)) {
        const p = document.createElement('p');
        p.textContent = line;
        d.append(p);
      }
      let input, select;
      if (pick) {
        const l = document.createElement('label');
        l.textContent = pick[0];
        select = document.createElement('select');
        select.append(...pick[1].map(o => new Option(o)));
        l.append(select);
        d.append(l);
      }
      if (field) {
        const l = document.createElement('label');
        l.textContent = field;
        input = document.createElement('input');
        l.append(input);
        d.append(l);
      }
      const end = v => { d.close(); d.remove(); done(v); };
      const row = document.createElement('div');
      const add = (label, cls, fn) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.className = cls;
        b.onclick = fn;
        row.append(b);
      };
      if (cancel) add(cancel, 'plain', () => end(null));
      add(ok, 'main', () => {
        if (!input) return end(true);
        if (input.value.trim()) end(select ? [select.value, input.value.trim()] : input.value.trim()); else input.focus();
      });
      d.append(row);
      d.addEventListener('cancel', () => { d.remove(); done(null); });
      input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('.main', d).click(); } });
      document.body.append(d);
      d.showModal();
    });
  }
  function log(what, where, who = 'Andrea Salonga') {
    S.audit.unshift({ what, where, who, n: S.audit.length });
    save();
  }
  function setText(el, value) {
    if (!el) return;
    const s = leaves(el);
    (s.length === 1 ? s[0] : el).textContent = value;
  }
  function replaceText(map, root = document.body) {
    const keys = Object.keys(map).filter(k => k && map[k] !== undefined && map[k] !== k).sort((a, b) => b.length - a.length);
    if (!keys.length) return;
    const re = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) if (w.currentNode.parentNode.nodeName !== 'SCRIPT') nodes.push(w.currentNode);
    for (const n of nodes) {
      const v = n.nodeValue.replace(re, k => map[k]);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
  }
  function enable(b, on = true) {
    if (!b) return;
    b.disabled = !on;
    b.classList.toggle('demo-on', on);
  }
  const button = (label, r = document) => $$('button', r).find(b => (label instanceof RegExp ? label.test(txt(b)) : txt(b) === label));
  function press(b) {
    const group = b.closest('[role=group]') || b.parentElement;
    for (const x of $$('button[aria-pressed]', group)) {
      x.setAttribute('aria-pressed', x === b);
      x.classList.toggle('demo-pressed', x === b);
      x.classList.toggle('demo-unpressed', x !== b);
    }
  }
  const pressed = group => txt($(`[aria-label="${group}"] [aria-pressed=true]`));
  function download(name, body) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv' }));
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Downloaded ' + name + '.csv (sample data)');
  }
  function csv(table, name) {
    const heads = $$('thead th', table);
    const skip = heads.findIndex(h => txt(h) === 'Action');
    const rows = [heads, ...$$('tbody tr', table).filter(r => !r.classList.contains('demo-hidden')).map(r => [...r.children])];
    const cell = c => {
      const l = leaves(c).map(txt);
      return '"' + (l.length ? l.join(' - ') : txt(c)).replace(/"/g, '""') + '"';
    };
    download(name, rows.map(r => r.filter((_, i) => i !== skip).map(cell).join(',')).join('\r\n'));
  }
  const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const dateOf = s => {
    const m = /(\d{1,2}) ([A-Z][a-z]{2})[a-z]* (\d{4})/.exec(s);
    return m ? new Date(+m[3], MONTHS.indexOf(m[2]), +m[1]) : null;
  };
  const clock = min => {
    const h = Math.floor(min / 60) % 24;
    return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  /* Dubai time to Philippine time */
  const plus4 = t => {
    const m = /(\d+):(\d+) (AM|PM)/.exec(t);
    return clock((+m[1] % 12 + (m[3] === 'PM' ? 12 : 0) + 4) * 60 + +m[2]);
  };

  /* Search box, selects and tabs over a list of rows */
  function filters({ rows, tests, count, empty }) {
    const host = rows[0].closest('table')?.parentElement || rows[0].parentElement;
    const none = document.createElement('p');
    none.className = 'demo-empty';
    none.textContent = empty || 'Nothing matches. Clear the search or change a filter.';
    show(none, false);
    host.after(none);
    const run = () => {
      let n = 0;
      for (const r of rows) {
        const ok = tests.every(t => t(r));
        show(r, ok);
        if (ok) n++;
      }
      show(none, !(n));
      count?.(n);
    };
    $$('main input:not([type=checkbox]), main select').forEach(i => i.addEventListener('input', run));
    run();
    return run;
  }
  const search = id => r => txt(r).toLowerCase().includes($('#' + id).value.trim().toLowerCase());
  const choice = (id, cell) => r => {
    const s = $('#' + id);
    return s.selectedIndex === 0 || txt(cell === undefined ? r : r.children[cell]).includes(s.value);
  };
  const footer = () => $$('main div, main p, main span').find(x => !x.children.length && /^Showing \d/.test(txt(x)));

  /* Remember what was typed when a Save button is pressed */
  const formKey = () => [page, { Company: S.co, DoctorEdit: S.doctor, StaffEdit: S.staffName }[page] || ''].join(':');
  const fields = () => $$('main input, main select, main textarea');
  const isTick = f => f.type === 'checkbox' || f.type === 'radio';
  const rememberForm = () => { S.forms[formKey()] = fields().map(f => (isTick(f) ? f.checked : f.value)); save(); };
  function restoreForm() {
    const v = S.forms[formKey()], f = fields();
    if (!v || v.length !== f.length) return;
    f.forEach((x, i) => { if (isTick(x)) x.checked = v[i]; else x.value = v[i]; });
  }

  /* ---------- buttons: each page adds its own, then the common ones ---------- */
  const acts = [];
  const act = (test, fn) => acts.push([test, fn]);
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || b.closest('.demo-dialog') || b.id === 'reset') return;
    const l = txt(b);
    const hit = acts.find(([test]) => (test instanceof RegExp ? test.test(l) : test === l));
    if (hit) hit[1](b, l);
    else if (b.hasAttribute('aria-pressed')) press(b);
    else toast('This part is only a picture in the demo.');
  });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  const pages = {};

  /* ---------- PEME ---------- */
  const PEME_BASE = { PemeStart: 'Paolo Simbulan', PemeDetails: 'Liza Marasigan', PemeAnalyse: 'Liza Marasigan', PemeReview: 'Liza Marasigan', PemeOutcome: 'Liza Marasigan', PemeRetaking: 'Liza Marasigan', PemeRetakeWait: 'Liza Marasigan', PemeNotify: 'Liza Marasigan' };
  const PEME_OWN = { PemeJerome: 'Jerome Pascual', PemeOngoing: 'Dennis Arroyo', PemeUnfinished: 'Grace Olivares' };
  const STATUS_COLOR = { 'On-going': ['#fcefd9', '#7a4300'], Pending: ['#fcefd9', '#7a4300'], Unfinished: ['#ebeff2', '#4a5864'], Completed: ['#e3f3ea', '#17603d'] };
  function setupPeme() {
    const base = PEME_BASE[page];
    const who = page === 'PemeDetails' ? base : PEME_OWN[page] || (P[S.who]?.exam ? S.who : base);
    S.who = who;
    save();
    const a = P[base], b = P[who];
    if (base && who !== base) {
      replaceText({
        [base]: who, [a.as]: b.as, [a.id]: b.id, [a.co]: b.co, [a.clinic]: b.clinic, [a.ref]: b.ref, [a.day]: b.day,
        [a.refS]: b.refS, [a.exam]: b.exam, [a.until]: b.until, [a.left]: b.left, [a.phone || '-none-']: b.phone || 'No mobile number'
      });
      document.title = document.title.replace(base, who);
      const d = dateOf(b.exam);
      const iso = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
      $$('#fp, #ex').forEach(i => { i.value = iso; });
      const now = S.peme[who]?.status || b.status;
      if (page !== 'PemeRetakeWait' && page !== 'PemeNotify' && STATUS_COLOR[now]) {
        const pill = leaves($('main')).find(x => txt(x) === 'Scheduled');
        if (pill) {
          pill.textContent = now;
          const box = pill.style.background ? pill : pill.parentElement;
          [box.style.background, box.style.color] = STATUS_COLOR[now];
        }
      }
      if (page === 'PemeNotify' && !b.phone) {
        const li = $$('main li').find(x => txt(x).startsWith('SMS to the patient'));
        replaceText({ Sent: 'Not sent', ', 18 Jan 2027, 9:42 AM': '. Add it in Users first' }, li);
        replaceText({ 'The system sent everything by itself, one time only. There is nothing to press.': 'The SMS waits for a mobile number. Everything else was sent.' });
      }
    }
    const mark = (step, target, text, status) => {
      S.peme[who] = { status: status || S.peme[who]?.status || b.status, step, page: target, text };
      save();
    };
    const targets = [who === 'Liza Marasigan' ? 'PemeDetails' : 'PemeStart', 'PemeAnalyse', 'PemeReview', 'PemeOutcome', 'PemeNotify'];
    $$('ol[aria-label="Steps of the PEME"] button').forEach((s, i) => {
      if (!s.disabled) act(txt(s), () => { if (s.getAttribute('aria-pressed') !== 'true') go(targets[i]); });
    });
    const next = button(/^Next:/);
    const hint = next?.previousElementSibling;

    act('Set to Pending', x => {
      if (!x.closest('[role=dialog]')) return go('PemeRetaking');
      mark(1, 'PemeRetakeWait', 'Pending, ' + b.left, 'Pending');
      log(`Set the PEME of ${who} to Pending`, 'PEME bookings');
      flash('Set to Pending. In the real system, the patient gets an SMS now.');
      go('PemeRetakeWait');
    });
    act('Cancel', () => (history.length > 1 ? history.back() : go('PemeOutcome')));

    act(/^Choose files or drop/, x => {
      const ul = document.createElement('ul');
      ul.className = 'demo-files';
      for (const [name, size] of [['Medical examination report.pdf', '1.2 MB'], ['Laboratory results.pdf', '0.8 MB'], ['Chest X-ray.png', '2.4 MB']]) {
        const li = document.createElement('li');
        for (const [tag, v] of [['strong', name], ['span', size], ['em', 'Uploaded']]) {
          const el = document.createElement(tag);
          el.textContent = v;
          li.append(el);
        }
        ul.append(li);
      }
      x.replaceWith(ul);
      setText(hint, '3 files are ready.');
      enable(next);
      toast('3 sample files added. No real file is needed.');
    });
    const checkFiles = () => {
      const li = $$('ul[aria-label=Files] li');
      const bad = li.some(x => /Failed/.test(txt(x)));
      enable(next, li.length > 0 && !bad);
      setText(hint, !li.length ? 'Add at least one file.' : bad ? 'Try the failed file again, or remove it.' : li.length === 1 ? '1 file is ready.' : li.length + ' files are ready.');
    };
    act('Try again', x => {
      const st = $('[role=status]', x.closest('li'));
      const bar = st.previousElementSibling?.firstElementChild;
      setText(st, 'Uploaded');
      st.style.color = '#17603d';
      if (bar) { bar.style.width = '100%'; bar.style.background = '#17603d'; }
      x.remove();
      checkFiles();
    });
    act('Remove', x => {
      if (page === 'PemeDetails') { x.closest('li').remove(); return checkFiles(); }
      const f = leaves($('main')).find(s => /certificate\.pdf$/.test(txt(s)));
      f.textContent = 'No certificate yet';
      setText(x, 'Add');
      enable(button('Complete the PEME'), false);
    });
    act('Add', x => {
      leaves($('main')).find(s => txt(s) === 'No certificate yet').textContent = 'PEME certificate.pdf';
      setText(x, 'Remove');
      enable(button('Complete the PEME'));
    });
    act('Next: analyse the files', () => {
      mark(2, 'PemeAnalyse', 'Step 2 of 5: the AI reads the files');
      log(`Added the PEME files of ${who}`, 'PEME bookings');
      go('PemeAnalyse');
    });

    if (page === 'PemeAnalyse') {
      const label = leaves($('main')).find(s => txt(s) === '70%');
      const bar = label.closest('div').nextElementSibling.firstElementChild;
      const rows = $$('main ol:not([aria-label]) li strong');
      const color = { Done: '#17603d', Now: '#7a4300', Waiting: '#4f5f6b' };
      let n = 0;
      bar.style.transition = 'width .25s linear';
      const tick = () => {
        n = Math.min(100, n + 5);
        label.textContent = n + '%';
        bar.style.width = n + '%';
        const at = n < 30 ? 0 : n < 50 ? 1 : n < 90 ? 2 : 3;
        rows.forEach((r, i) => {
          const s = n === 100 || i < at ? 'Done' : i === at ? 'Now' : 'Waiting';
          setText(r, s);
          r.style.color = color[s];
        });
        if (n < 100) return setTimeout(tick, 200);
        replaceText({ 'Reading 3 files': 'The draft is ready', 'Please wait, or come back later.': 'Ready. A person checks every value next.' });
        enable(next);
        mark(3, 'PemeReview', 'Step 3 of 5: the AI draft is ready');
      };
      tick();
    }
    act('Next: check the values', () => go('PemeReview'));

    if (page === 'PemeReview') {
      const rows = $$('[role=row]').filter(r => $('input', r));
      const missed = rows.map(r => r.lastElementChild.innerHTML).find(h => /Missed by AI/.test(h));
      const color = r => {
        const v = $('input', r).value.trim();
        r.lastElementChild.innerHTML = v === '' || isNaN(v) ? missed : `<span class="levels">${levelHtml(gradeOf(txt(r.children[0]), +v))}</span>`;
      };
      rows.forEach(r => { color(r); $('input', r).addEventListener('input', () => color(r)); });
    }
    act(/^The values are correct/, () => {
      mark(4, 'PemeOutcome', 'Step 4 of 5: choose the outcome');
      log(`Checked and saved the PEME values of ${who}`, 'PEME bookings');
      flash('The results are saved.');
      go('PemeOutcome');
    });
    act(/^Passed/, () => { if (page === 'PemeRetaking') go('PemeOutcome'); });
    act(/^Not passed/, () => { if (page === 'PemeOutcome') go('PemeRetaking'); });
    act('Complete the PEME', async () => {
      if (!await ask({ title: 'Complete this PEME?', text: `${who} becomes Completed. In the real system, the SMS and the certificate go out at once.`, ok: 'Complete the PEME' })) return;
      mark(5, 'PemeNotify', 'All five steps are done', 'Completed');
      log(`Completed the PEME of ${who}`, 'PEME bookings');
      go('PemeNotify');
    });
    act(/^(Not finished|Finished at another|There is a result)/, (x, l) => {
      press(x);
      $('.demo-main')?.remove();
      const result = l.startsWith('There is');
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'demo-main';
      c.textContent = result ? 'Add the files' : 'Confirm and archive';
      $('#un').closest('label').after(c);
    });
    act('Add the files', () => go('PemeStart'));
    act('Confirm and archive', () => {
      mark(0, 'PemeUnfinished', 'Confirmed with the clinic. Archived today', 'Archived');
      log(`Archived the PEME of ${who}`, 'PEME bookings');
      flash(`${who} moved to Archived.`);
      go('PemeBookings');
    });
  }
  Object.keys({ ...PEME_BASE, ...PEME_OWN }).forEach(p => { pages[p] = setupPeme; });

  /* Tabs such as "Completed (3)": counts, pressing and filtering */
  const tabKey = b => txt(b).replace(/ ?\(.*/, '');
  function countTabs(group, rows, hit) {
    $$(`[aria-label="${group}"] button`).forEach(b => {
      const k = tabKey(b);
      b.textContent = `${k} (${rows.filter(r => hit(r, k)).length})`;
    });
  }

  pages.PemeBookings = () => {
    const rows = $$('tbody tr'), pill = {}, nameOf = r => txt(leaves(r.children[0])[0]);
    rows.forEach(r => {
      pill[txt(r.children[4])] ??= r.children[4].innerHTML;
      r.dataset.st = /Archived by itself/.test(txt(r)) ? 'Archived' : txt(r.children[4]);
    });
    const linkHtml = rows[1].children[6].innerHTML;
    for (const r of rows) {
      const st = S.peme[nameOf(r)];
      if (!st) continue;
      r.dataset.st = st.status;
      r.children[4].innerHTML = pill[st.status] || pill.Unfinished;
      r.children[5].textContent = st.text;
      if (st.status === 'Archived') {
        replaceText({ Unfinished: 'Archived' }, r.children[4]);
        r.children[6].textContent = 'Nothing to do';
        continue;
      }
      r.children[6].innerHTML = linkHtml;
      $$('a', r).forEach(a => { a.href = st.page + '.html'; });
      setText($('a', r.children[6]), { 1: 'Add files', 2: 'See progress', 3: 'Check values', 4: 'Set outcome', 5: 'See details' }[st.step]);
    }
    $('tbody').addEventListener('click', e => { if (e.target.closest('a')) { S.who = nameOf(e.target.closest('tr')); save(); } });
    let tab = 'All';
    const hit = (r, t) => (t === 'All' ? r.dataset.st !== 'Archived' : r.dataset.st === t);
    countTabs('Filter by status', rows, hit);
    const month = r => {
      const m = $('#mo');
      if (!m.selectedIndex) return true;
      const [mon, y] = m.value.split(' ');
      return txt(r.children[2]).includes(mon.slice(0, 3) + ' ' + y);
    };
    const status = leaves($('[role=status]')).find(x => /^Showing/.test(txt(x))) || $('[role=status]');
    const run = filters({ rows, tests: [r => hit(r, tab), search('q'), choice('co', 1), choice('cl', 2), month], count: n => { status.textContent = `Showing ${n} of ${rows.length} bookings. `; } });
    act(/ \(\d+\)$/, b => { press(b); tab = tabKey(b); run(); });
  };

  /* ---------- Care Ops ---------- */
  /* last contact, why, then three things to do */
  const TASKS = {
    'Arturo Villanueva': ['No contact yet', 'HbA1c 10.2%. The alert limit is 6.5%. The result came in today at 7:40 AM.', 'Ask how the patient feels today', 'Offer a doctor consult today or tomorrow', 'Ask about current medicine'],
    'Benito Salcedo': ['No contact yet', 'The ECG report from the PEME says atrial fibrillation. A doctor must look at it.', 'Ask about chest pain or dizziness', 'Book a doctor consult', 'Ask about current medicine'],
    'Wilma Ocampo': ['15 Jan 2027, no answer', 'The cholesterol result is very high. Two calls had no answer. After this call, the team lead is told.', 'Try the mobile number again', 'Send a message if there is no answer', 'Explain the result in simple words'],
    'Jerome Pascual': ['29 Dec 2026, reached', 'The PEME is Pending. The last day to finish it is 25 Jan 2027, 7 days from today.', 'Remind the patient of the last day', 'Ask when they go back to the clinic', 'Ask if they need help with the schedule'],
    'Dennis Arroyo': ['No contact yet', 'Referred on 31 Dec 2026. The booking did not move for 18 days.', 'Ask if the patient went to the clinic', 'Ask the clinic for the status', 'Agree on an exam date'],
    'Grace Olivares': ['8 Jan 2027, reached', 'No passed result came within 30 days of the exam. The booking is now Unfinished.', 'Ask the clinic for the real status', 'Ask the patient what happened', 'Write who confirmed it'],
    'Ramon Delgado': ['13 Jan 2027, reached', 'The health plan has waited 3 days for the doctor.', 'Remind the doctor to review the plan', 'Tell the patient the plan is coming', 'Check the allergy note'],
    'Liza Marasigan': ['No contact yet', 'The AI read the PEME files. A person must check the values before they are saved.', 'Open the PEME booking', 'Compare the values with the report', 'Fill in what the AI missed'],
    'Carmela Ignacio': ['15 Jan 2027, reached', 'The patient asked for a call at 2:00 PM about the new blood pressure medicine.', 'Ask how the new medicine feels', 'Ask for the last blood pressure', 'Offer a doctor consult if needed'],
    'Oscar Magno': ['16 Oct 2026, reached', 'It is month 3 of the weight goal.', 'Ask for the weight today', 'Ask what was hard this month', 'Agree on the next goal'],
    'Rodel Bautista': ['No contact yet', 'The health questionnaire is not finished after 10 days and two SMS reminders.', 'Ask if the patient has a problem with the form', 'Offer to finish it by phone', 'Check the email address'],
    'Teresa Lim': ['No contact yet', 'The app was not opened for 14 days after the invitation.', 'Ask if the invitation arrived', 'Help the patient log in', 'Explain what the app is for']
  };
  const OUTCOME = {
    Reached: 'The task is finished. The system plans the next check-in by itself.',
    'No answer': 'The task comes back tomorrow morning. After 3 calls, the team lead is told.',
    'Call back later': 'The system adds a follow-up and reminds you 15 minutes before.',
    'Needs a doctor': 'After you save, the booking page for a doctor opens with this patient.'
  };
  pages.CareOps = () => {
    const rows = $$('[aria-label=Tasks] button'), nameOf = r => txt($('strong', r)), level = r => txt(r.firstElementChild);
    const panel = $('[aria-label="Selected task"]'), saveB = button('Save and open next patient'), plan = saveB.previousElementSibling;
    const outs = $$('[aria-label="What happened"] button'), note = $('#nt'), heading = $('main h1');
    const fin = $$('main span').find(s => txt(s) === '0 of 12'), bar = fin.parentElement.nextElementSibling.firstElementChild;
    const phone = $$('div', panel).find(x => !$('div', x) && /^\d{4} \d{3} \d{4}$/.test(txt(x)));
    let tab = 'All', cur, out;
    const shown = (r, t) => (t === 'Done' ? !!S.done[nameOf(r)] : !S.done[nameOf(r)] && (t === 'All' || level(r) === t));
    function draw() {
      const left = rows.filter(r => shown(r, 'All')).length;
      countTabs('Filter tasks', rows, shown);
      rows.forEach(r => {
        show(r, shown(r, tab));
        const s = S.done[nameOf(r)];
        if (s) setText(r.lastElementChild, 'Done: ' + s.how.toLowerCase());
      });
      heading.textContent = left === 0 ? 'Everyone is done for today' : left === 1 ? '1 patient needs you today' : left + ' patients need you today';
      fin.textContent = `${rows.length - left} of ${rows.length}`;
      bar.style.width = (rows.length - left) / rows.length * 100 + '%';
      badge();
    }
    function open(r) {
      cur = r;
      out = null;
      show(panel, r);
      if (!r) return;
      const n = nameOf(r), p = P[n], t = TASKS[n], s = S.done[n];
      press(r);
      setText($('h2', panel), n);
      $('h2', panel).nextElementSibling.textContent = `${p.as}, ${p.co}`;
      setText(phone, p.phone);
      $('#lv').innerHTML = LEVEL[n] ? levelHtml(LEVEL[n]) : '';
      show($('#lv'), LEVEL[n]);
      phone.nextElementSibling.textContent = 'Last contact: ' + t[0];
      setText($('h3', panel).nextElementSibling, t[1]);
      $$('fieldset label', panel).forEach((l, i) => { $('input', l).checked = false; setText($('span', l), t[i + 2]); });
      outs.forEach(o => { o.setAttribute('aria-pressed', 'false'); o.classList.remove('demo-pressed'); o.disabled = !!s; });
      note.value = s ? s.note : '';
      plan.textContent = s ? `Saved today as "${s.how}".` : 'Choose what happened. The system then plans the next step for you.';
      enable(saveB, false);
    }
    act(/^(Urgent|Priority|Routine)(?! ?\()/, b => open(b));
    act(/^(All|Urgent|Priority|Routine|Done) ?\(/, b => { press(b); tab = tabKey(b); draw(); open(rows.find(r => shown(r, tab))); });
    act(/^(Reached|No answer|Call back later|Needs a doctor)$/, (b, l) => { press(b); out = l; plan.textContent = OUTCOME[l]; enable(saveB); });
    act('Save and open next patient', () => {
      const n = nameOf(cur), i = rows.indexOf(cur);
      S.done[n] = { how: out, note: note.value.trim() };
      log(`Recorded a call with ${n}, ${out.toLowerCase()}`, 'Care Ops');
      if (out === 'Needs a doctor') { S.who = n; flash(`Saved. Now book a doctor for ${n}.`); return go('ConsultBook'); }
      draw();
      toast(`Saved. ${n} is done for today.`);
      open([...rows.slice(i), ...rows].find(r => shown(r, tab)));
    });
    draw();
    open(rows.find(r => shown(r, 'All')));
  };
  /* The number next to Care Ops in the menu */
  function badge() {
    const b = $('.side nav a[href="CareOps.html"] span:last-child');
    if (!b || !/^\d+$/.test(txt(b))) return;
    const n = 12 - Object.keys(S.done).length;
    b.textContent = n;
    b.style.visibility = n ? '' : 'hidden';
  }
  pages.CareOpsPatients = () => {
    const rows = $$('tbody tr');
    let tab = 'All';
    const T = {
      All: () => true, 'Clinical review': r => !!$('.cr', r), Red: r => /^Red/.test(txt(r.children[2])), 'No contact in 90 days': r => /Never|Oct 2026/.test(txt(r.children[3])),
      'No PEME result': r => /No data/.test(txt(r)), 'Questionnaire not finished': () => false, 'App not opened': () => false
    };
    const run = filters({ rows, tests: [r => T[tab](r), search('q'), choice('c', 1), choice('rk', 2)], empty: 'Nobody in the short sample list. The number on the button is for all 1,000 patients.' });
    act(/ \([\d,]+\)$/, b => { press(b); tab = tabKey(b); run(); });
    const order = ['Red', 'Orange', 'Green', 'No data'];
    const rank = r => order.findIndex(o => txt(r.children[2]).startsWith(o)) - ($('.cr', r) ? 10 : 0);
    const seen = r => (/Never/.test(txt(r.children[3])) ? 0 : +(dateOf(txt(r.children[3])) || new Date(2027, 0, 15)));
    $('#s').addEventListener('input', e => {
      const by = [(a, b) => rank(a) - rank(b), (a, b) => seen(a) - seen(b), (a, b) => txt(a).localeCompare(txt(b))][e.target.selectedIndex];
      $('tbody').append(...[...rows].sort(by));
    });
    act('Send a group message', async () => {
      if (!await ask({ title: 'Group message', text: 'It goes to every patient in the list you see now.', field: 'Message', ok: 'Send' })) return;
      log('Sent a group message', 'Care Ops');
      toast('Message sent (demo only, nobody gets it).');
    });
  };
  pages.CareOpsTeam = () => {
    act('Take over', b => { setText(b, 'You have it'); b.disabled = true; log('Took over the urgent task of Felix Navarro', 'Care Ops', 'Team lead'); toast('The task is now yours.'); });
    act('Cover for someone on leave', () => toast('Choosing a cover is not part of this demo.'));
  };
  pages.CareOpsReminders = () => act('Add a rule', () => toast('Adding a rule is not part of this demo.'));
  pages.CareOpsWeek = () => act('Add a follow-up', async () => {
    const n = await ask({ title: 'Add a follow-up', field: 'Patient name', ok: 'Add' });
    if (!n) return;
    const r = $('tbody tr').cloneNode(true), l = leaves(r.children[0]);
    l[0].textContent = n;
    if (l[1]) l[1].textContent = P[n]?.id || 'Sample';
    ['Fri 22 Jan, 10:00 AM', 'Check in', 'Care manager'].forEach((v, i) => { r.children[i + 1].textContent = v; });
    $('tbody').append(r);
    toast('Follow-up added.');
  });

  /* ---------- Consultations, mobile app side. The patient in the app is Ramon Delgado. ---------- */
  const ME = 'Ramon Delgado';
  const DAYS = { Today: ['Monday, 18 January 2027', 'Mon 18 Jan'], 'Wed 20': ['Wednesday, 20 January 2027', 'Wed 20 Jan'], 'Fri 22': ['Friday, 22 January 2027', 'Fri 22 Jan'] };
  const APP0 = { doctor: 'Dr. Nina Robles', day: 'Wed 20', time: '10:00 AM', reason: 'Headache and high blood pressure for 3 days' };
  const booking = () => ({ ...APP0, ...S.app });
  const adminTime = a => `${a.day === 'Today' ? 'Today' : DAYS[a.day][1]}, ${plus4(a.time)}`;
  const appMap = () => {
    const a = booking();
    return {
      'Dr. Nina Robles': a.doctor, NR: initials(a.doctor), 'General physician': DOCTORS[a.doctor].spec, 'Wednesday, 20 January 2027': DAYS[a.day][0],
      'Wed 20 Jan': DAYS[a.day][1], '10:00 AM': a.time, '2:00 PM': plus4(a.time), [APP0.reason]: a.reason
    };
  };
  const appMenu = () => act(/^(Home|Health|Report)$/, () => toast('This demo covers only the Consult tab.'));
  pages.AppConsult = () => {
    appMenu();
    const spec = { General: 'General physician', Heart: 'Cardiologist', Skin: 'Dermatologist' };
    act(/^(All|General|Heart|Skin)$/, (b, l) => {
      press(b);
      $$('article').forEach(a => { show(a, l === 'All' || txt(a).includes(spec[l])); });
    });
    $$('article a').forEach(a => a.addEventListener('click', () => { S.draft = { ...APP0, doctor: Object.keys(DOCTORS).find(d => txt(a.closest('article')).includes(d)) }; save(); }));
    $('a[href="AppPrescription.html"]').addEventListener('click', () => { S.rx = S.consults[ME]?.status === 'Completed' ? 'new' : 'old'; save(); });
  };
  pages.AppSchedule = () => {
    const d = S.draft || booking(), doc = DOCTORS[d.doctor], reason = $('#sy');
    replaceText({ 'Dr. Nina Robles': d.doctor, NR: initials(d.doctor), 'General physician, 12 years': `${doc.spec}, ${doc.years} years` });
    reason.value = d.doctor !== APP0.doctor && d.reason === APP0.reason ? '' : d.reason;
    act('Continue', () => {
      if (!reason.value.trim()) { reason.focus(); return toast('Write what the problem is first.'); }
      S.app = { doctor: d.doctor, day: pressed('Day'), time: pressed('Time'), reason: reason.value.trim() };
      delete S.draft;
      S.consults[ME] = { doctor: d.doctor, when: adminTime(S.app), by: 'Booked in the app', status: 'Booked', reason: S.app.reason };
      log(`Booked a consultation with ${d.doctor} in the app`, 'Consultations', ME);
      go('AppBooked');
    });
  };
  pages.AppBooked = () => {
    replaceText(appMap());
    if (S.app) toast('The staff can see this booking now.', ['See it in the admin', 'Consults']);
  };
  pages.AppDetails = () => {
    replaceText(appMap());
    act('Join the video call', () => { S.who = ME; save(); toast('The video call opens here in the real app.', ['Go to the doctor', 'DoctorLink']); });
    act('Cancel', async () => {
      if (!await ask({ title: 'Cancel this consultation?', ok: 'Yes, cancel it', cancel: 'Keep it' })) return;
      const a = booking();
      S.consults[ME] = { doctor: a.doctor, when: adminTime(a), by: 'Booked in the app', status: 'Cancelled', reason: a.reason, next: 'Cancelled by the patient' };
      log('Cancelled a consultation in the app', 'Consultations', ME);
      flash('The consultation is cancelled.');
      go('AppMyConsults');
    });
    $('a[href="AppSchedule.html"]').addEventListener('click', () => { S.draft = booking(); save(); });
  };
  pages.AppMyConsults = () => {
    appMenu();
    const first = $('article'), old = first.cloneNode(true), st = S.consults[ME]?.status || 'Booked';
    replaceText(appMap(), first);
    replaceText({ 'Dr. Nina Robles': 'Dr. Elena Cruz', NR: 'EC', 'General physician': 'Dermatologist', 'Wed 20 Jan': 'Fri 8 Jan', '10:00 AM': '12:00 PM', Booked: 'Completed' }, old);
    const toPrescription = (el, rx) => { const a = $('a', el); a.href = 'AppPrescription.html'; a.addEventListener('click', () => { S.rx = rx; save(); }); };
    toPrescription(old, 'old');
    first.after(old);
    const coming = st === 'Booked' ? [first] : [], past = st === 'Booked' ? [old] : [first, old];
    if (st !== 'Booked') {
      replaceText({ Booked: st }, first);
      if (st === 'Completed') toPrescription(first, 'new'); else $('a', first).remove();
    }
    const none = document.createElement('p');
    none.className = 'demo-empty';
    none.textContent = 'No consultation is coming.';
    old.after(none);
    const openTab = t => {
      const list = t === 'Coming' ? coming : past;
      [first, old].forEach(x => { show(x, list.includes(x)); });
      show(none, !(list.length));
    };
    const [c, p] = $$('[aria-label=Show] button');
    c.textContent = `Coming (${coming.length})`;
    p.textContent = `Past (${past.length})`;
    act(/^(Coming|Past)/, b => { press(b); openTab(tabKey(b)); });
    press(coming.length ? c : p);
    openTab(coming.length ? 'Coming' : 'Past');
  };
  pages.AppPrescription = () => {
    const c = S.consults[ME], a = booking(), isNew = S.rx === 'new' && c?.status === 'Completed', noFile = isNew && !c.file;
    if (isNew) {
      replaceText({
        'Dr. Elena Cruz': a.doctor, EC: initials(a.doctor), Dermatologist: DOCTORS[a.doctor].spec, 'Friday, 8 January 2027': DAYS[a.day][0],
        '12:00 PM': a.time, '4:00 PM': plus4(a.time), '8 January 2027': DAYS[a.day][0].replace(/^\w+, /, '')
      });
    }
    act('View the prescription', () => (noFile ? toast('The doctor gave no prescription this time.') : ask({ title: 'Prescription', text: [`For ${ME}, from ${isNew ? a.doctor : 'Dr. Elena Cruz'}.`, 'Sample only. The real PDF from the doctor opens here.'], ok: 'Close', cancel: null })));
    const stars = $$('[aria-label=Rating] button'), send = button('Send');
    /* The stars have no text, so they are the only buttons with an empty label */
    act(/^$/, s => {
      const i = stars.indexOf(s);
      stars.forEach((x, j) => { x.setAttribute('aria-pressed', j === i); $('path', x).setAttribute('fill', j <= i ? 'currentColor' : 'none'); });
      enable(send);
    });
    act('Send', b => { b.textContent = 'Thank you'; enable(b, false); toast('Thank you for the feedback.'); });
  };

  /* ---------- Consultations, admin and doctor side ---------- */
  const CONSULT0 = {
    'Arturo Villanueva': { doctor: 'Dr. Nina Robles', when: 'Today, 11:00 AM', status: 'Booked', by: 'Booked by Andrea Salonga', reason: P['Arturo Villanueva'].reason },
    [ME]: { doctor: 'Dr. Nina Robles', when: 'Wed 20 Jan, 2:00 PM', status: 'Booked', by: 'Booked in the app', reason: P[ME].reason }
  };
  const consultOf = n => S.consults[n] || CONSULT0[n];
  const consultWho = () => (consultOf(S.who) ? S.who : 'Arturo Villanueva');
  pages.Consults = () => {
    const rows = $$('tbody tr'), pill = {}, nameOf = r => txt(leaves(r.children[0])[0]);
    rows.forEach(r => { pill[txt(r.children[3])] ??= r.children[3].innerHTML; });
    const openRow = rows[1], linkHtml = openRow.children[4].innerHTML;
    const two = (cell, a, b) => { const l = leaves(cell); l[0].textContent = a; l[1].textContent = b; };
    for (const [n, c] of Object.entries(S.consults)) {
      let r = rows.find(x => nameOf(x) === n && /Booked|Needs/.test(txt(x.children[3])));
      if (!r) { r = openRow.cloneNode(true); openRow.after(r); rows.splice(2, 0, r); }
      two(r.children[0], n, P[n].co);
      two(r.children[1], c.doctor, DOCTORS[c.doctor].spec);
      two(r.children[2], c.when, c.by);
      r.children[3].innerHTML = pill[c.status];
      if (c.status === 'Booked' || c.status === 'No-show') {
        r.children[4].innerHTML = linkHtml;
        if (c.status === 'No-show') { const a = $('a', r.children[4]); a.href = 'CareOps.html'; setText(a, 'Call the patient'); }
      } else r.children[4].textContent = c.next || (c.file ? 'Prescription sent' : 'No prescription');
    }
    $('tbody').addEventListener('click', e => { if (e.target.closest('a')) { S.who = nameOf(e.target.closest('tr')); save(); } });
    $('a[href="ConsultBook.html"]').addEventListener('click', () => { S.who = 'Benito Salcedo'; save(); });
    let tab = 'All';
    const hit = (r, t) => t === 'All' || txt(r.children[3]) === t;
    countTabs('Filter by status', rows, hit);
    if (!rows.some(r => hit(r, 'Needs an outcome'))) show($$('main section').find(s => /has ended/.test(txt(s))), false);
    const run = filters({ rows, tests: [r => hit(r, tab), search('q'), choice('dr', 1)], count: n => { $('[role=status]').textContent = `Showing ${n} of ${rows.length} consultations.`; } });
    act(/ \(\d+\)$/, b => { press(b); tab = tabKey(b); run(); });
  };
  /* Shows the chosen patient on a page that was drawn for Arturo Villanueva */
  function consultText(n) {
    const c = consultOf(n), p = P[n], a = P['Arturo Villanueva'];
    const map = {
      'Arturo Villanueva': n, AV: initials(n), [a.as]: p.as, [a.co]: p.co, [a.phone]: p.phone || 'No mobile number',
      'Dr. Nina Robles, general physician': `${c.doctor}, ${DOCTORS[c.doctor].spec.toLowerCase()}`, 'Dr. Nina Robles': c.doctor,
      'Today, 11:00 AM': c.when, [a.reason]: c.reason || p.reason || 'Nothing written'
    };
    if (n !== 'Arturo Villanueva') {
      map['Andrea Salonga, today, 9:25 AM'] = c.by === 'Booked in the app' ? 'The patient, in the app' : 'Andrea Salonga, today';
      map['PEME results, 18 Jan 2027'] = 'PEME results';
      map['1 result is very high'] = p.flag || 'From the last PEME';
    }
    replaceText(map);
    document.title = document.title.replace('Arturo Villanueva', n);
    return c;
  }
  pages.ConsultDetails = () => {
    const n = consultWho(), c = consultText(n);
    S.who = n;
    save();
    act('Change the time', () => go('ConsultBook'));
    act('Cancel', async () => {
      if (!await ask({ title: `Cancel the consultation of ${n}?`, ok: 'Yes, cancel it', cancel: 'Keep it' })) return;
      S.consults[n] = { ...c, status: 'Cancelled', next: 'Cancelled by staff' };
      log(`Cancelled the consultation of ${n}`, 'Consultations');
      flash('The consultation is cancelled.');
      go('Consults');
    });
    act('Copy the link', () => {
      navigator.clipboard?.writeText(new URL('DoctorLink.html', location.href).href).catch(() => {});
      toast('Link copied. The doctor opens it with no login.', ['Open it as the doctor', 'DoctorLink']);
    });
  };
  pages.DoctorLink = () => {
    const n = consultWho(), c = consultText(n), send = button('Send to Hoops'), note = $('#nt');
    let outcome = 'Completed', attached = false;
    if (P[n].res) $$('dl dt').forEach((dt, i) => { [dt.textContent, dt.nextElementSibling.textContent] = P[n].res[i]; });
    else show($('dl'), false);
    const check = () => enable(send, outcome === 'No-show' || attached || !!note.value.trim());
    act('Join the video call', () => toast('The video call opens here in the real system.'));
    act(/^(Completed|No-show)/, (b, l) => { press(b); outcome = l.startsWith('No') ? 'No-show' : 'Completed'; check(); });
    act('Add the prescription file', b => { attached = true; b.textContent = 'prescription.pdf added'; check(); });
    act('prescription.pdf added', b => { attached = false; b.textContent = 'Add the prescription file'; check(); });
    note.addEventListener('input', check);
    act('Send to Hoops', b => {
      S.consults[n] = { ...c, status: outcome, file: attached, note: note.value.trim() };
      if (n === ME) S.rx = 'new';
      log(`${outcome === 'Completed' ? 'Finished' : 'Marked as no-show'}: the consultation of ${n}`, 'Consultations', c.doctor);
      b.textContent = 'Sent';
      enable(b, false);
      toast('Sent to Hoops.', n === ME && outcome === 'Completed' ? ['See what the patient gets', 'AppPrescription'] : ['See the admin list', 'Consults']);
    });
  };
  pages.ConsultBook = () => {
    const n = P[S.who] ? S.who : 'Benito Salcedo', p = P[n], b0 = P['Benito Salcedo'];
    const confirm = button('Confirm the booking'), side = confirm.closest('aside');
    replaceText({ 'Benito Salcedo': n, [b0.as]: p.as, [b0.co]: p.co, [b0.phone]: p.phone || 'No mobile number', [b0.flag]: p.flag || TASKS[n]?.[1] || 'The care manager asked for a doctor' }, $('main'));
    if (n !== 'Benito Salcedo') $('#why').value = consultOf(n)?.reason || p.reason || TASKS[n]?.[1] || '';
    const cell = t => leaves(side).find(x => txt(x) === t), dEl = cell('Dr. Victor Manalo'), tEl = cell('Choose a time');
    const doctor = () => Object.keys(DOCTORS).find(d => pressed('Doctor').includes(d));
    const when = () => `${pressed('Day').replace(/, 18 Jan$/, '')}, ${pressed('Time')}`;
    act(/^(Dr\. |Today|Tue |Fri |\d+:\d\d [AP]M)/, b => {
      press(b);
      dEl.textContent = doctor();
      if (pressed('Time')) { tEl.textContent = when(); enable(confirm); }
    });
    act('Confirm the booking', () => {
      S.consults[n] = { doctor: doctor(), when: when(), by: 'Booked by Andrea Salonga', status: 'Booked', reason: $('#why').value.trim() };
      log(`Booked ${doctor()} for ${n}`, 'Consultations');
      flash(`Booked for ${n}. In the real system, the patient and the doctor get an email.`);
      go('Consults');
    });
  };
  pages.ConsultFinish = () => {
    const sv = button('Save the outcome'), hint = sv.previousElementSibling, noFile = $('#nf');
    let file = false, out = 'Completed';
    const check = () => {
      const ok = out !== 'Completed' || file || noFile.checked;
      enable(sv, ok);
      setText(hint, ok ? 'Ready to save.' : 'Add the prescription, or tick that there is none.');
    };
    act(/^(Completed|No-show|The call failed)/, (b, l) => { press(b); out = /^(Completed|No-show)/.exec(l)?.[0] || 'Failed'; check(); });
    act('Choose the file from the doctor', b => { file = true; noFile.checked = false; b.textContent = 'prescription.pdf added'; check(); });
    act('prescription.pdf added', b => { file = false; b.textContent = 'Choose the file from the doctor'; check(); });
    noFile.addEventListener('change', check);
    act('Save the outcome', () => {
      S.consults['Noel Catindig'] = { doctor: 'Dr. Nina Robles', when: 'Today, 9:00 AM', by: 'Booked in the app', status: out === 'Failed' ? 'Cancelled' : out, file, next: out === 'Failed' ? 'The call failed. Book again' : '' };
      log('Saved the consultation outcome of Noel Catindig', 'Consultations');
      flash('The outcome is saved.');
      go('Consults');
    });
  };
  pages.Doctors = () => {
    const pick = e => { S.doctor = Object.keys(DOCTORS).find(d => txt(e.closest('tr')).includes(d)); go('DoctorEdit'); };
    act('Edit', pick);
    $$('tbody a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); pick(a); }));
    $$('main a[href="DoctorEdit.html"]').filter(a => !a.closest('table')).forEach(a => a.addEventListener('click', () => { S.doctor = 'new'; save(); }));
  };
  pages.DoctorEdit = () => {
    const d = S.doctor, set = o => Object.entries(o).forEach(([id, v]) => { $('#' + id).value = v; });
    if (d === 'new') {
      replaceText({ 'Dr. Nina Robles': 'Add a doctor' });
      set({ fn: '', ln: '', li: '', lg: '', yr: '', em: '', ph: '' });
    } else if (DOCTORS[d]) {
      const [, fn, ln] = d.split(' '), x = DOCTORS[d];
      replaceText({ 'Dr. Nina Robles': d });
      set({ fn, ln, sp: x.spec, yr: x.years, em: x.email, ph: x.phone });
    }
  };

  /* ---------- Analytics and Home share one set of sample numbers: [Northwind, Bluewater, Meridian] ---------- */
  const COS = ['Northwind Shipping', 'Bluewater Crewing', 'Meridian Marine'];
  const PEOPLE = [620, 380, 240], TESTED = [521, 290, 171], OPENED = [502, 300, 192];
  const PEME_MONTH = { Completed: [110, 66, 38], Scheduled: [50, 29, 17], 'On-going': [14, 11, 6], Pending: [9, 6, 3], Unfinished: [4, 3, 2] };
  const APP_USE = { 'Opened the app': OPENED, 'Questionnaire done': [440, 262, 168], 'Viewed the PEME': [318, 181, 113], 'Opened the plan': [201, 114, 73] };
  const CALLS = [214, 128, 70], CALL_RESULT = { Reached: [172, 103, 56], 'No answer': [42, 25, 14], 'Needed a doctor': [24, 14, 8] };
  const REPORTS = {
    'Patient flags': {
      unit: 'people with a PEME result', base: TESTED, short: .218, title: t => t + ' is the most common result level',
      bars: { Green: [271, 150, 90], Orange: [228, 127, 75], Red: [22, 13, 6] },
      heads: ['With PEME result', 'Red', 'Orange', 'Green'], cols: (i, f) => [f(TESTED[i]), f([22, 13, 6][i]), f([228, 127, 75][i]), f([271, 150, 90][i])]
    },
    'Health risks': {
      unit: 'people with a PEME result', base: TESTED, short: .218, title: t => t + ' is the most common health risk',
      bars: { 'High cholesterol': [156, 90, 50], 'High triglycerides': [128, 71, 42], Obesity: [100, 55, 33], 'High blood sugar': [54, 30, 18], 'High uric acid': [46, 26, 15] },
      heads: ['With PEME result', 'With 2 or more risks', 'High cholesterol', 'High risk'], cols: (i, f) => [f(TESTED[i]), f([118, 61, 35][i]), ['30%', '31%', '29%'][i], f([22, 13, 6][i])]
    },
    'PEME bookings': {
      unit: 'bookings', long: 4, short: 1, title: t => 'Most bookings are ' + t.toLowerCase(), bars: PEME_MONTH,
      heads: ['Completed', 'Scheduled', 'On-going or Pending', 'Unfinished'], cols: (i, f) => [f(PEME_MONTH.Completed[i]), f(PEME_MONTH.Scheduled[i]), f(PEME_MONTH['On-going'][i]) + f(PEME_MONTH.Pending[i]), f(PEME_MONTH.Unfinished[i])]
    },
    'App use': {
      unit: 'people enrolled', base: PEOPLE, short: 1, title: () => 'Most people opened the app, fewer opened the health plan', bars: APP_USE,
      heads: Object.keys(APP_USE), cols: (i, f) => Object.values(APP_USE).map(a => f(a[i]))
    },
    'Care Ops results': {
      unit: 'calls recorded', base: CALLS, short: .2, title: () => 'Care managers reach 4 of 5 patients', bars: CALL_RESULT,
      heads: ['Calls', ...Object.keys(CALL_RESULT)], cols: (i, f) => [f(CALLS[i]), ...Object.values(CALL_RESULT).map(a => f(a[i]))]
    }
  };
  const fmt = n => (typeof n === 'number' ? n.toLocaleString('en-US') : n);
  function bars(host, data, color) {
    const model = host.firstElementChild.cloneNode(true), max = Math.max(1, ...data.map(d => d[1]));
    host.replaceChildren(...data.map(([k, v], i) => {
      const r = model.cloneNode(true), b = r.children[1].firstElementChild;
      r.children[0].textContent = k;
      b.style.width = v / max * 100 + '%';
      b.style.background = color(i);
      r.children[2].textContent = fmt(v);
      return r;
    }));
  }
  const chosenCos = () => { const c = $('#c').selectedIndex; return c ? [c - 1] : [0, 1, 2]; };
  pages.Analytics = () => {
    let rep = 'Health risks';
    const h = $('main section h2'), unit = h.nextElementSibling, host = h.parentElement.nextElementSibling, table = $('table');
    const heads = $$('thead th').map(x => x.cloneNode(true)), rowModel = $('tbody tr').cloneNode(true);
    const draw = () => {
      const r = REPORTS[rep], idx = chosenCos(), k = $('#p').selectedIndex ? r.short : r.long || 1;
      const f = n => Math.round(n * k), sum = a => idx.reduce((t, i) => t + f(a[i]), 0);
      const data = Object.entries(r.bars).map(([n, a]) => [n, sum(a)]).sort((a, b) => b[1] - a[1]);
      h.textContent = r.title(data[0][0]);
      unit.textContent = `${fmt(r.base ? sum(r.base) : data.reduce((t, d) => t + d[1], 0))} ${r.unit}`;
      bars(host, data, i => ({ Green: '#2f8f5b', Orange: '#e38638', Red: '#c9281c' }[data[i][0]] || (i ? '#215b81' : '#e38638')));
      $('thead tr').replaceChildren(...['Company', 'Employees', ...r.heads].map((x, i) => { const c = heads[Math.min(i, 1)].cloneNode(true); c.textContent = x; return c; }));
      $('tbody').replaceChildren(...idx.map(i => {
        const t = rowModel.cloneNode(true);
        [COS[i], PEOPLE[i], ...r.cols(i, f)].forEach((v, j) => { t.children[j].textContent = fmt(v); });
        return t;
      }));
    };
    act(/^(Health risks|PEME bookings|Patient flags|App use|Care Ops results)$/, (b, l) => { press(b); rep = l; draw(); });
    act('Download Excel', () => csv(table, 'hoops-' + rep.toLowerCase().replace(/ /g, '-')));
    $$('#c, #p').forEach(s => s.addEventListener('input', draw));
    draw();
  };
  pages.Home = () => {
    const sec = t => $$('main section').find(s => txt($('h2', s)).startsWith(t)), peme = sec('PEME bookings'), people = sec('People by company');
    const host = s => $('h2', s).parentElement.nextElementSibling;
    const card = t => { const l = $$('main div').find(d => !d.children.length && txt(d) === t); return [l.nextElementSibling, l.nextElementSibling.nextElementSibling]; };
    const blue = '#215b81', orange = '#e38638';
    const draw = () => {
      const idx = chosenCos(), per = $('#p').selectedIndex, k = [1, .9, 1][per], word = ['this month', 'last month', 'this year'][per];
      const sum = (a, m = 1) => idx.reduce((t, i) => t + Math.round(a[i] * m), 0);
      card('App opened')[0].textContent = fmt(sum(OPENED));
      card('App opened')[1].textContent = Math.round(sum(OPENED) / sum(PEOPLE) * 100) + '% of enrolled';
      card('PEME completed')[0].textContent = fmt(sum(PEME_MONTH.Completed, k));
      card('PEME completed')[1].textContent = word;
      $('h2', peme).textContent = 'PEME bookings ' + word;
      bars(host(peme), Object.entries(PEME_MONTH).map(([n, a]) => [n, sum(a, k)]), i => [blue, blue, orange, orange, '#7c8b96'][i]);
      bars(host(people), idx.map(i => [COS[i], PEOPLE[i]]), () => blue);
      $$('[aria-label="App not opened"] tbody tr').forEach(r => { show(r, idx.length > 1 || txt(r).includes(COS[idx[0]])); });
      more(idx);
    };
    /* health alerts: name, ID, company, alert, urgent, result date, last contact, before the tracking start */
    const ALERTS = [
      ['Arturo Villanueva', 'SF-10467', 'Bluewater Crewing', 'HbA1c: 10.2%', true, '18 Jan 2027', 'Never'],
      ['Benito Salcedo', 'SF-10471', 'Northwind Shipping', 'ECG needs a doctor', true, '18 Jan 2027', 'Never'],
      ['Wilma Ocampo', 'SF-10455', 'Northwind Shipping', 'Very high cholesterol', true, '14 Jan 2027', '15 Jan 2027, no answer'],
      ['Felix Navarro', 'SF-10412', 'Meridian Marine', 'Fasting glucose: 13.4 mmol/L', true, '18 Jan 2027', 'Never'],
      ['Ramon Delgado', 'SF-10482', 'Northwind Shipping', 'Fasting glucose: 112 mg/dL', false, '15 Jan 2027', '13 Jan 2027, phone call'],
      ['Victor Abad', 'SF-10419', 'Meridian Marine', 'Total cholesterol: 252 mg/dL', false, '20 Nov 2026', 'Never', true]
    ];
    const reached = a => S.contact[a[0]] || (S.done[a[0]] && 'Today, in Care Ops');
    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
    const months = (host, names, rows) => {
      const max = Math.max(...rows.flatMap(r => r.slice(1)).map(v => v || 0)), colors = [blue, orange];
      const key = el('div', undefined, 'mb-key');
      key.append(...names.map((n, i) => { const s = el('span', n); s.style.setProperty('--k', colors[i]); return s; }));
      host.replaceChildren(key, ...rows.map(([m, ...v]) => {
        const r = el('div', undefined, 'mb-row');
        r.append(el('span', m));
        v.forEach((x, i) => { const b = el('i'); b.style.width = (x || 0) / max * 100 + '%'; b.style.background = colors[i]; if (x === null) b.style.visibility = 'hidden'; r.append(b, el('b', x === null ? '-' : fmt(x))); });
        return r;
      }));
    };
    function more(idx) {
      const mine = a => idx.length > 1 || a[2] === COS[idx[0]], on = id => $('#' + id).checked;
      const open = ALERTS.filter(a => mine(a) && !a[7] && !reached(a));
      card('Urgent patients waiting')[0].textContent = open.filter(a => a[4]).length;
      const list = ALERTS.filter(a => mine(a) && (on('a-old') || !a[7]) && (on('a-done') || !reached(a)) && (!on('a-urgent') || a[4]));
      show($('#no-alerts'), !list.length);
      $('#alerts').replaceChildren(...list.map(a => {
        const r = el('tr'), name = el('th', a[0]), al = el('td'), act_ = el('td'), b = el('button', 'Record contact', 'lab-plain');
        name.scope = 'row';
        name.append(el('div', a[1] + ', ' + a[2], 'u-work'));
        al.append(el('span', (a[4] ? 'Urgent. ' : '') + a[3], a[4] ? 'al urgent' : 'al'));
        b.type = 'button';
        b.dataset.name = a[0];
        act_.append(b);
        r.append(name, al, el('td', a[5]), el('td', reached(a) || a[6]), act_);
        return r;
      }));
      $$('[aria-label="PEME pending longest"] tbody tr').forEach(r => show(r, idx.length > 1 || r.dataset.co === COS[idx[0]]));
      const part = idx.reduce((t, i) => t + PEOPLE[i], 0) / 1240, p = n => Math.round(n * part), corp = p(124);
      months($('#m-app'), ['Enrolled', 'App opened'], [['Oct 2026', 150, null], ['Nov 2026', 140, null], ['Dec 2026', 186, 121], ['Jan 2027', 92, 74]].map(([m, a, b]) => [m, p(a), b === null ? null : p(b)]));
      months($('#m-peme'), ['Booked', 'Completed'], [['Dec 2026', p(268), p(190)], ['Jan 2027', idx.reduce((t, i) => t + Object.values(PEME_MONTH).reduce((s, x) => s + x[i], 0), 0), idx.reduce((t, i) => t + PEME_MONTH.Completed[i], 0)]]);
      for (const [id, data] of [['by-dept', [['Crewing', 48], ['Operations', 44], ['Finance', 32]]], ['by-loc', [['Manila', 82], ['Iloilo', 26], ['Cebu', 16]]]]) {
        let h = $('#' + id + ' .mb');
        if (!h) { h = host(people).cloneNode(true); h.classList.add('mb'); $('#' + id).append(h); }
        bars(h, data.map(([n, v]) => [n, p(v)]), () => blue);
      }
      $('#by-type').textContent = `Seafarer: ${fmt(idx.reduce((t, i) => t + PEOPLE[i], 0) - corp)}. Corporate: ${fmt(corp)}.`;
    }
    $$('.home-checks input').forEach(i => i.addEventListener('input', () => more(chosenCos())));
    act('Record contact', async b => {
      const n = b.dataset.name;
      const v = await ask({ title: 'Record contact: ' + n, text: 'It is saved in the history of the user. The alert closes until a newer result arrives.', pick: ['How', ['Phone call', 'SMS', 'WhatsApp', 'Email', 'In person', 'Other']], field: 'What was discussed or advised', ok: 'Save' });
      if (!v) return;
      S.contact[n] = `Today, ${v[0].toLowerCase()}: ${v[1]}`;
      log(`Recorded a contact with ${n}, ${v[0].toLowerCase()}`, 'Home', 'Admin staff');
      more(chosenCos());
      toast('The contact is saved. The alert is closed.');
    });
    act('Refresh', () => { $('#home-at').textContent = 'Updated just now'; draw(); });
    const goTo = id => { const s = $('#' + id); s.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $$('.go-card').forEach(c => c.addEventListener('click', e => { e.preventDefault(); goTo(c.dataset.to); }));
    $$('#c, #p').forEach(s => s.addEventListener('input', draw));
    draw();
    act('Send again', b => {
      setText(b, 'Sent');
      b.disabled = true;
      log(`Sent the certificate of ${txt(leaves(b.closest('tr').children[0])[0])} to NovoCX again`, 'Home', 'Admin staff');
      const c = card('Not received by NovoCX')[0];
      c.textContent = +c.textContent - 1;
      toast('Sent again (demo only, nothing goes to NovoCX).');
    });
  };

  /* ---------- Corporate ---------- */
  const CO = {
    'Northwind Shipping': { code: 'NWS', people: '620', dep: '84', cm: 'Andrea Salonga', logo: true },
    'Bluewater Crewing': { code: 'BWC', people: '380', dep: '41', cm: 'Andrea Salonga', logo: true },
    'Meridian Marine': { code: 'MRM', people: '240', dep: '22', cm: 'Miguel Torres' }
  };
  S.companies.forEach(c => { CO[c.name] = { ...c, people: '0', dep: '0', cm: 'Andrea Salonga', added: true }; });
  const openCo = e => { const name = txt(leaves(e.closest('tr').children[0])[0]); S.co = name; go('Company'); };
  pages.Corporate = () => {
    const body = $('tbody'), meridian = $$('tr', body)[2], done = $('tr', body).children[4].innerHTML;
    S.companies.forEach(c => {
      const r = meridian.cloneNode(true);
      replaceText({ 'Meridian Marine': c.name, MRM: c.code, 240: '0', 22: '0', 'Miguel Torres': 'Andrea Salonga' }, r);
      body.append(r);
    });
    const rows = $$('tr', body), foot = footer();
    rows.forEach(r => { if (S.logos.includes(txt(leaves(r.children[0])[0]))) r.children[4].innerHTML = done; });
    act('Open', openCo);
    $$('a', body).forEach(a => a.addEventListener('click', e => { e.preventDefault(); openCo(a); }));
    filters({ rows, tests: [search('q')], count: n => setText(foot, `Showing ${n} of ${rows.length} companies`) });
  };
  pages.CompanyNew = () => {
    const name = $('#nb'), code = $('#nc');
    code.addEventListener('input', () => { code.value = code.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); });
    act('Open', openCo);
    $$('a').find(a => txt(a) === 'Create company').addEventListener('click', e => {
      e.preventDefault();
      const n = name.value.trim(), c = code.value;
      if (!n) { name.focus(); return toast('Write the brand name first.'); }
      if (c.length !== 3) { code.focus(); return toast('The company code needs 3 letters.'); }
      if (CO[n] || Object.values(CO).some(x => x.code === c)) { code.focus(); return toast('This company or code already exists.'); }
      S.companies.push({ name: n, code: c, legal: $('#nl').value.trim() || n });
      S.co = n;
      log(`Added the company ${n}`, 'Corporate', 'Admin staff');
      flash(`${n} was added. Finish the setup here.`);
      go('Company');
    });
  };
  pages.Company = () => {
    const n = CO[S.co] ? S.co : 'Northwind Shipping', c = CO[n], logo = c.logo || S.logos.includes(n);
    S.co = n;
    replaceText({ 'Northwind Shipping': n, NWS: c.code, 620: c.people, '84 dep': c.dep + ' dep', 'northwind-logo.png': logo ? n.split(' ')[0].toLowerCase() + '-logo.png' : 'No logo yet' });
    if (n !== 'Northwind Shipping') {
      const v = { b: n, l: c.legal || n + ' Inc.', cd: c.code, ad: c.added ? '' : 'Manila', cm: c.cm };
      if (c.added) v.w = '';
      Object.entries(v).forEach(([id, x]) => { $('#' + id).value = x; });
    }
    if (!logo) {
      replaceText({ 'Setup is complete': '1 step left' });
      const li = $$('main aside li').find(x => txt(x) === 'Logo');
      $('svg', li).style.visibility = 'hidden';
      replaceText({ Logo: 'Logo is missing' }, li);
      setText(button('Upload another'), 'Upload the logo');
      const pill = leaves($('main')).find(x => txt(x) === 'No logo yet').parentElement;
      $$('svg', pill).forEach(x => { x.style.display = 'none'; });
      pill.style.background = '#fcefd9';
      pill.style.color = '#7a4300';
    }
    act(/^(Upload another|Upload the logo|Use a link)$/, () => { if (!logo) S.logos.push(n); save(); flash('Logo added (sample picture).'); location.reload(); });
  };
  pages.AuditLog = () => {
    const body = $('tbody'), model = $('tr', body);
    [...S.audit].reverse().forEach(a => {
      const r = model.cloneNode(true);
      ['18 Jan 2027, ' + clock(540 + a.n * 3), a.who, a.what, a.where].forEach((v, i) => { r.children[i].textContent = v; });
      body.prepend(r);
    });
    const rows = $$('tr', body), foot = footer(), day = r => dateOf(txt(r.children[0]));
    const from = r => { const d = dateOf($('#f').value); return !d || day(r) >= d; }, to = r => { const d = dateOf($('#t').value); return !d || day(r) <= d; };
    const kinds = [['Failed login', /^Failed login/], ['Login', /^Logged in/], ['Disable', /^(Disabled|Revoked)/], ['Enable', /^Enabled/], ['Delete', /^(Deleted|Removed)/], ['Create', /^(Added|Created|Generated|Recorded)/]];
    const kind = r => { const x = txt(r.children[2]); return (kinds.find(k => k[1].test(x)) || ['Update'])[0]; };
    const action = r => $('#ac').selectedIndex === 0 || kind(r) === $('#ac').value;
    filters({ rows, tests: [search('q'), choice('p', 3), from, to, action], count: n => setText(foot, `Showing ${n} of ${rows.length}`) });
  };

  /* ---------- Users and staff ---------- */
  /* Care manager tagging: who follows each user. Changes are kept in S.cm. */
  const cmOf = (n, first) => S.cm[n] || first;
  const showType = type => {
    $$('.only-sea').forEach(e => show(e, type === 'Seafarer'));
    $$('.only-corp').forEach(e => show(e, type === 'Corporate'));
  };
  pages.Users = () => {
    const ul = $('main ul'), rows = $$('li', ul), first = Object.fromEntries(rows.map(r => [r.dataset.name, txt($('.u-cm strong', r))]));
    const who = r => cmOf(r.dataset.name, first[r.dataset.name]), box = r => $('.u-pick', r), admin = () => S.view === 'Admin';
    /* a hidden filter does nothing */
    const pick = (id, value) => r => { const s = $('#' + id); return s.selectedIndex === 0 || !!s.closest('.demo-hidden') || value(r) === s.value; };
    const sub = $('h1').nextElementSibling, foot = footer(), upload = $('main a[href="UploadStart.html"]'), me = $('main a[href="MyProfile.html"]');
    const missing = r => { const m = $('#m'); return m.selectedIndex === 0 || (m.selectedIndex === 1 && /No mobile yet/.test(txt(r))); };
    const mine = r => admin() || who(r) === 'Andrea Salonga';
    const seen = () => rows.filter(r => !r.classList.contains('demo-hidden'));
    const count = () => {
      const n = rows.filter(r => box(r).checked).length;
      $('#picked').textContent = `${n} selected`;
      $('#bulk-ok').disabled = !n || !$('#bulk-cm').value;
      $('#bulk-no').disabled = !n;
      $('#pick-all').checked = seen().length > 0 && seen().every(r => box(r).checked);
    };
    const a = r => r.dataset.a, b = r => r.dataset.b;
    const statusBox = $$('main select').find(s => s.options[0].text === 'Active only'), notDeleted = () => statusBox.selectedIndex !== 1;
    const TOTAL = { Unassigned: 0, 'Andrea Salonga': 1000, 'Miguel Torres': 240 };
    /* the number of users beside each care manager, as in the real filter */
    const counts = () => [...$('#cm').options].slice(1).forEach(o => {
      const moved = rows.reduce((t, r) => t + (who(r) === o.value) - (first[r.dataset.name] === o.value), 0);
      o.textContent = `${o.value} (${fmt(TOTAL[o.value] + moved)})`;
    });
    [...$('#cm').options].forEach(o => { o.value = o.text; });
    $('#so').addEventListener('input', () => {
      const s = $('#so').selectedIndex ? [...rows].sort((x, y) => x.dataset.name.localeCompare(y.dataset.name)) : rows;
      ul.append(...s);
    });
    act('Clear filters', () => {
      $$('main input[type=text], main input:not([type])').forEach(i => { i.value = ''; });
      $$('main label select').forEach(s => { s.selectedIndex = 0; });
      ul.append(...rows);
      draw();
    });
    const run = filters({
      rows,
      tests: [search('q'), choice('c'), pick('g', r => r.dataset.type), pick('fl', a), pick('rk', b), pick('dp', a), pick('su', b), pick('lo', () => 'Manila'), pick('jt', () => 'HR Assistant'), pick('cm', who), missing, notDeleted, mine],
      count: n => {
        foot.textContent = `Showing ${n} sample users of ${admin() ? '1,240' : '1,000'}. The real page shows 50.`;
        /* someone hidden by a filter is never assigned by accident */
        rows.forEach(r => { if (r.classList.contains('demo-hidden')) box(r).checked = false; });
        count();
      }
    });
    const draw = () => {
      rows.forEach(r => { $('.u-cm strong', r).textContent = who(r); $('.u-cm', r).classList.toggle('none', who(r) === 'Unassigned'); });
      $$('.only-admin').forEach(e => show(e, admin()));
      $$('.only-cm').forEach(e => show(e, !admin()));
      show(upload, admin());
      sub.textContent = admin() ? '1,240 people from 3 companies' : '1,000 people assigned to you';
      me.textContent = admin() ? 'Admin staff' : 'Andrea Salonga, care manager';
      $$('.view-as button').forEach(x => x.setAttribute('aria-pressed', txt(x) === S.view));
      counts();
      showType($('#g').value);
      run();
    };
    $('#g').addEventListener('input', () => { showType($('#g').value); run(); });
    $('#pick-all').addEventListener('input', e => { seen().forEach(r => { box(r).checked = e.target.checked; }); count(); });
    ul.addEventListener('input', count);
    $('#bulk-cm').addEventListener('input', count);
    const assign = to => {
      const picked = rows.filter(r => box(r).checked), n = picked.length + (picked.length === 1 ? ' user' : ' users');
      picked.forEach(r => { S.cm[r.dataset.name] = to; box(r).checked = false; });
      log(to === 'Unassigned' ? `Unassigned ${n}` : `Assigned ${n} to ${to}`, 'Users', 'Admin staff');
      draw();
      toast(to === 'Unassigned' ? `${n} unassigned.` : `${n} assigned to ${to}.`);
    };
    act('Assign', () => { assign($('#bulk-cm').value); $('#bulk-cm').value = ''; count(); });
    act('Unassign', () => assign('Unassigned'));
    act(/^(Admin|Care manager)$/, (x, l) => { S.view = l; save(); draw(); });
    act('View details', x => {
      flash(`The demo has one full profile, Ramon Delgado. In the real system, ${x.closest('li').dataset.name} opens.`);
      go('Main');
    });
    draw();
  };
  pages.Staff = () => {
    const body = $('tbody'), model = $('tr', body).cloneNode(true);
    S.staff.forEach(s => {
      const r = model.cloneNode(true);
      replaceText({ 'Andrea Salonga': s.name, 'andrea@example.com': s.email, 'Care manager': s.role, 'Care Ops, Users, PEME bookings': 'Set by the role', 'Today, 7:52 AM': 'Not yet' }, r);
      body.append(r);
    });
    act('Edit', b => {
      const tr = b.closest('tr');
      [S.staffName, S.staffMail] = leaves(tr.children[0]).map(txt);
      S.staffRole = txt(tr.children[1]);
      go('StaffEdit');
    });
    $('main a[href="StaffEdit.html"]').addEventListener('click', () => { S.staffName = ''; save(); });
    const nameOf = r => txt(leaves(r.children[0])[0]), off = r => S.off.includes(nameOf(r));
    const state = r => $('#s').value === 'All' || ($('#s').value === 'Disabled') === off(r);
    const paint = r => {
      const t = r.children[4], b = $$('button', r).pop();
      r.dataset.on ||= t.innerHTML;
      if (off(r)) t.textContent = 'Disabled'; else t.innerHTML = r.dataset.on;
      setText(b, off(r) ? 'Enable' : 'Disable');
    };
    $$('tr', body).forEach(paint);
    act(/^(Disable|Enable)$/, async (b, l) => {
      const r = b.closest('tr'), n = nameOf(r);
      if (l === 'Disable' && !await ask({ title: `Disable ${n}?`, text: 'This person is logged out and cannot log in. The history stays.', ok: 'Disable' })) return;
      S.off = l === 'Disable' ? [...S.off, n] : S.off.filter(x => x !== n);
      log(`${l}d the account of ${n}`, 'Staff', 'Admin staff');
      paint(r);
      run();
      toast(`The account of ${n} is ${l === 'Disable' ? 'disabled' : 'active again'}.`);
    });
    const run = filters({ rows: $$('tr', body), tests: [search('q'), choice('r', 1), state] });
  };
  pages.StaffEdit = () => {
    const HELP = {
      'Partner clinic': ['Sees only the PEME bookings of its own clinic, and can download the PEME report.', 'Add clinics in Setup, Partner clinics.'],
      Admin: ['Opens every part of the admin, also Staff, Setup and the Audit log.', 'Assigns users to care managers.']
    };
    const help = $('#role-help'), helpCm = [...help.childNodes];
    const byRole = () => {
      const r = $('#sr').value;
      show($('#sc-box'), r === 'Partner clinic');
      if (r === 'Care manager') return help.replaceChildren(...helpCm);
      const h = document.createElement('h2');
      h.textContent = r;
      h.style.cssText = 'margin: 0; font-size: 20px;';
      help.replaceChildren(h, ...(HELP[r] || ['The table shows what this role can open.']).map(x => {
        const p = document.createElement('p');
        p.style.margin = 0;
        p.textContent = x;
        return p;
      }));
    };
    /* what each role can open at the start: [can see, can change, analytics] */
    const ALL = ['Care Ops', 'Home', 'PEME bookings', 'Users', 'Corporate', 'Questionnaire', 'Health Score', 'Setup lists'];
    const ROLE = {
      Admin: [ALL, ALL, 1],
      'Care manager': [['Care Ops', 'Home', 'PEME bookings', 'Users', 'Questionnaire', 'Health Score'], ['Care Ops', 'Home', 'Questionnaire', 'Health Score'], 0],
      'CC owner': [['Care Ops', 'Home', 'PEME bookings', 'Users', 'Setup lists'], ['Care Ops', 'Home', 'PEME bookings', 'Users', 'Setup lists'], 1],
      Doctor: [['Users'], [], 0],
      'Partner clinic': [['PEME bookings'], ['PEME bookings'], 2],
      'CC support': [['Users'], ['Users'], 0],
      'CRM support': [['Corporate', 'Users'], ['Corporate'], 0],
      Marketing: [['Users'], ['Users'], 0]
    };
    const see = m => $(`[aria-label="${m}: can see"]`), change = m => $(`[aria-label="${m}: can change"]`);
    const reports = $$('main select').find(s => [...s.options].some(o => o.text === 'All reports'));
    const isDefault = () => {
      const [v, e, a] = ROLE[$('#sr').value];
      return reports.selectedIndex === a && ALL.every(m => see(m).checked === v.includes(m) && change(m).checked === e.includes(m));
    };
    const tag = () => {
      const d = isDefault();
      $('#acc-tag').textContent = d ? 'Role default' : 'Custom access';
      $('#acc-tag').classList.toggle('custom', !d);
      show($('#acc-reset'), !d);
    };
    const fill = () => {
      const [v, e, a] = ROLE[$('#sr').value];
      ALL.forEach(m => { see(m).checked = v.includes(m); change(m).checked = e.includes(m); });
      reports.selectedIndex = a;
      lock();
    };
    /* Admin opens everything; a partner clinic can only get PEME bookings and the PEME report */
    const lock = () => {
      const r = $('#sr').value;
      ALL.forEach(m => { see(m).disabled = change(m).disabled = r === 'Admin' || (r === 'Partner clinic' && m !== 'PEME bookings'); });
      reports.disabled = r === 'Admin';
      tag();
    };
    ALL.forEach(m => {
      change(m).addEventListener('input', () => { if (change(m).checked) see(m).checked = true; tag(); });
      see(m).addEventListener('input', () => { if (!see(m).checked) change(m).checked = false; tag(); });
    });
    reports.addEventListener('input', tag);
    act('Reset to role default', fill);
    $('#sr').addEventListener('input', () => { byRole(); fill(); });
    setTimeout(() => { byRole(); if (S.forms[formKey()]) lock(); else fill(); });
    const name = $('#sn'), mail = $('#se'), role = $('#sr');
    if (S.staffName) {
      replaceText({ 'Add staff': S.staffName, 'Create account': 'Save changes' });
      name.value = S.staffName;
      mail.value = S.staffMail;
      if ([...role.options].some(o => o.value === S.staffRole)) role.value = S.staffRole;
    }
    act('Create account', async () => {
      if (!name.value.trim()) { name.focus(); return toast('Write the full name first.'); }
      if (!/.+@.+\..+/.test(mail.value)) { mail.focus(); return toast('Write a full email address.'); }
      if (role.value === 'Partner clinic' && !$('#sc').value && !await ask({ title: 'Save without a clinic?', text: 'This account will see no bookings.', ok: 'Save anyway' })) return;
      S.staff.push({ name: name.value.trim(), email: mail.value.trim(), role: role.value });
      log(`Added ${name.value.trim()} as ${role.value}`, 'Staff', 'Admin staff');
      flash(`${name.value.trim()} was added (demo only).`);
      go('Staff');
    });
  };
  pages.PatientHistory = () => {
    const ul = $$('main ul').find(u => /Health questionnaire submitted/.test(txt(u))), model = [...ul.children].find(li => /^Call/.test(txt(li))).cloneNode(true);
    const add = c => { const li = model.cloneNode(true), l = leaves(li); l[0].textContent = 'Call, reached. ' + c; l[1].textContent = 'Andrea Salonga, Today'; ul.prepend(li); };
    S.contacts.forEach(add);
    const T = { Everything: /./, Calls: /^Call/, Messages: /^(SMS|Reminder)/, Results: /^PEME results/, Changes: /^(Health plan|Health questionnaire|Referred)/ };
    act(/^(Everything|Calls|Messages|Results|Changes)$/, (b, l) => { press(b); [...ul.children].forEach(li => { show(li, T[l].test(txt(li))); }); });
    act('Record a contact', async () => {
      const c = await ask({ title: 'Record a contact', field: 'What did the patient say?', ok: 'Save' });
      if (!c) return;
      S.contacts.push(c);
      add(c);
      log('Recorded a call with Ramon Delgado, reached', 'Users');
      toast('The contact is saved.');
    });
  };
  pages.PatientPeme = () => act('Open booking', () => { flash('Sample result page. The demo shows the results of Noel Catindig here.'); go('PemeResults'); });
  pages.Main = () => {
    const s = $('#cm'), b = $('#cm-save'), admin = S.view === 'Admin', now = () => cmOf(ME, 'Andrea Salonga');
    const draw = () => { $('#cm-now strong').textContent = now(); s.value = now(); b.disabled = true; };
    show($('.cm-edit'), admin);
    show($('#cm-now'), !admin);
    $('main a[href="MyProfile.html"]').textContent = admin ? 'Admin staff' : 'Andrea Salonga, care manager';
    s.addEventListener('input', () => { b.disabled = s.value === now(); });
    act('Save care manager', () => {
      S.cm[ME] = s.value;
      log(`Changed the care manager of ${ME} to ${s.value}`, 'Users', 'Admin staff');
      draw();
      toast(s.value === 'Unassigned' ? 'This user has no care manager now.' : `${s.value} now follows this user.`);
    });
    act('Edit profile', () => go('PatientEdit'));
    setTimeout(draw);
  };
  pages.PatientEdit = () => {
    const cm = $('#cm'), before = cmOf(ME, 'Andrea Salonga');
    cm.disabled = S.view !== 'Admin';
    $('#ut').addEventListener('input', () => showType($('#ut').value));
    /* after the saved form is filled in again */
    setTimeout(() => { cm.value = before; showType($('#ut').value); });
    act('Save changes', () => {
      if (cm.value !== before) {
        S.cm[ME] = cm.value;
        log(`Changed the care manager of ${ME} to ${cm.value}`, 'Users', 'Admin staff');
      }
      rememberForm();
      log(`Changed the details of ${ME}`, 'Users', S.view === 'Admin' ? 'Admin staff' : 'Andrea Salonga');
      flash('The details are saved (demo only).');
      go('Main');
    });
  };
  pages.HealthPlan = pages.HealthPlanEdit = pages.HealthPlanSend = () => {
    act('Finish review', b => {
      enable(button('Send after review'));
      b.disabled = true;
      b.textContent = 'Review finished';
      log('Finished the health plan review of Ramon Delgado', 'Health plan', 'Dr. Nina Robles');
      toast('Reviewed. You can send it now.');
    });
    act('Send after review', () => go('HealthPlanSend'));
    act('Send', () => { log('Sent the health plan of Ramon Delgado', 'Health plan'); flash('The health plan is sent. Ramon sees it in the app (demo only).'); go('Main'); });
    act('Send for doctor review', () => { log('Sent the health plan of Ramon Delgado for review', 'Health plan'); flash('Sent for review (demo only). Next, the doctor finishes the review.'); go('HealthPlan'); });
    act(/^Email draft/, () => toast('Draft sent by email (demo only).'));
    act(/^(Add a goal|Edit)$/, () => go('GoalReminders'));
  };
  pages.GoalReminders = () => {
    const h = $$('main h2').find(x => /^Edit the reminder/.test(txt(x)));
    let row = $('tbody tr');
    act('Edit', b => {
      row = b.closest('tr');
      h.textContent = 'Edit the reminder: ' + txt(leaves(row.children[0])[0]).toLowerCase();
      $('#gm').value = txt(row.children[1]);
      $('#gf').value = txt(row.children[2]);
      $('#gm').focus();
    });
    act('Save reminder', () => { row.children[1].textContent = $('#gm').value; row.children[2].textContent = $('#gf').value; toast('The reminder is saved.'); });
    act('Cancel', () => go('HealthPlan'));
  };

  /* ---------- Upload and Setup ---------- */
  pages.UploadStart = () => {
    const seafarer = () => $('#ug').value === 'Seafarer';
    const note = () => {
      $('#ug-note').textContent = seafarer()
        ? 'Seafarer file: Fleet and Rank are required. Department, Sub-unit, Job title and Work location stay empty.'
        : 'Corporate file: Department, Job title and Work location, with an optional Sub-unit. Fleet and Rank stay empty.';
    };
    $('#ug').addEventListener('input', note);
    setTimeout(note);
    act(/^Choose the masterlist/, b => { leaves(b)[0].textContent = 'northwind-january.xlsx, 48 rows'; toast('Sample file added. No real file is needed.'); });
    act('Download the empty template', () => download(seafarer() ? 'hoops-seafarer-template' : 'hoops-corporate-template', '"Employee ID","First name","Last name","Date of birth","Sex","Mobile","Work email",' + (seafarer() ? '"Fleet","Rank"' : '"Department","Sub-unit","Job title","Work location"')));
  };
  pages.Setup = () => {
    const names = li => leaves(li)[0], title = b => txt($('h2', b.closest('section'))).toLowerCase();
    const tools = li => {
      const d = document.createElement('div');
      d.className = 'li-acts';
      d.append(...['Rename', 'Disable'].map(l => { const b = document.createElement('button'); b.type = 'button'; b.className = 'linkish'; b.textContent = l; return b; }));
      li.append(d);
    };
    $$('.set-group li').forEach(tools);
    const has = (b, n) => $$('li', b.closest('section')).some(li => txt(names(li)).toLowerCase() === n.toLowerCase());
    act('Add', async b => {
      const n = await ask({ title: 'Add to ' + title(b), field: 'Name', ok: 'Add' });
      if (!n) return;
      if (has(b, n)) return toast('This name is already in the list.');
      const li = $('li', b.closest('section')).cloneNode(true), l = leaves(li);
      l[0].textContent = n;
      l[1].textContent = '0 people';
      $('.li-acts', li).remove();
      li.classList.remove('li-off');
      tools(li);
      $('ul', b.closest('section')).append(li);
      log(`Added ${n} to ${title(b)}`, 'Setup', 'Admin staff');
      toast(n + ' was added.');
    });
    act('Rename', async b => {
      const e = names(b.closest('li')), old = txt(e), n = await ask({ title: `Rename ${old}`, text: 'The users who have the old name get the new name too.', field: 'New name', ok: 'Rename' });
      if (!n) return;
      if (has(b, n)) return toast('This name is already in the list.');
      e.textContent = n;
      log(`Renamed ${old} to ${n}`, 'Setup', 'Admin staff');
      toast(`${old} is now ${n}.`);
    });
    act(/^(Disable|Enable)$/, async (b, l) => {
      const li = b.closest('li'), n = txt(names(li));
      if (l === 'Disable' && !await ask({ title: `Disable ${n}?`, text: 'It can no longer be chosen. The users who have it keep it.', ok: 'Disable' })) return;
      li.classList.toggle('li-off', l === 'Disable');
      b.textContent = l === 'Disable' ? 'Enable' : 'Disable';
      log(`${l}d ${n} in ${title(b)}`, 'Setup', 'Admin staff');
      toast(`${n} is ${l === 'Disable' ? 'disabled' : 'active again'}.`);
    });
  };
  pages.SetupKeys = () => {
    act('Generate new key', async () => {
      await ask({ title: 'New partner key', text: ['SAMPLE-KEY-NOT-REAL-3B8D', 'It is shown one time only.'], ok: 'I saved it', cancel: null });
      const r = $('tbody tr').cloneNode(true);
      replaceText({ '7F2A': '3B8D', '11 Jan 2027': '18 Jan 2027', 'Today, 8:02 AM': 'Not yet' }, r);
      $('tbody').prepend(r);
      log('Generated a new partner key', 'Setup', 'Admin staff');
    });
    act('Revoke', async b => {
      if (!await ask({ title: 'Revoke this key?', text: 'It stops working at once. This cannot be undone.', ok: 'Revoke' })) return;
      const r = b.closest('tr');
      replaceText({ Active: 'Revoked' }, r);
      r.style.opacity = .6;
      b.remove();
      log('Revoked a partner key', 'Setup', 'Admin staff');
      toast('The key is revoked.');
    });
  };
  pages.QuestionEdit = () => {
    const ol = $('main ol');
    act('Add a choice', () => { const li = ol.lastElementChild.cloneNode(true), i = $('input', li); i.value = ''; i.setAttribute('aria-label', 'New choice'); ol.append(li); i.focus(); });
    act('Move up', b => { const li = b.closest('li'); li.previousElementSibling?.before(li); });
    act(/^(Disable|Enable)$/, (b, l) => { const i = $('input', b.closest('li')); i.disabled = l === 'Disable'; i.style.opacity = i.disabled ? .5 : 1; setText(b, i.disabled ? 'Enable' : 'Disable'); });
  };
  /* Partner clinics: the names NovoCX uses, and what is not linked yet */
  pages.SetupClinics = () => {
    const list = clinicList().map(c => ({ ...c, names: [...c.names] }));
    const left = [['HARBORVIEW MEDICAL AND WELLNES', 14], ['Southport Med. Center', 3]];
    const linked = n => list.some(c => c.names.includes(n.toLowerCase()));
    const el = (tag, text, cls) => {
      const e = document.createElement(tag);
      if (text !== undefined) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    };
    const btn = (text, i) => { const b = el('button', text, 'lab-plain'); b.type = 'button'; b.dataset.i = i; return b; };
    const row = (...cells) => {
      const r = el('tr');
      cells.forEach((c, i) => { const d = el(i ? 'td' : 'th'); if (!i) d.scope = 'row'; d.append(c); r.append(d); });
      return r;
    };
    function draw() {
      $('#clinics').replaceChildren(...list.map((c, i) => {
        const names = el('div', undefined, 'lab-names'), acts = el('div', undefined, 'lab-acts');
        names.append(...c.names.map(n => el('span', n)));
        acts.append(btn('Add a name', i), btn(c.on ? 'Disable' : 'Enable', i));
        return row(c.name, names, fmt(c.bookings), String(c.accounts), labSet(c.name).limits ? 'Approved' : 'Not set', c.on ? 'Active' : 'Disabled', acts);
      }));
      const open = left.filter(([n]) => !linked(n));
      $('#unlinked').replaceChildren(...open.map(([n, k]) => {
        const box = el('div', undefined, 'lab-acts'), s = el('select'), b = btn('Link', n);
        s.setAttribute('aria-label', 'Clinic for ' + n);
        s.append(new Option('Choose a clinic', ''), ...list.map((c, i) => new Option(c.name, i)));
        b.disabled = true;
        s.addEventListener('input', () => { b.disabled = !s.value; });
        box.append(s, b);
        return row(n, String(k), box);
      }));
      if (!open.length) $('#unlinked').append(row('Every clinic name is linked.', '', ''));
    }
    const keep = (what, message) => { S.clinics = list; log(what, 'Setup', 'Admin staff'); draw(); toast(message); };
    act('Add clinic', async () => {
      const n = await ask({ title: 'Add a partner clinic', field: 'Clinic name', ok: 'Add clinic' });
      if (!n) return;
      if (linked(n) || list.some(c => c.name.toLowerCase() === n.toLowerCase())) return toast('This clinic is already in the list.');
      list.push({ name: n, names: [n.toLowerCase()], bookings: 0, accounts: 0, on: true });
      keep(`Added the partner clinic ${n}`, `${n} was added. Next, set its lab criteria.`);
    });
    act('Add a name', async b => {
      const c = list[b.dataset.i];
      const n = (await ask({ title: `Add a name to ${c.name}`, text: 'Capital letters do not matter.', field: 'Name that NovoCX uses', ok: 'Add' }))?.toLowerCase();
      if (!n) return;
      if (linked(n)) return toast('This name is already linked to a clinic.');
      c.names.push(n);
      c.bookings += left.find(x => x[0].toLowerCase() === n)?.[1] || 0;
      keep(`Added a clinic name to ${c.name}`, 'The name is linked.');
    });
    act('Link', b => {
      const [name, k] = left.find(x => x[0] === b.dataset.i), c = list[b.previousElementSibling.value];
      c.names.push(name.toLowerCase());
      c.bookings += k;
      keep(`Added a clinic name to ${c.name}`, `${k} bookings now belong to ${c.name}.`);
    });
    act(/^(Disable|Enable)$/, async (b, l) => {
      const c = list[b.dataset.i];
      if (l === 'Disable' && !await ask({ title: `Disable ${c.name}?`, text: 'Its accounts will see no PEME bookings until you enable it again.', ok: 'Disable' })) return;
      c.on = l === 'Enable';
      keep(`${l}d the partner clinic ${c.name}`, `${c.name} is ${c.on ? 'active' : 'disabled'}.`);
    });
    draw();
  };
  /* Lab criteria: one set of limits for each clinic */
  pages.SetupLabCriteria = () => {
    const UNIT = { HbA1c: '%' }, NAMES = ['Orange', 'Red', 'CR'];
    let clinic = 'Harborview Clinic';
    const fields = () => $$('#lab-rows tr').map(r => ({ test: r.dataset.test, inputs: $$('input', r) }));
    const saved = () => S.lab[clinic]?.draft || labSet(clinic).limits;
    /* Levels must go up. CR may start together with Red, but not before it. */
    function check() {
      let first = '';
      for (const { test, inputs } of fields()) {
        const [o, r, c, low] = inputs.map(i => (i.value.trim() === '' ? NaN : +i.value));
        const lowText = inputs[3].value.trim();
        const bad = [!(o > 0), !(r > o), !(c >= r), lowText !== '' && !(low > 0 && low < o)];
        inputs.forEach((i, n) => i.setAttribute('aria-invalid', bad[n]));
        const n = bad.indexOf(true);
        if (n >= 0) first ||= n === 3 ? `${test}: the lower CR limit must be below Orange.` : n ? `${test}: ${NAMES[n]} must ${n === 2 ? 'not start before Red' : 'start above Orange'}.` : `${test}: write where Orange starts.`;
      }
      $('#lab-err').textContent = first;
      return !first;
    }
    const read = () => Object.fromEntries(fields().map(({ test, inputs }) => [test, inputs.filter(i => i.value.trim() !== '').map(i => +i.value)]));
    function draw() {
      $('.lab-clinics').replaceChildren(...clinicList().map(({ name: n }) => {
        const b = document.createElement('button'), s = document.createElement('small');
        b.type = 'button';
        b.setAttribute('aria-pressed', n === clinic);
        s.textContent = S.lab[n]?.draft ? 'Draft, not used yet' : labSet(n).limits ? 'Approved, in use' : 'Not set';
        b.append(n, s);
        b.dataset.clinic = n;
        return b;
      }));
      const limits = saved();
      $('#lab-name').textContent = clinic;
      $('#lab-info').textContent = S.lab[clinic]?.draft ? 'Draft. The system does not use these limits until a doctor approves them.' : limits ? labSet(clinic).state : '';
      show($('#lab-none'), !limits);
      show($('#lab-body'), !!limits);
      show($('.lab-btns'), !!limits);
      $('#lab-err').textContent = '';
      $('#lab-rows').replaceChildren(...Object.entries(limits || {}).map(([test, v]) => {
        const r = document.createElement('tr');
        r.dataset.test = test;
        const cell = n => `<td><input type="text" inputmode="decimal" value="${v[n] ?? ''}" aria-label="${test}, ${n === 3 ? 'CR below' : NAMES[n] + ' starts at'}"></td>`;
        r.innerHTML = `<th scope="row">${test}</th><td>${UNIT[test] || 'mg/dL'}</td><td class="lab-green"></td>${[0, 1, 2, 3].map(cell).join('')}`;
        const green = () => { const i = $$('input', r); r.children[2].textContent = i[3].value.trim() ? `${i[3].value.trim()} to below ${i[0].value.trim()}` : `Below ${i[0].value.trim()}`; };
        green();
        r.addEventListener('input', () => { green(); check(); });
        return r;
      }));
    }
    act(/(Approved, in use|Not set|Draft, not used yet)$/, b => { clinic = b.dataset.clinic; draw(); });
    act(/^Copy from /, () => {
      S.lab[clinic] = { ...S.lab[clinic], draft: { ...labSet('Harborview Clinic').limits } };
      save();
      draw();
      toast('Copied as a draft. Change only what is different for this clinic.');
    });
    act('Save draft', () => {
      if (!check()) return;
      S.lab[clinic] = { ...S.lab[clinic], draft: read() };
      log(`Saved a draft of the lab criteria of ${clinic}`, 'Setup', 'Admin staff');
      draw();
      toast('The draft is saved.');
    });
    act('Approve and use', async () => {
      if (!check()) return;
      const doctor = await ask({ title: `Use these limits for ${clinic}?`, text: 'All results of this clinic will use them, also the old ones. The saved values do not change.', field: 'Doctor who approved the limits', ok: 'Approve and use' });
      if (!doctor) return;
      S.lab[clinic] = { live: { state: `Approved by ${doctor}, used since 18 January 2027`, limits: read() } };
      log(`Approved new lab criteria for ${clinic}, by ${doctor}`, 'Setup', 'Admin staff');
      draw();
      toast(`${clinic} now uses these limits.`);
    });
    draw();
  };
  pages.SetupQuestionnaire = () => {
    act('Add a question', () => go('QuestionEdit'));
    act('Next', () => toast('This is only the preview of one question.'));
    act('Discard changes', async () => { if (await ask({ title: 'Discard all changes?', text: 'The draft goes back to the published questionnaire.', ok: 'Discard' })) toast('The draft is the same as the published one now.'); });
    act('Add a declaration', async () => {
      const n = await ask({ title: 'Add a declaration', field: 'Text the user must tick', ok: 'Add' });
      if (!n) return;
      const li = document.createElement('li');
      li.textContent = n;
      $('.decl').append(li);
      toast('Added to the draft. Publish when it is ready.');
    });
  };
  pages.SetupHealthScore = () => {
    const group = $('[aria-label="Sample person"]'), score = $('span', group.nextElementSibling), risk = leaves(group.nextElementSibling.nextElementSibling)[0], box = risk.parentElement;
    const color = [box.style.background, box.style.color];
    act(/^(Some|Few|Many) risks$/, (b, l) => {
      press(b);
      const [n, r, bg, fg] = { Some: ['70', 'Moderate', ...color], Few: ['92', 'Good', '#e3f3ea', '#17603d'], Many: ['25', 'Low', '#fce9e7', '#a61b12'] }[l.split(' ')[0]];
      score.textContent = n;
      risk.textContent = r;
      box.style.background = bg;
      box.style.color = fg;
    });
  };
  pages.PatientQuestionnaire = () => {
    act('Send the form again', () => toast('The form is sent again (demo only).'));
    $('#qf').addEventListener('input', () => {
      if ($('#qf').selectedIndex === 0) return;
      toast('Ramon Delgado has no answers in the old questionnaire.');
      $('#qf').selectedIndex = 0;
    });
  };
  pages.MyProfile = () => {
    act('Log out', () => { location.href = '../index.html'; });
    act('Change the picture', () => toast('A file window opens here in the real system.'));
  };

  pages.index = () => {
    $('#reset').addEventListener('click', () => {
      try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
      S = fresh();
      toast('The demo is clean again.');
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      S.who = S.co = S.doctor = S.staffName = null;
      if (a.dataset.story === 'peme') S.peme['Liza Marasigan'] = { status: 'Scheduled', step: 1, page: 'PemeDetails', text: 'Step 1 of 5: one file failed to upload' };
      save();
    });
  };

  /* ---------- Tracker items of 22 Dec 2026: PEME-31, PEME-47, PEME-48, CARE-10, CARE-11, HOME-05.
     These run after the page's own code. actFirst wins over the page's own buttons. ---------- */
  const actFirst = (test, fn) => acts.unshift([test, fn]);
  const extras = {};
  const LB = { done: 12, total: 48, crDone: 2, crTotal: 6 };
  const lbCount = () => {
    const mine = Object.values(S.lookback || {});
    return { done: LB.done + mine.length, cr: LB.crDone + mine.filter(x => x.cr).length };
  };
  const today = () => '18 Jan 2027';

  /* CARE-11: Look-back review */
  extras.CareOpsLookback = () => {
    S.lookback = S.lookback || {};
    const rows = $$('tbody tr'), name = r => txt(leaves(r.children[0])[0]), cr = r => r.dataset.cr === 'true', done = r => !!S.lookback[name(r)];
    const T = { All: () => true, 'Clinical review': r => cr(r) && !done(r), 'Red only': r => !cr(r) && !done(r), Reviewed: done };
    let tab = 'All';
    const run = filters({ rows, tests: [r => T[tab](r)], empty: 'Nobody here in the sample list.' });
    function draw() {
      const c = lbCount();
      $('#lb-done').textContent = `${c.done} of ${LB.total} reviewed`;
      $('#lb-split').textContent = `Clinical review: ${c.cr} of ${LB.crTotal}. Red only: ${c.done - c.cr} of ${LB.total - LB.crTotal}.`;
      $('#lb-bar').style.width = c.done / LB.total * 100 + '%';
      const days = Math.ceil((LB.total - c.done) / 20);
      $('#lb-pace').textContent = (c.done === LB.total ? 'Everyone is reviewed. ' : `At about 20 reviews a day, the rest takes about ${days} working day${days > 1 ? 's' : ''}. `) + 'Clinical review (CR) results are reviewed by Ms. Mikaela first.';
      rows.forEach(r => {
        const x = S.lookback[name(r)];
        r.querySelector('.lb-out').textContent = x ? `${x.how}. ${x.note}` : 'Not reviewed';
        const b = $('button', r);
        b.textContent = x ? 'Reviewed' : 'Review';
        b.disabled = !!x;
      });
      countTabs('Filter look-back', rows, (r, k) => T[k](r));
      run();
    }
    act(/^(All|Clinical review|Red only|Reviewed) \(\d+\)$/, b => { press(b); tab = tabKey(b); run(); });
    act('Review', async b => {
      const r = b.closest('tr'), n = name(r);
      const v = await ask({
        title: 'Look-back review: ' + n,
        text: [txt(r.children[1]).replace(/ (Red|Orange|Green)( CR)?$/, '') + ', ' + txt(r.children[2]) + '.', cr(r) ? 'Clinical review: Ms. Mikaela reviews this one.' : 'Contact the person, then record what happened.'],
        pick: ['What happened', ['Contacted, re-test needed', 'Contacted, already treated', 'Contacted, no action needed', 'Not reachable', 'Left the company']],
        field: 'Note', ok: 'Save review'
      });
      if (!v) return;
      S.lookback[n] = { how: v[0], note: v[1], cr: cr(r) };
      log(`Look-back review of ${n}: ${v[0].toLowerCase()}`, 'Care Ops', cr(r) ? 'Clinical reviewer' : 'Andrea Salonga');
      save();
      draw();
      toast(v[0] === 'Contacted, re-test needed' ? `Saved. A follow-up for ${n} is added in This week.` : 'Saved. The review is in the history of the user.');
    });
    draw();
  };
  extras.Company = () => {
    const sd = $('#sd'), lb = $('#lb');
    act(/^Save/, () => {
      if (dateOf(lb.value) && dateOf(sd.value) && dateOf(lb.value) >= dateOf(sd.value)) { lb.focus(); return toast('The look-back date must be before the start date.'); }
      rememberForm();
      log('Changed the care program dates', 'Corporate', 'Admin staff');
      toast('Saved. The start date stays the same, so Home alerts and KPIs do not change.');
    });
  };

  /* HOME-05 and the look-back progress on Home */
  extras.Home = () => {
    $('#lb-home').textContent = `${lbCount().done} of ${LB.total}`;
    const per = $('#p'), helped = () => {
      const i = per.selectedIndex;
      $('#helped-n').textContent = [17, 21, 38][i];
      $('#helped-sub').textContent = ['this month, 9 days on average', 'last month, 11 days on average', 'this year, 10 days on average'][i];
    };
    per.addEventListener('input', helped);
    helped();
  };

  /* PEME-47: name check before the values are read */
  extras.PemeAnalyse = () => {
    const r = $('.name-check tr[data-mismatch]'), msg = $('#nc-msg');
    let open = !!r;
    const close = (html, text) => {
      open = false;
      $('.nc-state', r).innerHTML = html;
      r.lastElementChild.textContent = '';
      msg.className = 'lab-muted';
      msg.textContent = text;
    };
    actFirst('Next: check the values', () => (open ? (toast('Check the file of another name first.'), r.scrollIntoView({ block: 'center' })) : go('PemeReview')));
    actFirst('Remove this file', () => {
      close('<span class="lv lv-none"><span>Removed</span></span>', 'The file of another person was removed. Ask the clinic for the right X-ray.');
      log('Removed a PEME file with another name (Chest X-ray.png)', 'PEME bookings');
    });
    actFirst('Same person, continue', async () => {
      const v = await ask({ title: 'Same person?', text: 'The name and birthday on the file are different from the booking. Say why it is still the same person. This is kept in the history.', field: 'Reason', ok: 'Continue' });
      if (!v) return;
      close('<span class="lv lv-orange"><span>Checked by staff</span></span>', 'Checked. The reason is kept in the history of the booking.');
      log(`Kept a PEME file with another name: ${v}`, 'PEME bookings');
    });
  };

  /* PEME-31 and PEME-48: decimals and the tests in words */
  extras.PemeReview = () => {
    for (const id of ['vh', 'vw']) {
      const f = $('#' + id);
      f?.addEventListener('input', () => f.setAttribute('aria-invalid', !/^\d+(\.\d+)?$/.test(f.value.trim())));
    }
    $$('.other-tests select').forEach(s => s.addEventListener('input', () => s.classList.toggle('ot-flag', s.selectedIndex > 0)));
    $$('.other-tests select').forEach(s => s.classList.toggle('ot-flag', s.selectedIndex > 0));
  };

  /* CARE-10: close a flag with a reason, follow-up results never overwrite the booking */
  const REASONS = ['Follow-up result is normal', 'Treated by own doctor', 'Doctor reviewed, no action needed', 'Patient declined', 'Other'];
  extras.PatientPeme = () => {
    const hist = $('.fl-history'), add = t => { const li = document.createElement('li'); li.textContent = `${today()}: ${t}`; hist.prepend(li); };
    actFirst('Close flag', async b => {
      const r = b.closest('tr'), test = txt(r.children[0]), isCr = r.dataset.cr === 'true';
      const v = await ask({ title: (isCr ? 'Close the clinical review: ' : 'Close the flag: ') + test, text: isCr ? 'Only the clinical reviewer (Ms. Mikaela) closes a CR flag. It is internal and not shown in the app.' : 'A note is enough as proof. Add a follow-up result if there is one.', pick: ['Reason', REASONS], field: 'Note', ok: 'Close flag' });
      if (!v) return;
      r.querySelector('.fl-state').textContent = `Closed today: ${v[0].toLowerCase()}`;
      b.disabled = true;
      b.textContent = 'Closed';
      add(`${test} flag closed by ${isCr ? 'Ms. Mikaela (clinical reviewer)' : 'Andrea Salonga'}. ${v[0]}. ${v[1]}`);
      log(`Closed the ${test} flag of Ramon Delgado: ${v[0].toLowerCase()}`, 'User details', isCr ? 'Clinical reviewer' : 'Andrea Salonga');
      toast('The flag is closed. It is kept in the flag history.');
    });
    actFirst('Add a follow-up result', async () => {
      const v = await ask({ title: 'Add a follow-up result', text: 'For a re-test after the PEME. It is saved as a new result with its own date. The original PEME booking is not changed.', pick: ['Test', ['Fasting glucose', 'Creatinine', 'Total cholesterol']], field: 'Result and date, for example 95 mg/dL on 2 Feb 2027', ok: 'Add result' });
      if (!v) return;
      add(`Follow-up result added for ${v[0]}: ${v[1]}. The flag can now be closed with "Follow-up result is normal".`);
      log(`Added a follow-up result for ${v[0]} of Ramon Delgado`, 'User details');
      toast('Follow-up result added. The PEME booking is not changed.');
    });
  };

  /* CARE-10: Goal completed in the health plan */
  extras.HealthPlan = () => {
    const goals = $$('table').find(t => /Goals/.test(t.getAttribute('aria-label') || '') || $$('th', t).some(h => txt(h) === 'Time frame'));
    if (!goals) return;
    $$('tbody tr', goals).forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lab-plain goal-done';
      b.textContent = 'Goal completed';
      const div = document.createElement('div');
      div.append(b);
      r.lastElementChild.append(div);
    });
    actFirst('Goal completed', async b => {
      const r = b.closest('tr'), goal = txt(r.querySelector('th[scope=row]') || r.children[1]);
      const v = await ask({ title: 'Goal completed: ' + goal, pick: ['Why', ['Target reached', 'Doctor stopped the goal', 'Patient stopped', 'Replaced by a new goal']], field: 'Note', ok: 'Save' });
      if (!v) return;
      b.disabled = true;
      b.textContent = 'Completed today';
      log(`Marked the goal "${goal}" of Ramon Delgado as completed: ${v[0].toLowerCase()}`, 'Health plan');
      toast('The goal is completed. Reminders for it stop. It stays in the history.');
    });
  };

  try {
    if (/^(Main|HealthPlan|Patient(Edit|History|Peme|Questionnaire))$/.test(page) && S.view === 'Admin') $('main a[href="MyProfile.html"]').textContent = 'Admin staff';
    pages[page]?.();
    extras[page]?.();
    if (page !== 'index') { restoreForm(); badge(); }
  } catch (err) {
    console.error('demo.js', page, err);
    document.documentElement.dataset.demoError = err.message;
  }
  /* Common buttons, used when the page has no action of its own */
  act(/^Download/, () => csv($('table.t'), 'hoops-' + page.toLowerCase()));
  act(/^(Save|Publish)/, (b, l) => {
    rememberForm();
    const [title] = document.title.split(' · ');
    log(`${l}: ${title}`, title.split(':')[0], txt($('main a[href="MyProfile.html"]')).split(',')[0] || 'Staff');
    toast(l === 'Publish' ? 'Published (demo only).' : 'Saved in this browser (demo only).');
  });
  act(/^(Previous|Next)$/, () => toast('The demo has one page of sample people.'));
  showFlash();
})();
