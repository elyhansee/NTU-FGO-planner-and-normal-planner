// Two-way Google Calendar sync. Planner events are copied to the main Google calendar and followed both ways;
// events made in Google are shown in the planner and stay editable only in Google.
{
  const API = 'https://www.googleapis.com/calendar/v3/',
    pad = (n) => String(n).padStart(2, '0');
  const next = (s, n) => {
    const [a, b, c] = s.split('-').map(Number),
      d = new Date(Date.UTC(a, b - 1, c + n));
    return d.toISOString().slice(0, 10);
  };
  const gid = (id) =>
    '1b' + [...new TextEncoder().encode(id)].map((b) => b.toString(16).padStart(2, '0')).join(''); // same id every time, so nothing is ever added twice
  const plus = (t, m) => {
    const [h, i] = t.split(':').map(Number),
      v = (h * 60 + i + m) % 1440;
    return pad(Math.floor(v / 60)) + ':' + pad(v % 60);
  };
  const norm = (e) => [e.t || '', e.date, e.at || '', e.at ? e.to || plus(e.at, 60) : '', e.rep || ''],
    key = (a) => JSON.stringify(a);
  const wall = (x) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: x.timeZone || undefined,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(new Date(x.dateTime))
        .map((p) => [p.type, p.value]),
    );
    return [`${p.year}-${p.month}-${p.day}`, `${p.hour}:${p.minute}`];
  };
  const RULE = { weekly: 'RRULE:FREQ=WEEKLY', yearly: 'RRULE:FREQ=YEARLY' };
  function toG(id, e) {
    const [t, date, at, to, rep] = norm(e),
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return {
      id: gid(id),
      summary: t,
      status: 'confirmed',
      start: at ? { dateTime: `${date}T${at}:00`, timeZone: tz } : { date },
      end: at
        ? { dateTime: `${to < at ? next(date, 1) : date}T${to}:00`, timeZone: tz }
        : { date: next(date, 1) },
      recurrence: rep ? [RULE[rep]] : [],
      extendedProperties: { private: { app: 'living-planner', planner: id } },
    };
  }
  function fromG(g) {
    const r = (g.recurrence || []).filter((x) => /^RRULE/.test(x)),
      f = r[0] ? /^RRULE:(?:WKST=\w\w;)?FREQ=(WEEKLY|YEARLY)(?:;WKST=\w\w)?$/.exec(r[0]) : null,
      rep = !r.length ? '' : f ? f[1].toLowerCase() : '?';
    if (g.start.date) return [g.summary || '', g.start.date, '', '', rep];
    const [d, a] = wall(g.start),
      [, b] = wall({ ...g.end, timeZone: g.end.timeZone || g.start.timeZone });
    return [g.summary || '', d, a, b, rep];
  }
  async function call(token, path, method = 'GET', body) {
    const r = await fetch(API + path, {
      method,
      headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body && JSON.stringify(body),
    });
    if (r.status == 204) return {};
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = Error(j.error?.message || 'Google error ' + r.status);
      e.status = r.status;
      e.off = /accessNotConfigured|SERVICE_DISABLED|has not been used/.test(JSON.stringify(j));
      e.scope = /insufficient/i.test(JSON.stringify(j));
      throw e;
    }
    return j;
  }
  async function list(token, cal, q) {
    let out = [],
      p = '';
    do {
      const j = await call(
        token,
        `calendars/${encodeURIComponent(cal)}/events?${new URLSearchParams({ maxResults: '2500', ...q, ...(p ? { pageToken: p } : {}) })}`,
      );
      out.push(...(j.items || []));
      p = j.nextPageToken;
    } while (p);
    return out;
  }
  // D(): the current planner items. put(id,value|null) saves one.
  async function sync({ token, D, put, today }) {
    const n = { cut: 0, sent: 0, got: 0, gone: 0, google: 0 },
      P = 'calendars/primary/events/',
      live = (id) => D()[id];
    const theirs = new Map(
      (await list(token, 'primary', { privateExtendedProperty: 'app=living-planner' })).map((g) => [g.id, g]),
    );
    // deletions made in the planner
    for (const id of Object.keys(D().gdel?.ids || {})) {
      if (!live(id)) {
        await call(token, P + gid(id), 'DELETE').catch((e) => {
          if (e.status != 404 && e.status != 410) throw e;
        });
        theirs.delete(gid(id));
        n.cut++;
      }
      const ids = { ...D().gdel?.ids };
      delete ids[id];
      put('gdel', { k: 'gdel', ids });
    }
    for (const [id, e] of Object.entries(D())) {
      if (e.k != 'event') continue;
      const G = gid(id),
        mine = norm(e),
        mk = key(mine);
      let g = theirs.get(G);
      if (!g && e.gs) {
        g = await call(token, P + G).catch((x) => {
          if (x.status == 404 || x.status == 410) return { status: 'cancelled' };
          throw x;
        });
      }
      const changed = mk !== e.gs,
        push = async () => {
          const b = toG(id, e);
          if (g && g.status) await call(token, P + G, 'PATCH', b);
          else
            await call(token, 'calendars/primary/events', 'POST', b).catch((x) => {
              if (x.status == 409) return call(token, P + G, 'PATCH', b);
              throw x;
            });
          n.sent++;
          if (live(id)) put(id, { ...live(id), gs: mk });
        };
      if (!g) {
        await push();
        continue;
      }
      if (g.status == 'cancelled') {
        if (changed) await push();
        else if (live(id) && key(norm(live(id))) === e.gs) {
          put(id, null);
          n.gone++;
        }
        continue;
      }
      const r = fromG(g),
        rk = key(r);
      if (changed && rk !== mk) {
        await push();
        continue;
      }
      if (rk === mk) {
        if (changed && live(id)) put(id, { ...live(id), gs: mk });
        continue;
      }
      if (r[4] != '?' && live(id) && key(norm(live(id))) === mk) {
        put(id, { ...live(id), t: r[0], date: r[1], at: r[2], to: r[3], rep: r[4], gs: rk });
        n.got++;
      }
    }
    // everything else in Google: one month back, a year ahead
    let cals = [{ id: 'primary' }];
    try {
      cals = ((await call(token, 'users/me/calendarList?maxResults=250')).items || []).filter(
        (c) => c.selected || c.primary,
      );
    } catch (e) {
      if (e.status != 403) throw e;
    }
    const from = next(today, -31),
      to = next(today, 366),
      m = {},
      seen = new Set();
    for (const c of cals) {
      let L;
      try {
        L = await list(token, c.id, {
          singleEvents: 'true',
          timeMin: from + 'T00:00:00Z',
          timeMax: to + 'T00:00:00Z',
        });
      } catch (e) {
        if (c.id != 'primary' && !c.primary && (e.status == 403 || e.status == 404)) continue;
        throw e;
      }
      for (const g of L) {
        const pid = g.extendedProperties?.private?.planner;
        if (
          g.status == 'cancelled' ||
          !g.start ||
          (pid && live(pid)) ||
          g.attendees?.find((a) => a.self)?.responseStatus == 'declined' ||
          seen.has(g.id)
        )
          continue;
        seen.add(g.id);
        const s = g.start.date || g.start.dateTime,
          k = 'g_' + s.slice(0, 7);
        (m[k] = m[k] || []).push({
          i: g.id,
          t: (g.summary || 'Busy').slice(0, 200),
          s,
          e: g.end?.date || g.end?.dateTime || s,
          l: /^https:\/\//.test(g.htmlLink || '') ? g.htmlLink : '',
        });
        n.google++;
      }
    }
    for (const k of Object.keys(m))
      m[k].sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : a.i < b.i ? -1 : 1));
    for (const k of new Set([...Object.keys(m), ...Object.keys(D()).filter((k) => D()[k].k == 'gcal')])) {
      const v = m[k] && { k: 'gcal', ev: m[k] };
      if (JSON.stringify(v?.ev) !== JSON.stringify(D()[k]?.ev)) put(k, v || null);
    }
    return n;
  }
  window.GCal = { sync, _: { gid, toG, fromG, norm } };
}
