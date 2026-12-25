// Only the fields that changed, so two devices editing different days or habits never overwrite each other.
const obj = (v) => v && typeof v == 'object' && !Array.isArray(v);
export function diff(a, b, del) {
  const o = {};
  let n = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(k in b)) {
      o[k] = del();
      n++;
    } else if (!(k in a)) {
      o[k] = b[k];
      n++;
    } else if (obj(a[k]) && obj(b[k])) {
      const c = diff(a[k], b[k], del);
      if (c) {
        o[k] = c;
        n++;
      }
    } else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) {
      o[k] = b[k];
      n++;
    }
  }
  return n ? o : null;
}
