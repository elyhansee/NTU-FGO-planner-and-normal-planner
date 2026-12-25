import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = {};
await import('../public/gcal.js');
const { gid, toG, fromG, norm } = window.GCal._;

test('event ids are stable and use only characters Google allows', () => {
  assert.equal(gid('eabc123'), gid('eabc123'));
  assert.notEqual(gid('e1'), gid('e2'));
  assert.match(gid('eabc123'), /^[a-v0-9]{5,1024}$/);
});

const cases = {
  timed: { t: 'Dinner', date: '2026-12-25', at: '19:00', to: '21:00' },
  'no end time': { t: 'Call', date: '2026-12-25', at: '09:30' },
  'past midnight': { t: 'Party', date: '2026-12-31', at: '23:30' },
  'all day': { t: 'Holiday', date: '2026-12-31' },
  weekly: { t: 'Climbing', date: '2026-12-23', at: '18:30', to: '20:00', rep: 'weekly' },
};
for (const [name, event] of Object.entries(cases)) {
  test(`${name} events survive the trip to Google and back`, () => {
    const g = toG('e1', event);
    // Google returns times with an offset
    for (const end of [g.start, g.end]) if (end.dateTime) end.dateTime = new Date(end.dateTime).toISOString();
    assert.deepEqual(fromG(g), norm(event));
  });
}
