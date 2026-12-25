{
  const $ = (s) => document.querySelector(s),
    esc = (s) =>
      String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
      );
  const pad = (n) => String(n).padStart(2, '0'),
    ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    D = (s) => {
      const [a, b, c] = s.split('-').map(Number);
      return new Date(a, b - 1, c);
    },
    add = (s, n) => {
      const d = D(s);
      d.setDate(d.getDate() + n);
      return ymd(d);
    },
    fmt = (s, o) => D(s).toLocaleDateString(undefined, o),
    uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const I = {
    water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
    move: 'M4 12h3l3-7 4 14 3-7h3',
    book: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14',
    moon: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',
    leaf: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8',
    face: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 14.500c2 2.500 5 2.500 7 0M9 9.500v.01M15 9.500v.01',
    pill: 'M7 17a4.200 4.200 0 0 1 0-6l4-4a4.200 4.200 0 0 1 6 6l-4 4a4.200 4.200 0 0 1-6 0zM9 9l6 6',
    pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
    heart: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z',
    home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
    cap: 'M2 9l10-5 10 5-10 5zM6 11.500V16c3 3 9 3 12 0v-4.500M22 9v6',
    cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    star: 'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z',
    coin: 'M4 7h16v12H4zM4 7l11-4v4M16 13h.01',
    plus: 'M12 5v14M5 12h14',
    tick: 'M5 12.500l4.500 4.500L19 7.500',
    left: 'M14 6l-6 6 6 6',
    right: 'M10 6l6 6-6 6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
    play: 'M8 5l11 7-11 7z',
    minus: 'M5 12h14',
  };
  const ic = (n) =>
      `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.leaf}"/></svg>`,
    ib = (a, n, l, x = '') => `<button class="ib" data-a="${a}" ${x} aria-label="${l}">${ic(n)}</button>`;
  const C = ['#ff9db0', '#ffb56b', '#ffd76a', '#a8d98a', '#7fd6c8', '#8fc4f5', '#b8a5f2', '#f0a3d8'],
    MO = [
      ['Rough', '#8fa3d9'],
      ['Low', '#93c0dd'],
      ['Okay', '#f2d27a'],
      ['Good', '#a8d98a'],
      ['Great', '#ffa98f'],
    ],
    CATS = ['Food', 'Home', 'Transport', 'Shopping', 'Fun', 'Health', 'Bills', 'Other'],
    WD = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const face = (i) =>
    `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${MO[i][1]}"/><g stroke="#33251f" stroke-width="2.600" stroke-linecap="round" fill="none"><path d="M14 16v1M26 16v1"/><path d="M12 ${[28, 27, 26, 25, 24][i]}Q20 ${[20, 23.5, 26, 30, 35][i]} 28 ${[28, 27, 26, 25, 24][i]}${i == 4 ? 'z' : ''}" ${i == 4 ? 'fill="#33251f"' : ''}/></g></svg>`;
  const SC = { meadow: 'Meadow', pond: 'Koi pond', village: 'Winter village', sky: 'Night sky' },
    VERB = { meadow: 'in bloom', pond: 'lotuses open', village: 'windows lit', sky: 'stars lit' };

  /* ---- store: every item is one private document ---- */
  let docs = {},
    ready = false,
    mode = '',
    pend = new Map(),
    tm = 0;
  const stable = (v) =>
    Array.isArray(v)
      ? '[' + v.map(stable) + ']'
      : v && typeof v == 'object'
        ? '{' +
          Object.keys(v)
            .sort()
            .map((k) => JSON.stringify(k) + ':' + stable(v[k])) +
          '}'
        : JSON.stringify(v);
  const all = (k) =>
      Object.entries(docs)
        .filter((e) => e[1].k == k)
        .map(([id, v]) => ({ id, ...v })),
    get = (id, z = {}) => docs[id] || z,
    set = () => get('settings');
  const web = window.PlannerWeb;
  let baseOf = new Map(),
    wst = null,
    wu = null,
    instEv = null;
  function put(id, v) {
    if (web && !baseOf.has(id)) baseOf.set(id, docs[id]);
    if (v) docs[id] = JSON.parse(JSON.stringify(v));
    else delete docs[id];
    if (mode == 'local') {
      try {
        localStorage.setItem('planner', JSON.stringify(docs));
      } catch {}
      return;
    }
    pend.set(id, docs[id] || null);
    clearTimeout(tm);
    tm = setTimeout(flush, 500);
  }
  const pack = () =>
      JSON.stringify({ app: 'living-planner', v: 1, saved: new Date().toISOString(), docs }, null, 1),
    unpack = (t) => {
      const o = JSON.parse(t);
      if (o?.app != 'living-planner' || !o.docs || typeof o.docs != 'object' || Array.isArray(o.docs))
        throw Error('not a planner file');
      return o.docs;
    };
  const card = (h, p, b) => {
    $('#main').innerHTML =
      `<div class="card" style="max-width:620px"><h2>${h}</h2><p class="mut" style="margin:8px 0 16px">${p}</p><div class="row wrap">${b}</div></div>`;
  };
  const where = () =>
    web
      ? navigator.onLine
        ? 'Synced to your own Firebase as ' + esc(wu?.email || '') + '.'
        : 'You’re offline. Changes will sync when you’re back online.'
      : 'Saved in this browser only.';
  function flush() {
    if (!web || !wst) return;
    clearTimeout(tm);
    for (const [id, v] of pend) wst.save('items', id, v, baseOf.get(id));
    pend.clear();
    baseOf.clear();
  }
  addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    else roll();
  });
  function local() {
    mode = 'local';
    try {
      docs = JSON.parse(localStorage.getItem('planner')) || {};
    } catch {
      docs = {};
    }
    ready = true;
    render();
  }
  const denied = (e) => {
    if (/permission-denied/.test(e?.code || '')) {
      ready = false;
      $('#nav').hidden = true;
      card(
        'This account can’t open the planner',
        `You are signed in as ${esc(wu?.email || '')}. Try another Google account, or ask the person who shared the planner to add this one.`,
        '<button class="b p" data-a="out">Use another account</button>',
      );
    } else toast('Could not sync. Your changes are kept here for now.');
  };
  function webBoot() {
    web.onUser((u) => {
      if (!u) {
        wu = null;
        $('#sub').textContent = 'Sign in to begin';
        return card(
          'Welcome to your planner',
          'Sign in with Google and your planner will be the same on every device you use.',
          '<button class="b p" data-a="signin">Sign in with Google</button><p class="mut sm" style="margin-top:12px">Other users can’t see your entries. They are stored in the Firebase project of the person who runs this planner, who could technically open them, so don’t write anything here you need kept secret from them. You can delete everything at any time in Settings.</p>',
        );
      }
      if (wu) return;
      wu = u;
      wst = web.store(u.id, denied);
      const slow = setTimeout(
        () =>
          ready ||
          card(
            'Still connecting',
            'The first time you open the planner on a device it needs the internet. After that it works offline too.',
            '<button class="b" data-a="reload">Try again</button>',
          ),
        10000,
      );
      wst.watch(
        'items',
        (s) => {
          if (!ready && s.fromCache && !Object.keys(s.docs).length) return;
          const n = s.docs;
          for (const [k, v] of pend) v ? (n[k] = v) : delete n[k];
          const same = ready && stable(n) == stable(docs);
          docs = JSON.parse(JSON.stringify(n));
          clearTimeout(slow);
          mode = 'db';
          ready = true;
          if (!same) render();
        },
        (e) => {
          clearTimeout(slow);
          denied(e);
        },
      );
    });
  }
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    instEv = e;
    instBtn();
  });
  addEventListener('appinstalled', () => {
    instEv = null;
    instBtn();
  });
  if (web) for (const e of ['online', 'offline']) addEventListener(e, () => ready && render());
  function boot() {
    return web ? webBoot() : local();
  }

  /* ---- days, habits, streaks ---- */
  let now = ymd(new Date()),
    cur = now,
    tab = 'today',
    cm = now.slice(0, 7),
    calDay = now,
    week = false,
    q = '',
    tmr = null,
    busyField = false,
    want = false;
  const day = (d) => get('m_' + d.slice(0, 7), { d: {} }).d?.[+d.slice(8)] || {};
  function setDay(d, p) {
    const id = 'm_' + d.slice(0, 7),
      m = JSON.parse(JSON.stringify(get(id, { k: 'month', d: {} })));
    m.d[+d.slice(8)] = { ...m.d[+d.slice(8)], ...p };
    put(id, m);
  }
  const habs = () => all('habit').sort((a, b) => a.n - b.n),
    due = (h, d) => !h.days?.length || h.days.includes(D(d).getDay()),
    dueOn = (d) => habs().filter((h) => (h.from || '') <= d && due(h, d)),
    isDone = (h, d) => !!day(d).done?.[h.id];
  function streak(h) {
    let n = 0,
      d = now;
    for (let i = 0; i < 800; i++, d = add(d, -1)) {
      if (!due(h, d)) continue;
      if (isDone(h, d)) n++;
      else if (d != now) break;
    }
    return n;
  }
  function roll() {
    const n = ymd(new Date());
    if (n != now) {
      if (cur == now) cur = n;
      if (calDay == now) calDay = n;
      if (cm == now.slice(0, 7)) cm = n.slice(0, 7);
      now = n;
      render();
    } else if (ready) paint();
  }
  setInterval(roll, 60000);
  function toggle(id) {
    const dn = { ...day(cur).done };
    dn[id] ? delete dn[id] : (dn[id] = 1);
    setDay(cur, { done: dn });
    const L = dueOn(cur);
    render();
    if (dn[id]) sc.cheer();
    if (dn[id] && L.length > 1 && L.every((h) => dn[h.id]))
      toast(`All ${L.length} done. The whole ${tab == 'today' ? 'scene' : 'day'} is alive.`);
  }

  /* ---- scene ---- */
  const auto = () => {
      const h = new Date().getHours();
      return h >= 5 && h < 12 ? 'meadow' : h >= 12 && h < 18 ? 'pond' : h >= 18 && h < 21 ? 'village' : 'sky';
    },
    sceneName = () => (SC[set().scene] ? set().scene : auto());
  document.documentElement.dataset.scene = auto();
  const sc = new Scene($('#scene'), auto());
  sc.crew = true;
  sc.place();
  sc.onTap = (id) => {
    if (id[0] != '~' && cur <= now) toggle(id);
  };
  const SAY = {
    Snowy: [
      'Woof! Tail at full speed.',
      'Walkies after this one?',
      'Best spot is right next to you.',
      'I found the comfiest blanket.',
      'You are my favourite person.',
      'Miso is it! No, I am it!',
      'Pip fits perfectly on my back.',
    ],
    Miso: [
      'Tail warm. Mood good.',
      'Snowy is my best friend. Do not tell Clover.',
      'One small thing, then a snack.',
      'Pip learned that hop from me.',
    ],
    Pip: [
      'I am small but I am helping!',
      'Snowy gives the best rides.',
      'Mama says you did great.',
      'Again! Again!',
    ],
    Clover: [
      'Sniff sniff. Smells like progress.',
      'I can jump over anyone here!',
      'Truffle found me a carrot!',
      'Quiet nap in the clover?',
    ],
    Truffle: [
      'Oink! I dug up something nice.',
      'Snacks are better shared.',
      'Pip says I am the comfiest ride.',
      'Muddy feet, happy heart.',
    ],
  };
  let bt;
  sc.onCrew = (n, x, y) => {
    const zz = n.startsWith('zz');
    if (zz) n = n.slice(2);
    const L = ready ? dueOn(cur) : [],
      left = L.filter((h) => !isDone(h, cur)),
      o = [...SAY[n]];
    if (left.length) o.push(`${left.length} to go. Shall we do “${left[0].t}”?`, `Next up: ${left[0].t}?`);
    else if (L.length) o.push('Everything is done. Party time!');
    if (zz) o.splice(0, 99, 'Mm? Five more minutes…', '*yawn* Is it snack time?');
    const b = $('#bub');
    b.innerHTML = `<b>${n}</b> ${esc(o[Math.floor(Math.random() * o.length)])}`;
    b.hidden = false;
    const w = b.offsetWidth,
      W = $('#hero').offsetWidth;
    b.style.left = Math.max(10, Math.min(W - w - 10, x - w / 2)) + 'px';
    b.style.top = (y - b.offsetHeight - 12 < 112 ? y + 58 : y - b.offsetHeight - 12) + 'px';
    clearTimeout(bt);
    bt = setTimeout(() => (b.hidden = true), 3600);
  };
  function paint() {
    const s = sceneName(),
      L = ready ? dueOn(cur) : [];
    const cw = set().crew != 'Hide';
    if (sc.crew != cw) {
      sc.crew = cw;
      if (cw) sc.place();
    }
    document.documentElement.dataset.scene = s;
    if (sc.name != s) $('#bub').hidden = true;
    sc.set(s);
    sc.items =
      ready && !set().name && !habs().length
        ? C.slice(0, 6).map((c, i) => ({ id: '~' + i, c, done: i % 2 }))
        : L.map((h) => ({ id: h.id, c: C[h.c % 8], done: isDone(h, cur) }));
    sc.dirty = 1;
    const h = new Date().getHours(),
      n = L.filter((x) => isDone(x, cur)).length,
      nm = set().name;
    $('#hello').textContent = !ready
      ? 'Living planner'
      : nm
        ? `Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}, ${nm}`
        : 'Your life, growing';
    $('#sub').textContent = !ready
      ? 'Opening your planner…'
      : L.length
        ? `${n} of ${L.length} ${VERB[s]}`
        : habs().length
          ? 'Nothing scheduled. Rest day.'
          : 'Every habit you keep brings it to life';
  }

  /* ---- views ---- */
  const li = (t, x = '') =>
    `<div class="li"><button class="ck ${t.done ? 'on' : ''}" data-a="task" data-id="${t.id}" aria-label="Tick ${esc(t.t)}" aria-pressed="${!!t.done}"><i>${t.done ? ic('tick') : ''}</i></button><button class="tx ${t.done ? 'dn' : ''}" data-a="edit" data-k="task" data-id="${t.id}">${esc(t.t)}${x}</button></div>`;
  const gLoc = (x) => {
    if (x.length == 10) return [x, ''];
    const d = new Date(x);
    return [ymd(d), pad(d.getHours()) + ':' + pad(d.getMinutes())];
  };
  let gMap = null,
    gSrc = '';
  function gOn(d) {
    const src = all('gcal'),
      sig = src.map((m) => m.id + m.ev.length + (m.ev[0]?.i || '')).join() + stable(src).length;
    if (!gMap || sig != gSrc) {
      gSrc = sig;
      gMap = {};
      for (const m of src)
        for (const v of m.ev) {
          const [a, at] = gLoc(v.s),
            [b0, to] = gLoc(v.e),
            b = !at || (b0 > a && to == '00:00') ? add(b0, -1) : b0;
          for (let x = a, i = 0; x <= b && i < 62; x = add(x, 1), i++)
            (gMap[x] = gMap[x] || []).push({
              g: 1,
              t: v.t,
              l: v.l,
              at: x == a ? at : '',
              to: at && x == a && b0 == a ? to : '',
            });
        }
    }
    return gMap[d] || [];
  }
  const evCol = (e) => (e.g ? '#dfe8f6' : C[e.c % 8]);
  const evOn = (d) => [...evOwn(d), ...gOn(d)].sort((a, b) => (a.at || '').localeCompare(b.at || '')),
    evOwn = (d) =>
      all('event')
        .filter(
          (e) =>
            e.date == d ||
            (e.date < d &&
              ((e.rep == 'weekly' && D(e.date).getDay() == D(d).getDay()) ||
                (e.rep == 'yearly' && e.date.slice(5) == d.slice(5)))),
        )
        .sort((a, b) => (a.at || '').localeCompare(b.at || ''));
  const evb = (e) =>
    e.g
      ? `<a class="ev" style="--c:${evCol(e)};text-decoration:none" ${e.l ? `href="${esc(e.l)}" target="_blank" rel="noopener"` : ''}><span>${e.at ? esc(e.at) + (e.to ? '–' + esc(e.to) : '') : 'All day'}</span><b style="flex:1">${esc(e.t)}</b><span>Google</span></a>`
      : `<button class="ev" style="--c:${C[e.c % 8]}" data-a="edit" data-k="event" data-id="${e.id}"><span>${e.at ? esc(e.at) + (e.to ? '–' + esc(e.to) : '') : 'All day'}</span><b>${esc(e.t)}</b></button>`;
  const V = {
    today() {
      if (!set().name && !habs().length) return welcome();
      const d = day(cur),
        L = dueOn(cur),
        T = all('task')
          .filter((t) => t.date == cur || (cur == now && t.date < now && !t.done))
          .sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || a.n - b.n),
        W = d.w || 0,
        G = set().glasses || 8,
        E = evOn(cur),
        sl = d.sl ?? 0,
        a = Math.PI * (1 - sl / 12);
      return `<div class="row sb"><div class="row">${ib('day', 'left', 'Previous day', 'data-v="-1"')}<h2>${cur == now ? 'Today' : cur == add(now, -1) ? 'Yesterday' : fmt(cur, { weekday: 'long' })}<div class="mut sm" style="font-family:Figtree,sans-serif;margin-top:3px">${fmt(cur, { weekday: 'short', day: 'numeric', month: 'long' })}</div></h2>${cur < now ? ib('day', 'right', 'Next day', 'data-v="1"') : ''}</div><button class="b p" data-a="add" data-k="habit">Add habit</button></div>
 <div class="hab">${
   L.map((h) => {
     const o = isDone(h, cur),
       s = streak(h);
     return `<div class="h ${o ? 'on' : ''}" style="--c:${C[h.c % 8]}"><button class="t" data-a="hab" data-id="${h.id}" aria-pressed="${o}"><span class="ic">${ic(o ? 'tick' : h.i)}</span><span><b>${esc(h.t)}</b><span class="sm mut">${s ? s + (s == 1 ? ' day' : ' days') + ' in a row' : o ? 'Done' : 'Not yet'}</span></span></button><button class="e" data-a="edit" data-k="habit" data-id="${h.id}" aria-label="Edit ${esc(h.t)}">${ic('more').replace('<svg', '<svg width="20"')}</button></div>`;
   }).join('') || '<p class="mut">No habits planned for this day.</p>'
 }</div>
 <div class="today">
 <section class="card s3"><div class="row sb"><div class="row"><h2>To do</h2></div>${ib('add', 'plus', 'Add a task', 'data-k="task"')}</div>${T.map((t) => li(t, t.date < cur ? `<span class="sm mut"> · from ${fmt(t.date, { day: 'numeric', month: 'short' })}</span>` : '')).join('') || '<p class="mut">Nothing yet. What are the three things that matter?</p>'}${E.length ? `<h3 style="margin-top:16px">On the calendar</h3>${E.map(evb).join('')}` : ''}</section>
 <section class="card s3" style="text-align:center"><div class="row sb"><h2>Water</h2><span class="mut">${W} of ${G} glasses</span></div><div class="glass" role="img" aria-label="${W} of ${G} glasses"><i style="height:${Math.min(94, (W / G) * 94)}%"></i></div><div class="row" style="justify-content:center"><button class="b" data-a="water" data-v="-1" ${W ? '' : 'disabled'}>Undo</button><button class="b p" data-a="water" data-v="1">Pour a glass</button></div></section>
 <section class="card s3"><div class="row sb"><h2>How do you feel?</h2></div><div class="mood">${MO.map((m, i) => `<button data-a="mood" data-v="${i}" class="${d.mood === i ? 'on' : ''}" aria-pressed="${d.mood === i}">${face(i)}${m[0]}</button>`).join('')}</div><label class="row sb" for="energy"><b>Energy</b><span class="mut" id="eo">${d.en == null ? 'Not set' : d.en + ' of 10'}</span></label><input type="range" id="energy" min="0" max="10" value="${d.en ?? 5}"></section>
 <section class="card s3"><div class="row sb"><div class="row"><h2>Sleep</h2></div><span class="mut" id="so">${sl ? sl + ' hours' : 'Slide the moon'}</span></div><svg viewBox="0 0 240 128" style="display:block;width:min(100%,270px);margin:6px auto 0" aria-hidden="true"><path d="M20 118A100 100 0 0 1 220 118" fill="none" stroke="var(--card2)" stroke-width="12" stroke-linecap="round"/><path id="sa" pathLength="12" d="M20 118A100 100 0 0 1 220 118" fill="none" stroke="#b8a5f2" stroke-width="12" stroke-linecap="round" stroke-dasharray="${sl || 0.001} 20"/><circle id="sm" r="15" fill="#fff3d6" cx="${120 + 100 * Math.cos(a)}" cy="${118 - 100 * Math.sin(a)}"/><text x="120" y="108" text-anchor="middle" id="st" font-family="Pixelify Sans,monospace" font-size="40" fill="currentColor">${sl || 0}h</text></svg><input type="range" id="sleep" min="0" max="12" step="0.5" value="${sl}" aria-label="Hours slept"></section>
 <section class="card s6"><div class="row sb wrap"><div class="row"><div><h2>Focus</h2><p class="mut">${d.fo ? d.fo + ' minutes focused today' : 'One thing at a time'}</p></div></div><div class="num big" id="clk">${clk()}</div><div class="ch">${tmr ? `<button data-a="fstop">Stop</button>` : [15, 25, 50].map((m) => `<button data-a="focus" data-v="${m}">${m} min</button>`).join('')}</div></div></section></div>`;
    },
    calendar() {
      const [y, m] = cm.split('-').map(Number),
        f = new Date(y, m - 1, 1),
        off = (f.getDay() + 6) % 7,
        n = new Date(y, m, 0).getDate(),
        wk = add(calDay, -((D(calDay).getDay() + 6) % 7));
      const cell = (d) => {
        const L = dueOn(d),
          x = d <= now && L.length ? L.filter((h) => isDone(h, d)).length / L.length : 0;
        return `<button data-a="cday" data-v="${d}" style="--f:${Math.round(x * 70)}%" class="${d == now ? 'td' : ''} ${d == calDay ? 'sel' : ''}" aria-label="${fmt(d, { day: 'numeric', month: 'long' })}">${+d.slice(8)}<span class="dots">${evOn(
          d,
        )
          .slice(0, 3)
          .map((e) => `<i style="background:${evCol(e)}"></i>`)
          .join('')}</span></button>`;
      };
      return `<div class="row sb wrap"><div class="row">${ib('mon', 'left', 'Previous', 'data-v="-1"')}<h2>${week ? `${fmt(wk, { day: 'numeric', month: 'short' })} – ${fmt(add(wk, 6), { day: 'numeric', month: 'short' })}` : f.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>${ib('mon', 'right', 'Next', 'data-v="1"')}</div><div class="ch"><button data-a="week" class="${week ? '' : 'on'}" data-v="0">Month</button><button data-a="week" class="${week ? 'on' : ''}" data-v="1">Week</button><button data-a="gotoday">Today</button></div></div>
 ${
   week
     ? `<div class="wk">${[...Array(7)]
         .map((_, i) => {
           const d = add(wk, i),
             T = all('task').filter((t) => t.date == d);
           return `<section class="card" style="padding:14px"><div class="row sb"><h3 style="${d == now ? 'color:var(--acc)' : ''}">${fmt(d, { weekday: 'short', day: 'numeric' })}</h3>${ib('addon', 'plus', 'Add to this day', `data-v="${d}"`)}</div>${evOn(d).map(evb).join('')}${T.map((t) => li(t)).join('')}</section>`;
         })
         .join('')}</div>`
     : `<div class="two"><section class="card"><div class="cal" style="margin:0">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((x) => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(off)}${[...Array(n)].map((_, i) => cell(`${cm}-${pad(i + 1)}`)).join('')}</div><div class="row" style="margin-top:12px"><p class="sm mut">Warmer days are days you kept more habits.</p></div></section>
 <section class="card"><div class="row sb"><h2>${fmt(calDay, { weekday: 'long', day: 'numeric', month: 'short' })}</h2>${ib('addon', 'plus', 'Add an event', `data-v="${calDay}"`)}</div>${evOn(calDay).map(evb).join('') || `<p class="mut" style="text-align:center">Nothing planned. Tap plus to add an event.</p>`}<div style="margin-top:12px">${all(
   'task',
 )
   .filter((t) => t.date == calDay)
   .map((t) => li(t))
   .join('')}</div></section></div>`
 }${V.google()}`;
    },
    google() {
      if (!web) return '';
      const g = get('gsync');
      return `<section class="card" style="margin-top:14px"><div class="row sb wrap"><div style="flex:1 1 240px"><h2>Google Calendar</h2><p class="mut sm" style="margin-top:4px">${!g.on ? 'See your Google events here, and copy the events you add here to your main Google calendar.' : gBusy ? 'Syncing…' : gErr || (g.at ? 'Last synced ' + new Date(g.at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + (gLive() ? '. Changes sync by themselves for now.' : '. Tap to sync again.') : 'Connected.')}</p></div><div class="row"><button class="b ${g.on && gLive() ? '' : 'p'}" data-a="gsync" ${gBusy ? 'disabled' : ''}>${g.on ? 'Sync now' : 'Connect'}</button>${g.on ? '<button class="b" data-a="goff">Disconnect</button>' : ''}</div></div>${gOffl ? `<p style="margin-top:10px"><a style="color:inherit" target="_blank" rel="noopener" href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com?project=${esc(PLANNER_CONFIG.projectId)}">Turn on the Google Calendar API</a>, wait a minute, then sync again.</p>` : ''}</section>`;
    },
    dreams() {
      const L = all('dream').sort((a, b) => (a.by || '9').localeCompare(b.by || '9')),
        B = all('book').sort((a, b) => a.n - b.n),
        rd = B.filter((b) => b.st == 'Reading');
      return `<div class="row sb wrap"><h2>Dreams</h2><div class="row">${L.length ? `<button class="b row" data-a="story"><svg class="i" width="18" viewBox="0 0 24 24"><path d="${I.play}"/></svg>Play my story</button>` : ''}<button class="b p" data-a="add" data-k="dream">Add dream</button></div></div>
 ${
   L.length
     ? `<div class="two">${L.map((g) => {
         const s = g.steps || [],
           p = s.length ? s.filter((x) => x.d).length / s.length : 0,
           dd = g.by ? Math.round((D(g.by) - D(now)) / 864e5) : null;
         return `<article class="card"><div class="lan" style="height:152px" data-lan="${g.id}" role="img" aria-label="A lantern ${Math.round(p * 100)}% of the way to the moon"></div>
 <div class="row sb"><h3>${esc(g.t)}</h3>${ib('edit', 'more', 'Edit dream', `data-k="dream" data-id="${g.id}"`)}</div><p class="mut sm">${dd == null ? 'No date set' : dd < 0 ? 'Was due ' + fmt(g.by, { day: 'numeric', month: 'short', year: 'numeric' }) : dd == 0 ? 'Today' : dd + (dd == 1 ? ' day' : ' days') + ' to go'}${g.why ? ' · ' + esc(g.why) : ''}</p>${s.map((x, i) => `<div class="li"><button class="ck ${x.d ? 'on' : ''}" data-a="step" data-id="${g.id}" data-v="${i}" aria-label="Tick ${esc(x.t)}" aria-pressed="${!!x.d}"><i>${x.d ? ic('tick') : ''}</i></button><span class="tx row ${x.d ? 'dn' : ''}">${esc(x.t)}</span></div>`).join('')}</article>`;
       }).join('')}</div>`
     : `<div class="card" style="margin-top:14px"><h3>Where do you want to be?</h3><p class="mut" style="margin-top:6px">Add a dream and break it into small steps. Each step you finish lifts its lantern higher.</p></div>`
 }
 <section class="card" style="margin-top:14px"><div class="row sb"><div><h2>Bookshelf</h2><p class="mut sm">${B.length ? `${B.filter((b) => b.st == 'Finished').length} finished, ${rd.length} being read` : 'Your books will stand here'}</p></div>${ib('add', 'plus', 'Add a book', 'data-k="book"')}</div><div class="shelf">${B.map((b, i) => `<button data-a="edit" data-k="book" data-id="${b.id}" title="${esc(b.t)}" style="--c:${C[b.c % 8]};height:${140 + ((i * 37) % 5) * 11}px;${b.st == 'Want to read' ? 'opacity:.55' : ''}">${esc(b.t)}</button>`).join('')}</div>${rd.map((b) => `<div style="margin-top:14px"><div class="row sb"><b>${esc(b.t)}</b><span class="mut sm">${b.pg || 0} of ${b.pp || '?'} pages</span></div><div class="bar" style="margin-top:6px"><i style="width:${b.pp ? Math.min(100, ((b.pg || 0) / b.pp) * 100) : 0}%"></i></div></div>`).join('')}</section>`;
    },
    money() {
      const L = all('money')
          .filter((t) => t.date.startsWith(cm))
          .sort((a, b) => b.date.localeCompare(a.date) || b.n - a.n),
        sum = (k) => L.filter((t) => (t.ty == 'Income') == k).reduce((s, t) => s + +t.amt, 0),
        inn = sum(true),
        out = sum(false),
        cat = CATS.map((c, i) => [
          c,
          L.filter((t) => t.ty != 'Income' && t.cat == c).reduce((s, t) => s + +t.amt, 0),
          C[i],
        ])
          .filter((c) => c[1])
          .sort((a, b) => b[1] - a[1]);
      let o = 0;
      return `<div class="row sb wrap"><div class="row">${ib('mon', 'left', 'Previous month', 'data-v="-1"')}<h2>${D(cm + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>${ib('mon', 'right', 'Next month', 'data-v="1"')}</div><button class="b p" data-a="add" data-k="money">Add entry</button></div>
 <div class="two"><section class="card"><p class="mut">Left this month</p><p class="num big">${cash(inn - out)}</p><div class="row" style="gap:24px;margin:10px 0 4px"><span><span class="mut sm">Came in</span><br><b>${cash(inn)}</b></span><span><span class="mut sm">Went out</span><br><b>${cash(out)}</b></span></div>
 ${
   out
     ? `<svg viewBox="0 0 200 200" style="display:block;width:210px;max-width:100%;margin:12px auto" role="img" aria-label="Spending by category"><circle cx="100" cy="100" r="76" fill="none" stroke="var(--card2)" stroke-width="30"/>${cat
         .map((c) => {
           const p = (c[1] / out) * 100,
             s = `<circle cx="100" cy="100" r="76" fill="none" stroke="${c[2]}" stroke-width="30" pathLength="100" stroke-dasharray="${Math.max(0.1, p - (cat.length > 1 ? 0.8 : 0))} 100" stroke-dashoffset="${-o}" transform="rotate(-90 100 100)"/>`;
           o += p;
           return s;
         })
         .join(
           '',
         )}</svg>${cat.map((c) => `<div class="row sb" style="padding:5px 0"><span class="row"><i style="width:14px;height:14px;border-radius:50%;background:${c[2]}"></i>${c[0]}</span><b>${cash(c[1])}</b></div>`).join('')}`
     : '<p class="mut" style="margin-top:14px">Add what you spend and a breakdown appears here.</p>'
 }</section>
 <section class="card"><h2>Entries</h2>${L.map((t) => `<div class="li"><button class="tx row sb" data-a="edit" data-k="money" data-id="${t.id}"><span>${esc(t.t || t.cat)}<br><span class="mut sm">${fmt(t.date, { day: 'numeric', month: 'short' })}${t.ty == 'Income' ? ' · Income' : ' · ' + esc(t.cat)}</span></span><b>${t.ty == 'Income' ? '+' : '−'}${cash(t.amt)}</b></button></div>`).join('') || '<p class="mut" style="margin-top:8px">No entries this month.</p>'}</section></div>`;
    },
    journal() {
      const j = get('j_' + cur, { g: [] }),
        past = all('journal')
          .filter(
            (e) =>
              (e.x || e.g?.some(Boolean)) &&
              (!q || (e.x + ' ' + (e.g || []).join(' ')).toLowerCase().includes(q.toLowerCase())),
          )
          .sort((a, b) => b.date.localeCompare(a.date)),
        y = cur.slice(0, 7),
        f = D(y + '-01'),
        n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
      return `<div class="row">${ib('day', 'left', 'Previous day', 'data-v="-1"')}<h2>${fmt(cur, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>${cur < now ? ib('day', 'right', 'Next day', 'data-v="1"') : ''}</div>
 <div class="two"><section class="card"><label for="jx" class="row"><h2>On your mind</h2></label><textarea class="in" id="jx" style="min-height:210px;margin-top:10px" placeholder="How did today really go?">${esc(j.x || '')}</textarea><h3 style="margin:16px 0 8px">Three good things</h3>${[0, 1, 2].map((i) => `<input class="in" id="jg${i}" style="margin-bottom:8px" aria-label="Good thing ${i + 1}" value="${esc(j.g?.[i] || '')}">`).join('')}<p class="mut sm">Saves as you type.</p></section>
 <div class="g"><section class="card"><h2>Mood in ${f.toLocaleDateString(undefined, { month: 'long' })}</h2><div class="mg">${'<span></span>'.repeat((f.getDay() + 6) % 7)}${[
   ...Array(n),
 ]
   .map((_, i) => {
     const m = day(`${y}-${pad(i + 1)}`).mood;
     return `<i ${m != null ? `style="background:${MO[m][1]};color:#26180f" title="${MO[m][0]}"` : ''}>${i + 1}</i>`;
   })
   .join(
     '',
   )}</div><div class="row wrap sm" style="margin-top:12px">${MO.map((m) => `<span class="row" style="gap:5px"><i style="width:12px;height:12px;border-radius:50%;background:${m[1]}"></i>${m[0]}</span>`).join('')}</div></section>
 <section class="card"><h2>Past pages</h2><input class="in" id="jq" type="search" placeholder="Search your journal" aria-label="Search your journal" value="${esc(q)}" style="margin:10px 0"><div id="jl">${pages(past)}</div></section></div></div>`;
    },
  };
  const pages = (L) =>
    L.slice(0, 60)
      .map(
        (e) =>
          `<div class="li"><button class="tx" data-a="jday" data-v="${e.date}"><b>${fmt(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</b><br><span class="mut sm">${esc((e.x || e.g.filter(Boolean).join(', ')).slice(0, 90))}</span></button></div>`,
      )
      .join('') || '<p class="mut">No pages found.</p>';
  const cash = (n) =>
    (n < 0 ? '−' : '') +
    (set().cur || '$') +
    Math.abs(+n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const SUG = [
    ['Drink water', 'water', 5],
    ['Skincare', 'face', 0],
    ['Move my body', 'move', 1],
    ['Read 10 pages', 'book', 6],
    ['Vitamins', 'pill', 3],
    ['Sleep by 11', 'moon', 6],
    ['Morning light', 'sun', 2],
    ['Journal', 'pen', 7],
    ['Tidy up', 'home', 4],
    ['Meditate', 'leaf', 3],
  ];
  let pick = new Set([0, 2, 3]),
    wn = '';
  const welcome = () =>
    `<section class="card" style="max-width:620px"><h2>Let’s plant your first day</h2><label for="wn" style="display:block;font-weight:600;margin:16px 0 5px">What should I call you?</label><input class="in" id="wn" maxlength="24" autocomplete="given-name" value="${esc(wn)}"><p style="font-weight:600;margin:18px 0 8px">Pick a few habits to start with</p><div class="ch">${SUG.map((s, i) => `<button data-a="pick" data-v="${i}" class="${pick.has(i) ? 'on' : ''}" aria-pressed="${pick.has(i)}">${s[0]}</button>`).join('')}</div><button class="b p" data-a="start" style="margin-top:20px;width:100%">Start my planner</button></section>`;
  const NAV = [
    ['today', 'sun', 'Today'],
    ['calendar', 'cal', 'Calendar'],
    ['grades', 'cap', 'Grades'],
    ['dreams', 'star', 'Dreams'],
    ['money', 'coin', 'Money'],
    ['journal', 'pen', 'Journal'],
  ];
  function render() {
    if (!ready) return;
    paint();
    const a = document.activeElement;
    if (a && $('#main').contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type != 'range') {
      want = true;
      return;
    }
    want = false;
    const fk =
      a && $('#main').contains(a) && a.dataset.a
        ? ['a', 'k', 'id', 'v']
            .filter((k) => a.dataset[k] != null)
            .map((k) => `[data-${k}="${CSS.escape(a.dataset[k])}"]`)
            .join('')
        : a?.id && (a.type == 'range' || a.tagName == 'SELECT')
          ? '#' + a.id
          : '';
    $('#main').innerHTML =
      V[tab]() +
      `<div style="margin-top:18px;text-align:center"><p class="mut sm">${where()}</p><button class="b" id="inst" data-a="install" style="margin-top:10px" hidden>Install app</button></div>`;
    if (fk) $('#main ' + fk)?.focus({ preventScroll: true });
    instBtn();
    mountRiver();
    mountLans();
    $('#nav').hidden = !set().name && !habs().length;
    $('#nav').innerHTML = NAV.map(
      (n) =>
        `<button data-a="tab" data-v="${n[0]}" ${tab == n[0] ? 'aria-current="page"' : ''}>${ic(n[1])}${n[2]}</button>`,
    ).join('');
  }
  function instBtn() {
    const b = $('#inst');
    if (b) b.hidden = !instEv;
  }
  $('#main').addEventListener('focusout', () =>
    setTimeout(() => {
      if (want) render();
    }, 150),
  );

  /* ---- grades: AU-weighted CGPA, with what-ifs held in memory only ---- */
  const GP = { 'A+': 5, A: 5, 'A-': 4.5, 'B+': 4, B: 3.5, 'B-': 3, 'C+': 2.5, C: 2, 'D+': 1.5, D: 1, F: 0 },
    GL = Object.keys(GP);
  let sim = null;
  const gset = () => ({
      target: 4.3,
      min: 3.75,
      cap: 12,
      ...get('grades'),
      ...(sim?._t ? { target: sim._t } : {}),
    }),
    crs = () =>
      all('course')
        .sort((a, b) => a.n - b.n)
        .map((c) => ({ ...c, ...sim?.[c.id] })),
    pool = (c) => c.ty != 'BDE',
    can = (c) => c.no != 'No';
  const calc = (L) => {
      const a = L.reduce((s, c) => s + c.au, 0),
        p = L.reduce((s, c) => s + c.au * GP[c.g], 0);
      return { a, p, g: a ? p / a : 0 };
    },
    f2 = (n) => n.toFixed(2);
  function gmath(L, T) {
    const D = L.filter((c) => c.st == 'Completed'),
      N = L.filter((c) => c.st != 'Completed'),
      k = (c) => !c.fgo,
      raw = calc(D),
      base = calc(D.filter(k)),
      rem = calc(N.filter(k)),
      fin = calc(L.filter(k));
    return {
      D,
      N,
      raw,
      base,
      rem,
      fin,
      need: rem.a ? (T * fin.a - base.p) / rem.a : 0,
      max: fin.a ? (base.p + 5 * rem.a) / fin.a : 0,
      slack: fin.p - T * fin.a,
      used: L.filter((c) => c.fgo && pool(c)).reduce((s, c) => s + c.au, 0),
      bde: L.filter((c) => c.fgo && !pool(c)).reduce((s, c) => s + c.au, 0),
    };
  }
  function bestFgo(L, cap, keep) {
    const D = L.filter((c) => c.st == 'Completed'),
      low = D.filter((c) => can(c) && pool(c) && GP[c.g] < 4)
        .sort((a, b) => GP[a.g] - GP[b.g])
        .slice(0, 14),
      N = calc(L.filter((c) => c.st != 'Completed' && !c.fgo)),
      A = calc(D.filter((c) => pool(c) || !c.fgo));
    let b = null;
    for (let m = 0; m < 1 << low.length; m++) {
      let a = 0,
        p = 0;
      for (let i = 0; i < low.length; i++)
        if ((m >> i) & 1) {
          a += low[i].au;
          p += low[i].au * GP[low[i].g];
        }
      if (a > cap - keep) continue;
      const v = (A.p + N.p - p) / (A.a + N.a - a);
      if (!b || v > b.v + 1e-9 || (Math.abs(v - b.v) < 1e-9 && a < b.a))
        b = { v, a, ids: low.filter((_, i) => (m >> i) & 1).map((c) => c.id) };
    }
    return b || { ids: [], a: 0 };
  }
  const tier = (c) =>
    /^MUST/i.test(c.why || '')
      ? ['Must get A', 0]
      : /^AIM/i.test(c.why || '')
        ? ['Aim A− or A', 1]
        : /^CAN/i.test(c.why || '')
          ? ['B+ is fine', 4]
          : null;
  function setC(id, p) {
    if (sim) sim[id] = { ...sim[id], ...p };
    else {
      const { id: _, ...o } = { id, ...docs[id], ...p };
      put(id, o);
    }
    render();
  }
  let riv = null;
  const river = (m, G) =>
    `<div id="rv" role="img" aria-label="A koi swimming towards a gate. Heading for ${f2(m.fin.g)}, target ${f2(G.target)}"></div>`;
  const lans = new Map();
  function mountLans() {
    const seen = new Set();
    document.querySelectorAll('[data-lan]').forEach((b, i) => {
      const id = b.dataset.lan,
        g = docs[id],
        L = g.steps || [];
      seen.add(id);
      if (!lans.has(id)) lans.set(id, new Lantern());
      lans
        .get(id)
        .mount(b, {
          steps: L.length,
          done: L.filter((x) => x.d).length,
          c: C[(g.c || 0) % 8],
          seed: [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 40,
          pal: set().crew == 'Hide' ? '' : ['Snowy', 'Miso', 'Clover', 'Truffle', 'Pip'][i % 5],
        });
    });
    if (seen.size) for (const k of lans.keys()) if (!seen.has(k)) lans.delete(k);
  }
  function mountRiver() {
    const b = $('#rv');
    if (!b) return;
    const G = gset(),
      m = gmath(crs(), G.target);
    riv = riv || new River();
    b.append(riv.box);
    riv.set({ now: m.D.length ? m.raw.g : null, fin: m.fin.g, target: G.target });
  }
  const gsel = (c) =>
    `<select class="in gs" id="g-${c.id}" data-ch="g" data-id="${c.id}" aria-label="Grade for ${esc(c.code)}">${GL.map((g) => `<option ${g == c.g ? 'selected' : ''}>${g}</option>`).join('')}</select>`;
  const fg = (c) =>
    can(c)
      ? `<button class="fg ${c.fgo ? 'on' : ''}" data-a="fgo" data-id="${c.id}" aria-pressed="${!!c.fgo}" aria-label="Use FGO on ${esc(c.code)}">FGO</button>`
      : '<span class="fg no">No FGO</span>';
  const crow = (c, m) => {
    const t = tier(c),
      i = GL.indexOf(c.g),
      one =
        !c.fgo && c.st != 'Completed' && i < GL.length - 1
          ? ((GP[c.g] - GP[GL[c.g == 'A+' ? 2 : i + 1]]) * c.au) / m.fin.a
          : 0;
    return `<div class="cr ${c.fgo ? 'off' : ''} ${c.st == 'Completed' ? '' : 'up'}"><button class="tx" data-a="edit" data-k="course" data-id="${c.id}"><b>${esc(c.code)}</b> <span class="mut sm">${c.au} AU${pool(c) ? '' : ' · BDE'}</span><br><span class="sm">${esc(c.t)}</span>${t || one ? `<br><span class="sm mut">${t ? `<i class="dot" style="background:${C[t[1] == 4 ? 3 : t[1] == 1 ? 2 : 0]}"></i>${t[0]}` : ''}${one ? `${t ? ' · ' : ''}one grade lower: −${one.toFixed(3)}` : ''}</span>` : ''}</button>${c.st == 'Completed' ? `<b class="gp">${c.fgo ? 'P' : esc(c.g)}</b>` : gsel(c)}${fg(c)}${c.st != 'Completed' ? `<button class="b sm" data-a="got" data-id="${c.id}">Got result</button>` : ''}</div>`;
  };
  const terms = (L, m) =>
    [...new Set(L.map((c) => c.term))]
      .map(
        (t) =>
          `<h3 style="margin:18px 0 2px">${esc(t)} <span class="mut sm" style="font-family:Figtree,sans-serif">${L.filter((c) => c.term == t).reduce((s, c) => s + c.au, 0)} AU</span></h3>${L.filter(
            (c) => c.term == t,
          )
            .map((c) => crow(c, m))
            .join('')}`,
      )
      .join('');
  V.grades = () => {
    const L = crs(),
      G = gset();
    if (!L.length)
      return `<section class="card"><h2>Plan your CGPA</h2><p class="mut" style="margin:8px 0 14px">Add your completed courses and the ones to come, then test grades and FGO choices.</p><button class="b p" data-a="add" data-k="course">Add a course</button></section>`;
    const m = gmath(L, G.target),
      d = m.fin.g - G.target,
      over = m.used > G.cap,
      B = bestFgo(
        L,
        G.cap,
        L.filter((c) => c.st != 'Completed' && c.fgo && pool(c)).reduce((s, c) => s + c.au, 0),
      ),
      same =
        B.ids.length &&
        B.ids.every((i) => L.find((c) => c.id == i).fgo) &&
        m.D.filter((c) => c.fgo && pool(c)).length == B.ids.length;
    const none = gmath(
        L.map((c) => ({ ...c, fgo: false })),
        G.target,
      ),
      low = m.N.filter((c) => !c.fgo && GP[c.g] > 4.5).sort((a, b) => b.au - a.au)[0];
    return `<div class="row sb wrap"><h2>Grades</h2><div class="row">${sim ? `<button class="b" data-a="simoff">Discard</button><button class="b p" data-a="simkeep">Keep changes</button>` : '<button class="b" data-a="simon">Try a what-if</button><button class="b p" data-a="add" data-k="course">Add course</button>'}</div></div>${sim ? '<p style="margin-top:8px"><b>What-if is on.</b> Change any grade or FGO choice below. Nothing is saved until you keep it.</p>' : ''}
 <section class="card" style="margin-top:14px;padding:0;overflow:hidden">${river(m, G)}<div style="padding:16px 18px 18px"><h2>${over ? `Over the ${G.cap} AU FGO cap by ${m.used - G.cap}` : Math.abs(d) < 0.005 && d >= -1e-9 ? 'Just on target, with almost no room to spare' : d >= -1e-9 ? `On track, ${f2(d)} above your target` : m.max < G.target - 1e-9 ? `Out of reach with these choices. The most you can get is ${f2(m.max)}` : `${f2(-d)} short of your target`}</h2>
 <div class="st"><p><span class="mut sm">Now</span><b class="num">${f2(m.raw.g)}</b></p><p><span class="mut sm">After FGO</span><b class="num">${f2(m.base.g)}</b></p><p><span class="mut sm">Needed average</span><b class="num">${m.rem.a ? f2(m.need) : '–'}</b></p><p><span class="mut sm">Your targets average</span><b class="num">${m.rem.a ? f2(m.rem.g) : '–'}</b></p></div>
 ${m.rem.a ? `<p>${m.slack >= 0 ? `You have room to slip ${m.slack.toFixed(1)} grade points across ${m.rem.a} AU.${low ? ` Dropping ${esc(low.code)} from ${low.g} to A− would use ${((GP[low.g] - 4.5) * low.au).toFixed(1)} of them.` : ''}` : `You need ${(-m.slack).toFixed(1)} more grade points across ${m.rem.a} AU.`}</p>` : ''}
 <div class="row wrap" style="margin-top:12px"><label for="gt"><b>Target CGPA</b></label><select class="in gs" id="gt" data-ch="gt">${[
   ...new Set([4, 4.1, 4.2, 4.3, 4.4, 4.5, G.target]),
 ]
   .sort()
   .map((v) => `<option value="${v}" ${v == G.target ? 'selected' : ''}>${f2(v)}</option>`)
   .join('')}</select><span class="mut sm">Scholarship minimum ${f2(G.min)}</span></div></div></section>
 <div class="two"><section class="card"><div class="row"><h2>Still to come</h2></div><p class="mut sm" style="margin-top:6px">${m.N.reduce((s, c) => s + c.au, 0)} AU. Pick the grade you are aiming for. When results are out, tap Got result.</p>${terms(m.N, m) || '<p class="mut">Nothing left. Well done.</p>'}</section>
 <div class="g"><section class="card"><h2>FGO</h2><div class="row sb" style="margin:8px 0 6px"><span>Core, ICC and MPE</span><b>${m.used} of ${G.cap} AU</b></div><div class="bar"><i style="width:${Math.min(100, (m.used / G.cap) * 100)}%"></i></div>${m.bde ? `<p class="sm mut" style="margin-top:8px">Plus ${m.bde} AU of BDE, which uses your overall quota instead.</p>` : ''}
 <div style="margin-top:14px">${[
   ['Without FGO', none],
   ['Your choices', m],
 ]
   .map(
     ([n, q]) =>
       `<div style="margin-top:10px"><div class="row sb"><span>${n}</span><span>ends at <b>${f2(q.fin.g)}</b>, needs ${f2(q.need)}</span></div><div class="bar" style="margin-top:5px"><i style="width:${Math.max(0, Math.min(100, ((q.fin.g - 3.5) / 1.5) * 100))}%"></i></div></div>`,
   )
   .join('')}</div>
 ${same ? '<p style="margin-top:14px">Your choices are the best use of FGO on finished courses.</p>' : B.ids.length ? `<p style="margin-top:14px">Best use on finished courses: ${B.ids.map((i) => esc(L.find((c) => c.id == i).code)).join(', ')} (${B.a} AU).</p><button class="b" data-a="best" style="margin-top:10px">Use these</button>` : ''}</section>
 <section class="card"><h2>Before you declare</h2><ul style="padding-left:20px;margin:10px 0 0"><li>A declaration can’t be undone.</li><li>Your programme sets a minimum number of letter-graded AU in Core and MPE. Confirm yours, as exchange passes and FGO both reduce it.</li><li>Your overall FGO quota is 21 or 24 AU, depending on programme.</li><li>Internship and final year project can’t use FGO.</li><li>Dean’s List uses your grades before FGO.</li></ul><p class="sm" style="margin-top:10px"><a style="color:inherit" href="https://www.ntu.edu.sg/ase/admissions/undergraduate-programmes/resources-for-students/flexible-grading-option-%28fgo%29">NTU’s FGO page</a>, checked 25 Dec 2026</p></section></div></div>
 <section class="card" style="margin-top:14px"><h2>Finished</h2><p class="mut sm">${m.raw.a} AU. Tap FGO to take a grade out of your CGPA.</p><div class="fin">${[
   ...new Set(m.D.map((c) => c.term)),
 ]
   .map(
     (t) =>
       `<div>${terms(
         m.D.filter((c) => c.term == t),
         m,
       )}</div>`,
   )
   .join('')}</div>${G.note ? `<p class="mut sm" style="margin-top:16px">${esc(G.note)}</p>` : ''}</section>`;
  };
  Object.assign((window.GA = {}), {
    fgo(v, d) {
      const c = crs().find((c) => c.id == d.id),
        u = gmath(crs(), 4).used;
      if (!c.fgo && pool(c) && u + c.au > gset().cap)
        return toast(`That would be ${u + c.au} AU. The cap is ${gset().cap}. Turn one off first.`);
      setC(d.id, { fgo: !c.fgo });
    },
    got(v, d) {
      const c = crs().find((c) => c.id == d.id);
      if (sim) return toast('Finish your what-if first.');
      const o = { ...docs[d.id] };
      form('course', d.id, { ...o, st: 'Completed' });
      toast(`Enter your actual grade for ${c.code}.`);
    },
    simon() {
      sim = {};
      render();
      toast('What-if is on. Play freely.');
    },
    simoff() {
      sim = null;
      render();
    },
    simkeep() {
      const s = sim;
      sim = null;
      for (const [id, p] of Object.entries(s))
        if (id == '_t') put('grades', { k: 'grades', ...gset(), target: p });
        else if (docs[id]) put(id, { ...docs[id], ...p });
      render();
      toast('Saved to your plan.');
    },
    best() {
      const L = crs(),
        G = gset(),
        B = bestFgo(
          L,
          G.cap,
          L.filter((c) => c.st != 'Completed' && c.fgo && pool(c)).reduce((s, c) => s + c.au, 0),
        );
      for (const c of L)
        if (c.st == 'Completed' && pool(c) && !!c.fgo != B.ids.includes(c.id)) {
          const p = { fgo: B.ids.includes(c.id) };
          if (sim) sim[c.id] = { ...sim[c.id], ...p };
          else put(c.id, { ...docs[c.id], ...p });
        }
      render();
    },
  });
  document.addEventListener('change', (e) => {
    const t = e.target,
      k = t.dataset.ch;
    if (k == 'g') setC(t.dataset.id, { g: t.value });
    if (k == 'gt') {
      if (sim) sim._t = +t.value;
      else put('grades', { k: 'grades', ...gset(), target: +t.value });
      render();
    }
  });

  /* ---- Google Calendar ---- */
  let gTok = null,
    gBusy = false,
    gErr = '',
    gOffl = false,
    gTm = 0;
  const gLive = () => gTok && Date.now() < gTok.x;
  async function gRun(quiet) {
    if (gBusy || !gLive() || !get('gsync').on || !navigator.onLine) return;
    gBusy = true;
    gErr = '';
    gOffl = false;
    if (!quiet) render();
    try {
      const n = await GCal.sync({ token: gTok.t, D: () => docs, put, today: now });
      put('gsync', { k: 'gsync', on: true, at: Date.now() });
      gBusy = false;
      if (!quiet)
        toast(
          `Synced. ${n.google} Google event${n.google == 1 ? '' : 's'} shown${n.sent ? `, ${n.sent} sent to Google` : ''}.`,
        );
      else if ((n.gone || n.got) && !$('#tu')) toast('Updated from Google Calendar.');
    } catch (e) {
      gBusy = false;
      if (e.status == 401) {
        gTok = null;
        gErr = 'Google needs you to tap Sync now again.';
      } else if (e.off) {
        gOffl = true;
        gErr = 'Google Calendar is not switched on for your project yet.';
      } else if (e.scope) {
        gTok = null;
        gErr = 'Google did not give calendar access. Tap Sync now and tick every box.';
      } else gErr = 'Could not reach Google Calendar. Nothing was lost, so try again shortly.';
    }
    render();
  }
  const gSoon = () => {
    if (web && gLive()) {
      clearTimeout(gTm);
      gTm = setTimeout(() => gRun(true), 2500);
    }
  };
  if (web) setInterval(() => document.hidden || gRun(true), 300000);

  /* ---- forms ---- */
  const F = {
    habit: [
      'habit',
      [
        ['t', 'Name', 'text', 1],
        ['i', 'Icon', 'icon'],
        ['c', 'Colour', 'color'],
        ['days', 'Which days? None picked means every day', 'days'],
      ],
    ],
    task: [
      'task',
      [
        ['t', 'What needs doing?', 'text', 1],
        ['date', 'Day', 'date', 1],
      ],
    ],
    event: [
      'event',
      [
        ['t', 'What’s happening?', 'text', 1],
        ['date', 'Date', 'date', 1],
        ['at', 'Starts', 'time'],
        ['to', 'Ends', 'time'],
        ['rep', 'Repeats', ['Never', 'weekly', 'yearly']],
        ['c', 'Colour', 'color'],
      ],
    ],
    dream: [
      'dream',
      [
        ['t', 'What’s the dream?', 'text', 1],
        ['why', 'Why it matters', 'text'],
        ['by', 'By when', 'date'],
        ['steps', 'Small steps, one per line', 'area'],
        ['c', 'Lantern colour', 'color'],
      ],
    ],
    money: [
      'entry',
      [
        ['ty', 'Type', ['Expense', 'Income']],
        ['amt', 'Amount', 'number', 1],
        ['t', 'Note', 'text'],
        ['cat', 'Category', CATS],
        ['date', 'Date', 'date', 1],
      ],
    ],
    book: [
      'book',
      [
        ['t', 'Title', 'text', 1],
        ['by', 'Author', 'text'],
        ['st', 'Status', ['Reading', 'Finished', 'Want to read']],
        ['pg', 'Page you’re on', 'number0'],
        ['pp', 'Total pages', 'number0'],
        ['c', 'Spine colour', 'color'],
      ],
    ],
    course: [
      'course',
      [
        ['code', 'Course code', 'text', 1],
        ['t', 'Title', 'text'],
        ['term', 'Term, such as Y4S1', 'text', 1],
        ['au', 'AU', 'number', 1],
        ['ty', 'Type', ['Core', 'ICC', 'MPE', 'BDE', 'Foundation']],
        ['st', 'Status', ['To come', 'Completed']],
        ['g', 'Grade, or your target grade', Object.keys(GP)],
        ['no', 'Can FGO be used?', ['Yes', 'No']],
        ['why', 'Note to self', 'text'],
      ],
    ],
    settings: [
      'settings',
      [
        ['name', 'Your name', 'text'],
        ['cur', 'Currency symbol', 'text'],
        ['glasses', 'Glasses of water a day', 'number0'],
        ['crew', 'Pixel crew', ['Show', 'Hide']],
      ],
    ],
  };
  let fm = null;
  function form(k, id, v) {
    const [nm, fs] = F[k],
      isS = k == 'settings';
    fm = { k, id, v };
    $('#dlg').innerHTML =
      `<form id="ff" novalidate><h2>${isS ? 'Settings' : (id ? 'Edit ' : 'New ') + nm}</h2>${fs
        .map(([n, l, t, r]) => {
          const x = v[n] ?? '',
            i = 'f-' + n;
          if (t == 'color')
            return `<label>${l}</label><div class="sw">${C.map((c, j) => `<button type="button" data-a="fset" data-n="c" data-v="${j}" style="--c:${c}" class="${+x == j ? 'on' : ''}" aria-label="Colour ${j + 1}"></button>`).join('')}</div>`;
          if (t == 'icon')
            return `<label>${l}</label><div class="sw">${Object.keys(I)
              .slice(0, 12)
              .map(
                (c) =>
                  `<button type="button" data-a="fset" data-n="i" data-v="${c}" class="${x == c ? 'on' : ''}" aria-label="${c}">${ic(c)}</button>`,
              )
              .join('')}</div>`;
          if (t == 'days')
            return `<label>${l}</label><div class="sw">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" data-a="fday" data-v="${d}" class="${(x || []).includes(d) ? 'on' : ''}" aria-pressed="${(x || []).includes(d)}">${WD[d]}</button>`).join('')}</div>`;
          if (Array.isArray(t))
            return `<label for="${i}">${l}</label><select class="in" id="${i}">${t.map((o) => `<option value="${o == 'Never' ? '' : o}" ${x == o ? 'selected' : ''}>${o[0].toUpperCase() + o.slice(1)}</option>`).join('')}</select>`;
          if (t == 'area')
            return `<label for="${i}">${l}</label><textarea class="in" id="${i}">${esc(Array.isArray(x) ? x.map((s) => s.t).join('\n') : x)}</textarea>`;
          return `<label for="${i}">${l}</label><input class="in" id="${i}" type="${t.startsWith('number') ? 'number' : t}" ${t == 'number' ? 'step="0.01" min="0" inputmode="decimal"' : t == 'number0' ? 'min="0" inputmode="numeric"' : 'maxlength="120"'} ${r ? 'required' : ''} value="${esc(x)}">`;
        })
        .join(
          '',
        )}${isS ? '<h3 style="margin-top:20px">Your data</h3><p class="mut sm" style="margin:6px 0 10px">' + where() + '</p><div class="row wrap"><button type="button" class="b" data-a="backup">Save a backup</button><button type="button" class="b" data-a="restore">Restore a backup</button>' + (web ? '<button type="button" class="b" data-a="out">Sign out</button><button type="button" class="b" data-a="wipe">Delete my account and data</button>' : '') + '</div>' : ''}<p id="fe" role="alert" style="color:var(--acc);font-weight:600;margin-top:12px" hidden></p><div class="row sb" style="margin-top:20px">${id && !isS ? '<button type="button" class="b" data-a="del">Delete</button>' : '<span></span>'}<span class="row"><button type="button" class="b" data-a="close">Cancel</button><button class="b p">Save</button></span></div></form>`;
    if (!$('#dlg').open) $('#dlg').showModal();
  }
  function vals() {
    const o = { ...fm.v };
    for (const [n, , t] of F[fm.k][1]) {
      const e = $('#f-' + n);
      if (e) o[n] = t == 'area' ? e.value : e.value.trim();
    }
    return o;
  }
  $('#dlg').addEventListener('submit', (e) => {
    e.preventDefault();
    const o = vals();
    for (const [n, l, t, r] of F[fm.k][1])
      if (r && (!o[n] || (t == 'number' && !(+o[n] > 0)))) {
        $('#fe').hidden = false;
        $('#fe').textContent = t == 'number' ? 'Enter an amount above zero.' : `Please fill in “${l}”.`;
        $('#f-' + n).focus();
        return;
      }
    if (fm.k == 'event' && o.at && o.to && o.to < o.at) {
      $('#fe').hidden = false;
      $('#fe').textContent = 'The end time is before the start.';
      return;
    }
    if (fm.k == 'dream') {
      const old = (fm.id && docs[fm.id]?.steps) || [];
      o.steps = o.steps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((t) => ({ t, d: !!old.find((x) => x.t == t)?.d }));
    }
    for (const n of ['amt', 'au', 'pg', 'pp', 'glasses']) if (o[n] !== undefined && o[n] !== '') o[n] = +o[n];
    delete o.id;
    put(fm.k == 'settings' ? 'settings' : fm.id || fm.k[0] + uid(), { ...o, k: fm.k });
    const ek = fm.k;
    if (fm.k == 'money') cm = o.date.slice(0, 7);
    $('#dlg').close();
    render();
    if (ek == 'event') gSoon();
  });
  $('#dlg').addEventListener('close', () => {
    if ($('#dlg').open) return;
    fm = null;
    $('#dlg').innerHTML = '';
    minis.forEach((m) => m.stop());
    minis = [];
  });
  let minis = [];
  const fresh = (k, x) => {
    if (k == 'course') x = { au: 3, g: 'A-', st: 'To come', term: '', ty: 'MPE', ...x };
    const n = Date.now(),
      c = all(k).length;
    form(k, null, {
      n,
      c: c % 8,
      ...{
        habit: { i: 'leaf', days: [], from: cur < now ? cur : now },
        task: { date: tab == 'today' ? cur : now },
        event: { date: calDay },
        dream: {},
        money: { ty: 'Expense', cat: 'Food', date: cm == now.slice(0, 7) ? now : cm + '-01' },
        book: { st: 'Reading' },
      }[k],
      ...x,
    });
  };
  let tt;
  function toast(m, undo) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(m)}</span>${undo ? '<button id="tu">Undo</button>' : '<span style="width:10px"></span>'}`;
    t.hidden = false;
    if (undo)
      $('#tu').onclick = () => {
        undo();
        t.hidden = true;
        render();
      };
    clearTimeout(tt);
    tt = setTimeout(
      () => {
        t.hidden = true;
        t.innerHTML = '';
      },
      undo ? 7000 : 3200,
    );
  }

  /* ---- focus timer ---- */
  const clk = () => {
    const s = tmr ? Math.max(0, Math.ceil((tmr.end - Date.now()) / 1000)) : 1500;
    return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  };
  let au;
  const keepT = () => {
    try {
      tmr
        ? localStorage.setItem('planner-timer', JSON.stringify(tmr))
        : localStorage.removeItem('planner-timer');
    } catch {}
  };
  try {
    tmr = JSON.parse(localStorage.getItem('planner-timer'));
  } catch {}
  setInterval(() => {
    if (!tmr || !ready) return;
    if (Date.now() >= tmr.end) {
      const m = tmr.m,
        d = tmr.d;
      tmr = null;
      keepT();
      setDay(d, { fo: (day(d).fo || 0) + m });
      toast(`${m} minutes of focus done. Take a breath.`);
      try {
        [523, 659, 784].forEach((f, i) => {
          const o = au.createOscillator(),
            g = au.createGain(),
            t = au.currentTime + i * 0.25;
          o.frequency.value = f;
          g.gain.setValueAtTime(0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
          o.connect(g).connect(au.destination);
          o.start(t);
          o.stop(t + 1.3);
        });
      } catch {}
      render();
    } else if ($('#clk')) $('#clk').textContent = clk();
  }, 500);

  /* ---- story ---- */
  let st = null,
    si = 0;
  const slides = () => {
    const L = all('dream').sort((a, b) => (a.by || '9').localeCompare(b.by || '9')),
      y = new Date().getFullYear() + (new Date().getMonth() == 11 ? 1 : 0);
    return [
      ['village', `${set().name ? set().name + '’s' : 'My'} ${y}`, 'A look at where you’re headed'],
      ['sky', `${L.length} ${L.length == 1 ? 'dream' : 'dreams'}, all yours`, ''],
      ...L.map((g, i) => [
        ['pond', 'meadow', 'sky', 'village'][i % 4],
        g.t,
        [
          g.why,
          g.by ? 'By ' + fmt(g.by, { day: 'numeric', month: 'long', year: 'numeric' }) : '',
          g.steps?.length ? `${g.steps.filter((x) => x.d).length} of ${g.steps.length} steps done` : '',
        ]
          .filter(Boolean)
          .join(' · '),
      ]),
      ['meadow', 'Start with one small step', 'You’ve got this'],
    ];
  };
  function show() {
    const L = slides();
    if (si >= L.length) {
      return shut();
    }
    si = Math.max(0, si);
    const s = L[si];
    if (!st) {
      st = new Scene($('#stc'), s[0]);
      st.y0 = 0.3;
    }
    st.set(s[0]);
    st.items = C.map((c, i) => ({ id: s[0] + i, c, done: 1 }));
    st.items.forEach((i) => (st.b[i.id] = still ? 1 : 0));
    st.dirty = 1;
    $('#stx').innerHTML = `<h1>${esc(s[1])}</h1><p>${esc(s[2])}</p>`;
    $('#stp').innerHTML = L.map((_, i) => `<i class="${i <= si ? 'on' : ''}"></i>`).join('');
  }
  function shut() {
    $('#story').hidden = true;
    st?.stop();
    st = null;
    const c = $('#stc');
    c.replaceWith(c.cloneNode());
    document.body.style.overflow = '';
  }
  addEventListener('keydown', (e) => {
    if ($('#story').hidden) return;
    if (e.key == 'Escape') shut();
    if (e.key == 'ArrowRight') {
      si++;
      show();
    }
    if (e.key == 'ArrowLeft') {
      si--;
      show();
    }
  });

  /* ---- actions ---- */
  const pickF = document.createElement('input');
  pickF.type = 'file';
  pickF.accept = '.json,application/json';
  pickF.hidden = true;
  document.body.append(pickF);
  pickF.addEventListener('change', async () => {
    const f = pickF.files[0];
    pickF.value = '';
    if (!f) return;
    let n;
    try {
      n = unpack(await f.text());
    } catch {
      return toast('That file is not a planner backup.');
    }
    const old = docs,
      k = Object.keys(n).length,
      put2 = (o) => {
        if (mode == 'db') {
          for (const i of Object.keys(docs)) if (!o[i]) put(i, null);
          for (const [i, v] of Object.entries(o)) put(i, v);
        } else {
          docs = JSON.parse(JSON.stringify(o));
          if (!mode) {
            mode = 'local';
            ready = true;
          }
          const [i, v] = Object.entries(docs)[0] || ['settings', { k: 'settings' }];
          put(i, v);
        }
      };
    if ($('#dlg').open) $('#dlg').close();
    fm = null;
    $('#dlg').innerHTML =
      `<h2>Restore this backup?</h2><p style="margin:10px 0 18px">This file has ${k} items. <b>Add</b> keeps everything you have now and puts these in. <b>Replace</b> removes what you have now first.</p><div class="row wrap" style="justify-content:flex-end"><button class="b" data-a="close">Cancel</button><button class="b" id="rs">Replace</button><button class="b p" id="ra">Add</button></div>`;
    $('#dlg').showModal();
    $('#ra').onclick = () => {
      put2({ ...old, ...n });
      $('#dlg').close();
      render();
      toast(`Added ${k} items.`, () => put2(old));
    };
    $('#rs').onclick = () => {
      put2(n);
      $('#dlg').close();
      render();
      toast('Backup restored.', () => put2(old));
    };
  });
  const A = {
    ...window.GA,
    async gsync() {
      if (!gLive()) {
        try {
          gTok = { t: await web.calendarPass(), x: Date.now() + 33e5 };
        } catch (e) {
          return (
            /closed-by-user|cancelled/.test(e.code) ||
            toast(
              /user-mismatch/.test(e.code)
                ? 'Choose the same Google account you use for the planner.'
                : /popup-blocked/.test(e.code)
                  ? 'Allow pop-ups for the planner, then try again.'
                  : /network/.test(e.code)
                    ? 'Connect to the internet first.'
                    : 'Could not connect to Google Calendar.',
            )
          );
        }
      }
      if (!get('gsync').on) put('gsync', { k: 'gsync', on: true });
      gRun();
    },
    goff() {
      gTok = null;
      gErr = '';
      gOffl = false;
      for (const g of all('gcal')) put(g.id, null);
      put('gsync', { k: 'gsync', on: false });
      render();
      toast('Disconnected. Events already in Google stay there.');
    },
    signin() {
      web
        .signIn()
        .catch(
          (e) =>
            /closed-by-user|cancelled/.test(e.code) ||
            toast(
              /network/.test(e.code)
                ? 'Connect to the internet to sign in.'
                : /operation-not-allowed|configuration-not-found/.test(e.code)
                  ? 'Google sign-in is not switched on in Firebase yet.'
                  : /unauthorized-domain/.test(e.code)
                    ? 'This web address is not on your Firebase list of allowed domains.'
                    : 'Could not sign in. Please try again.',
            ),
        );
    },
    async wipe(v, d, b) {
      if (!b.dataset.ok) {
        b.dataset.ok = 1;
        b.textContent = 'Tap again to delete everything for good';
        b.classList.add('p');
        return;
      }
      b.disabled = true;
      b.textContent = 'Deleting…';
      try {
        pend.clear();
        baseOf.clear();
        gTok = null;
        await web.deleteAll();
        location.reload();
      } catch (e) {
        b.disabled = false;
        delete b.dataset.ok;
        b.textContent = /closed-by-user|cancelled/.test(e.code)
          ? 'Delete my account and data'
          : 'Could not finish. Try again';
      }
    },
    out() {
      flush();
      web.signOut().then(
        () => location.reload(),
        () => toast('Some changes have not synced yet. Go online, then sign out.'),
      );
    },
    reload() {
      location.reload();
    },
    backup() {
      const f = `living-planner-${now}.json`,
        t = pack();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([t]));
      a.download = f;
      a.click();
    },
    restore() {
      pickF.click();
    },
    install() {
      const e = instEv;
      instEv = null;
      e?.prompt();
      instBtn();
    },
    tab(v) {
      tab = v;
      scrollTo({ top: Math.min(scrollY, $('#hero').offsetHeight - 26) });
      render();
    },
    hab: (v, d) => toggle(d.id),
    day(v) {
      cur = add(cur, +v);
      if (cur > now) cur = now;
      render();
    },
    jday(v) {
      cur = v;
      render();
      $('#main').scrollIntoView();
    },
    water(v) {
      setDay(cur, { w: Math.max(0, (day(cur).w || 0) + +v) });
      const g = $('.glass i'),
        h = g?.style.height;
      render();
      const n = $('.glass i');
      if (n && h) {
        const to = n.style.height;
        n.style.height = h;
        n.offsetHeight;
        n.style.height = to;
      }
    },
    mood(v) {
      setDay(cur, { mood: day(cur).mood === +v ? null : +v });
      render();
    },
    task(v, d) {
      const t = docs[d.id];
      put(d.id, { ...t, done: !t.done, ...(!t.done && t.date < now ? { date: now } : {}) });
      render();
    },
    step(v, d) {
      const g = JSON.parse(JSON.stringify(docs[d.id]));
      g.steps[v].d = !g.steps[v].d;
      put(d.id, g);
      render();
      if (g.steps.every((s) => s.d)) toast('Dream reached. Look how high it flew.');
    },
    add: (v, d) => fresh(d.k),
    addon: (v) => fresh('event', { date: v }),
    edit: (v, d) =>
      d.k == 'course' && sim
        ? toast('Keep or discard your what-if to edit a course.')
        : form(d.k, d.id, { ...docs[d.id] }),
    settings: () => ready && form('settings', 'settings', { cur: '$', glasses: 8, ...set() }),
    close: () => $('#dlg').close(),
    del() {
      const id = fm.id,
        o = docs[id],
        k = F[fm.k][0];
      $('#dlg').close();
      const mk = o.k == 'event' && o.gs,
        ids = () => ({ ...get('gdel', { ids: {} }).ids });
      put(id, null);
      if (mk) put('gdel', { k: 'gdel', ids: { ...ids(), [id]: 1 } });
      render();
      gSoon();
      toast(`Deleted ${k}.`, () => {
        if (mk) {
          const x = ids();
          delete x[id];
          put('gdel', { k: 'gdel', ids: x });
        }
        put(id, o);
        if (mk) {
          const { gs, ...r } = o;
          put(id, r);
        }
        gSoon();
      });
    },
    fset(v, d, b) {
      fm.v[d.n] = d.n == 'c' ? +v : v;
      b.parentNode.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
      b.classList.add('on');
    },
    fday(v, d, b) {
      const s = new Set(fm.v.days || []);
      s.has(+v) ? s.delete(+v) : s.add(+v);
      fm.v.days = [...s];
      b.classList.toggle('on');
      b.setAttribute('aria-pressed', s.has(+v));
    },
    mon(v) {
      if (tab == 'calendar' && week) {
        calDay = add(calDay, v * 7);
        cm = calDay.slice(0, 7);
      } else {
        const [y, m] = cm.split('-').map(Number);
        cm = ymd(new Date(y, m - 1 + +v, 1)).slice(0, 7);
        calDay = cm == now.slice(0, 7) ? now : cm + '-01';
      }
      render();
    },
    cday(v) {
      calDay = v;
      render();
    },
    week(v) {
      week = v == '1';
      render();
    },
    gotoday() {
      calDay = now;
      cm = now.slice(0, 7);
      render();
    },
    focus(v) {
      au = au || new (window.AudioContext || window.webkitAudioContext)();
      tmr = { m: +v, d: now, end: Date.now() + v * 60000 };
      keepT();
      render();
    },
    fstop() {
      tmr = null;
      keepT();
      render();
    },
    pick(v) {
      wn = $('#wn').value;
      pick.has(+v) ? pick.delete(+v) : pick.add(+v);
      render();
    },
    start() {
      wn = $('#wn').value.trim();
      const n = Date.now();
      [...pick]
        .sort((a, b) => a - b)
        .forEach((i, j) =>
          put('h' + uid() + j, {
            k: 'habit',
            t: SUG[i][0],
            i: SUG[i][1],
            c: SUG[i][2],
            days: [],
            from: now,
            n: n + j,
          }),
        );
      put('settings', { k: 'settings', ...set(), name: wn || 'friend', cur: '$', glasses: 8 });
      render();
      scrollTo({ top: 0, behavior: 'smooth' });
    },
    scenes() {
      if (!ready) return;
      const s = set().scene || 'auto';
      $('#dlg').innerHTML = `<h2>Pick your scene</h2><div class="scs">${Object.keys(SC)
        .map(
          (k) =>
            `<button data-a="scene" data-v="${k}" class="${s == k ? 'on' : ''}"><canvas data-s="${k}"></canvas>${SC[k]}</button>`,
        )
        .join(
          '',
        )}</div><div class="row sb" style="margin-top:16px"><button class="b ${s == 'auto' ? 'p' : ''}" data-a="scene" data-v="auto">Change with my day</button><button class="b" data-a="close">Close</button></div>`;
      $('#dlg').showModal();
      minis = [...document.querySelectorAll('[data-s]')].map((c) => {
        const m = new Scene(c, c.dataset.s);
        m.y0 = 0.3;
        m.items = C.slice(0, 4).map((c, i) => ({ id: '~' + i, c, done: 1 }));
        return m;
      });
    },
    scene(v) {
      put('settings', { k: 'settings', ...set(), scene: v });
      $('#dlg').close();
      render();
      scrollTo({ top: 0, behavior: 'smooth' });
    },
    uselocal: local,
    story() {
      si = 0;
      $('#story').hidden = false;
      document.body.style.overflow = 'hidden';
      show();
    },
    snext() {
      si++;
      show();
    },
    sprev() {
      si--;
      show();
    },
    sclose: shut,
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b) A[b.dataset.a]?.(b.dataset.v, b.dataset, b);
  });
  document.addEventListener('input', (e) => {
    const t = e.target,
      i = t.id;
    if (i == 'energy') {
      $('#eo').textContent = t.value + ' of 10';
    } else if (i == 'sleep') {
      const v = +t.value,
        a = Math.PI * (1 - v / 12);
      $('#so').textContent = v + ' hours';
      $('#st').textContent = v + 'h';
      $('#sa').setAttribute('stroke-dasharray', `${v || 0.001} 20`);
      $('#sm').setAttribute('cx', 120 + 100 * Math.cos(a));
      $('#sm').setAttribute('cy', 118 - 100 * Math.sin(a));
    } else if (/^j[xg]/.test(i))
      put('j_' + cur, {
        k: 'journal',
        date: cur,
        x: $('#jx').value,
        g: [0, 1, 2].map((n) => $('#jg' + n).value),
      });
    else if (i == 'jq') {
      q = t.value;
      $('#jl').innerHTML = pages(
        all('journal')
          .filter(
            (e) =>
              (e.x + ' ' + (e.g || []).join(' ')).trim() &&
              (e.x + ' ' + (e.g || []).join(' ')).toLowerCase().includes(q.toLowerCase()),
          )
          .sort((a, b) => b.date.localeCompare(a.date)),
      );
    } else if (i == 'wn') wn = t.value;
  });
  document.addEventListener('change', (e) => {
    if (e.target.id == 'energy') setDay(cur, { en: +e.target.value });
    if (e.target.id == 'sleep') setDay(cur, { sl: +e.target.value });
  });

  boot();
}
