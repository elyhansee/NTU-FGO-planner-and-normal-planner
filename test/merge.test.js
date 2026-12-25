import test from 'node:test';
import assert from 'node:assert/strict';
import { diff } from '../src/diff.js';

const DEL = Symbol('delete');
const isMap = v => v && typeof v === 'object' && !Array.isArray(v);
// what Firestore does with set(..., { merge: true })
const merge = (doc, change) => {
  const out = { ...doc };
  for (const k in change) {
    if (change[k] === DEL) delete out[k];
    else out[k] = isMap(change[k]) && isMap(out[k]) ? merge(out[k], change[k]) : change[k];
  }
  return out;
};
const change = (a, b) => diff(a, b, () => DEL);

test('an unchanged document writes nothing', () => {
  assert.equal(change({ a: 1, b: { c: [1, 2] } }, { a: 1, b: { c: [1, 2] } }), null);
});

test('two devices can edit the same day offline and both edits survive', () => {
  const base = { d: { 25: { done: { stretch: 1, read: 1 }, water: 2 } } };
  const laptop = { d: { 25: { done: { stretch: 1, read: 1 }, water: 3 } } };
  const phone = { d: { 25: { done: { stretch: 1 }, water: 2 }, 26: { water: 1 } } };
  const result = merge(merge(base, change(base, laptop)), change(base, phone));
  assert.deepEqual(result, { d: { 25: { done: { stretch: 1 }, water: 3 }, 26: { water: 1 } } });
});

test('two devices can both create the first entry of a month', () => {
  const a = { d: { 1: { done: { stretch: 1 } } } }, b = { d: { 1: { done: { read: 1 } } } };
  assert.deepEqual(merge(merge({}, change({}, a)), change({}, b)), { d: { 1: { done: { stretch: 1, read: 1 } } } });
});
