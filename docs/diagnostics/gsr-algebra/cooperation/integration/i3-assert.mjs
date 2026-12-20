// Portable subset used exclusively by the finite historical programs.
// Reject unsupported deep comparisons instead of silently weakening an assertion.
function check(ok, why = 'Assertion failed') {
  if (!ok) throw new Error(String(why));
}
const equal = (a, b) => {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  } else for (const o of [a, b]) check(Object.getPrototypeOf(o) === Object.prototype);
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );
};
export default Object.assign(check, {
  equal: (a, b, why) => check(Object.is(a, b), why),
  deepEqual: (a, b, why) => check(equal(a, b), why),
  fail: (why) => check(false, why),
  throws(fn, pattern) {
    try {
      fn();
    } catch (e) {
      check(pattern instanceof RegExp && pattern.test(String(e)));
      return;
    }
    check(false, 'Expected exception');
  },
});
