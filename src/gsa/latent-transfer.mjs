import { diff, add, moves } from './observable-properties.mjs';
import { projectReference } from './reference-state.mjs';
import { equal } from './learn-motion.mjs';

// Bind before reading the final response. Keep the anchor fixed by the
// public initial ordering even when another anchor would score better.
export function frameOfReference(sizes, subject) {
  return Object.keys(sizes)
    .filter((k) => k !== subject)
    .sort((a, b) => sizes[b] - sizes[a])[0];
}
export function relative(actual, subject, anchor) {
  return actual?.[subject] && actual?.[anchor] ? diff(actual[subject], actual[anchor]) : null;
}
export function transport(law, initial, shift) {
  if (!initial || !shift) return null;
  return {
    fixed: projectReference(law, initial, shift),
    constant: initial,
    opposite: add(initial, shift),
    zero: [0, 0],
  };
}
export function testReference({ sizes, rows }, i, law, cold) {
  const r = rows[i],
    direct = rows[r.probe];
  const subjects = cold
    ? direct.A
      ? [direct.A.role]
      : []
    : Object.keys(sizes).filter((k) => moves(direct.actual?.[k]));
  return subjects.map((subject) => {
    const anchor = frameOfReference(sizes, subject);
    const shift = relative(r.actual, subject, anchor);
    const initial = cold ? direct.A.v : relative(direct.actual, subject, anchor);
    const forecast = transport(law, initial, shift);
    if (!forecast) return { lost: true };
    if (!moves(shift)) return { noContrast: true };
    const actual = relative(r.response, subject, anchor);
    if (!actual) return { lost: true };
    return {
      initial,
      shift,
      actual,
      forecast,
      hits: Object.fromEntries(Object.entries(forecast).map(([k, v]) => [k, equal(v, actual)])),
    };
  });
}
