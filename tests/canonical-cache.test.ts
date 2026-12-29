import assert from 'node:assert/strict';
import test from 'node:test';
import { assertUnicode, canonical, compareUnicode, immutableJson, immutableJsonArray, immutableJsonRecord, updateImmutableJsonRecord } from '../src/logos-engine/canonical.ts';
import { digest, isOwnedImmutableJson } from '../src/logos-engine/canonical.ts';
import { ShardedWeakSet } from '../src/logos-engine/sharded-weak-set.ts';

test('Publication ownership stays local to the exact frozen containers', () => {
  const input = { items: [1, 2] };
  const value = immutableJson(input);
  for (const item of [value, value.items]) {
    assert.ok(Object.isFrozen(item));
    assert.ok(isOwnedImmutableJson(item));
    assert.equal(isOwnedImmutableJson(new Proxy(item, {})), false);
    assert.equal(isOwnedImmutableJson(Object.create(item)), false);
    assert.equal(isOwnedImmutableJson(Object.freeze(structuredClone(item))), false);
    assert.deepEqual(Reflect.ownKeys(item), Reflect.ownKeys(structuredClone(item)));
  }
  assert.equal(isOwnedImmutableJson(input), false);
  assert.equal(isOwnedImmutableJson(input.items), false);
  assert.equal(Object.getPrototypeOf(value), Object.prototype);
  assert.equal(Object.getPrototypeOf(value.items), Array.prototype);
  assert.equal(canonical(value), canonical(input));
});

test('weak identity shards still recognize live objects from every earlier generation', () => {
  const owned = new ShardedWeakSet(2);
  const values = Array.from({ length: 17 }, (_, index) => Object.freeze({ index }));
  values.forEach(value => owned.add(value));
  for (const value of [...values].reverse()) {
    assert.equal(owned.has(value), true);
    assert.equal(owned.has(Object.freeze({ ...value })), false);
  }
});

test('constructed containers preserve canonical bytes, ownership and closed child identities', () => {
  const child = immutableJson({ retained: [1, true, null, 'é𝄞'] });
  const array = immutableJsonArray([child, 2]);
  const record = immutableJsonRecord([['\u{10000}', array], ['\ue000', child], ['__proto__', false]]);
  const expected = immutableJson(Object.fromEntries([['\u{10000}', [child, 2]], ['\ue000', child], ['__proto__', false]]));
  assert.equal(canonical(record), canonical(expected));
  assert.equal(immutableJson(record), record);
  assert.equal(array[0], child);
  assert.equal(record['\ue000'], child);
  assert.ok(Object.isFrozen(array)); assert.ok(Object.isFrozen(record));
  assert.throws(() => { (array as unknown[])[0] = null; }, TypeError);
});

test('constructed containers cannot certify foreign objects or invalid scalar children', () => {
  for (const value of [{ mutable: true }, Object.freeze({ frozen: true }), [], undefined, Infinity, '\ud800']) {
    assert.throws(() => immutableJsonArray([value as never]), TypeError);
    assert.throws(() => immutableJsonRecord([['value', value as never]]), TypeError);
  }
  assert.throws(() => immutableJsonRecord([['\udfff', true]]), TypeError);
  assert.throws(() => immutableJsonRecord([['same', true], ['same', false]]), /Duplicate/);
  // Ingress still preserves finite metadata numbers; canonical hashing retains
  // its separate portable-number restriction.
  assert.throws(() => canonical(immutableJsonArray([0.5])), /Portable/);
});

test('Unicode validation reuse keeps exact strings and rejects malformed surrogates after cache turnover', () => {
  const valid = 'é𝄞\u0000終';
  const invalid = [valid + '\ud800', '\udfff' + valid, '\ud800a', '\ud800\ud800', '\udfff\udfff'];
  for (const value of ['', 'ASCII', valid, valid.repeat(100)]) {
    assert.doesNotThrow(() => assertUnicode(value));
    assert.doesNotThrow(() => assertUnicode(value));
  }
  for (const value of invalid) assert.throws(() => assertUnicode(value), /Lone Unicode surrogate/);
  for (let index = 0; index < 5000; index++) assertUnicode(`entry-${index}-終`);
  for (const value of invalid) {
    assert.throws(() => assertUnicode(value), /Lone Unicode surrogate/);
    assert.throws(() => immutableJson({ value }), /Lone Unicode surrogate/);
  }
  assert.equal(canonical(valid), JSON.stringify(valid));
});

test('canonical reuse sees changed mutable descendants of shallowly frozen parents', () => {
  const member = { count: 1 }, shallow = Object.freeze({ member });
  assert.equal(canonical(shallow), '{"member":{"count":1}}');
  member.count = 2;
  assert.equal(canonical(shallow), '{"member":{"count":2}}');
  Object.freeze(member);
  assert.equal(canonical(shallow), '{"member":{"count":2}}');
  assert.equal(canonical(shallow), '{"member":{"count":2}}');
});

test('cached immutable subtrees still count toward the full structural size limit', () => {
  const block = immutableJson(Array<number>(1000).fill(7));
  canonical(block);
  assert.doesNotThrow(() => canonical(Array(999).fill(block)));
  assert.throws(() => canonical(Array(1000).fill(block)), /size\/nesting/);
});

test('cached immutable subtrees retain their actual nesting depth', () => {
  let subtree: any = 1;
  for (let depth = 0; depth < 128; depth++) subtree = Object.freeze([subtree]);
  assert.doesNotThrow(() => canonical(subtree));
  assert.throws(() => canonical(Object.freeze([subtree])), /size\/nesting/);
  assert.doesNotThrow(() => canonical({ small: immutableJson([1, 2]) }));
});

test('dense canonical integer rows retain exact bytes and the same nesting limit', () => {
  const numbers = Array.from({ length: 64 }, (_, index) => Number.MIN_SAFE_INTEGER + index);
  const row = immutableJson(numbers);
  assert.equal(canonical(row), JSON.stringify(numbers));
  assert.equal(canonical(row), canonical(numbers));
  let nested: unknown = row;
  for (let depth = 0; depth < 127; depth++) nested = immutableJson([nested]);
  assert.doesNotThrow(() => canonical(nested));
  assert.throws(() => canonical(immutableJson([nested])), /size\/nesting/);
});

test('closed JSON replacements keep member order and literal prototype-like keys', () => {
  const base = immutableJsonRecord([['é', 1], ['10', 2], ['2', 3], ['__proto__', 4], ['a', 5]]);
  const replacements = new Map([['__proto__', 6], ['2', 7], ['é', null]]);
  const changed = updateImmutableJsonRecord(base, replacements);
  assert.deepEqual(Object.keys(changed), Object.keys(base));
  assert.equal(Object.getPrototypeOf(changed), Object.prototype);
  assert.equal(changed.__proto__, 6);
  assert.equal(changed['é'], null);
  assert.equal(base.__proto__, 4);
  assert.equal(canonical(changed), canonical(Object.fromEntries([...Object.entries(base), ...replacements])));
});

test('cached scalars and tree encodings preserve Python Unicode code-point order', () => {
  const names = ['10', '2', '0', '', '__proto__', 'a', 'z', 'é', '漢', '\ue000', '\u{10000}', '\u{1f600}', 'a\u{10000}', 'a\ue000'];
  const expected = [...names].sort((a, b) => {
    const x = [...a].map(c => c.codePointAt(0)!), y = [...b].map(c => c.codePointAt(0)!);
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
    return x.length - y.length;
  });
  assert.deepEqual([...names].sort(compareUnicode), expected);
  const value = immutableJson(Object.fromEntries(names.map((name, index) => [name, index])));
  assert.equal(canonical(value), canonical(structuredClone(value)));
  assert.equal(canonical(value), canonical(value));
  assert.ok(canonical(value).startsWith('{"":3,"0":2,"10":0,"2":1,"__proto__":4'));
});

test('owned JSON still rejects non-portable numbers and counts the full depth of shared branches', () => {
  for (const value of [-0, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => canonical(immutableJson({ nested: [value] })), /safe integers/);
  }
  let wrapped: unknown = 1;
  for (let depth = 0; depth < 128; depth++) wrapped = immutableJson([wrapped]);
  const tooDeep = immutableJson([wrapped]);
  assert.throws(() => canonical(tooDeep), /size\/nesting/);
  assert.doesNotThrow(() => canonical(wrapped));
  assert.throws(() => canonical(tooDeep), /size\/nesting/);
});

test('frozen accessor objects, symbols and sparse arrays are never cached as valid JSON', () => {
  let calls = 0;
  const accessor = Object.freeze({ get field() { calls++; return 1; } });
  for (const input of [accessor, Object.freeze({ [Symbol('secret')]: 1 }), Object.freeze([, 1])]) {
    assert.throws(() => canonical(input)); assert.throws(() => canonical(input));
  }
  assert.equal(calls, 0);
});

test('new canonical encodings reuse validated ingress properties without repeating descriptor acquisition', context => {
  const raw = { '\u{10000}': [{ count: 7, label: 'observed' }, { count: 8, label: 'retained' }], '\ue000': [true, null] };
  const owned = immutableJson(raw);
  const trusted = new Set<object>();
  const collect = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    trusted.add(value); for (const child of Object.values(value)) collect(child);
  };
  collect(owned);
  let trustedDescriptors = 0, externalDescriptors = 0;
  const original = Object.getOwnPropertyDescriptor;
  context.mock.method(Object, 'getOwnPropertyDescriptor', (value: object, key: PropertyKey) => {
    if (trusted.has(value)) trustedDescriptors++; else externalDescriptors++;
    return original(value, key);
  });
  // owned is newly created and has never entered the canonical text cache.
  assert.equal(canonical(owned), canonical(raw));
  assert.equal(trustedDescriptors, 0, 'Only this private, already validated ingress identity may skip descriptors');
  assert.ok(externalDescriptors > 0, 'Caller-created objects still acquire their own property descriptors');
  assert.ok([...trusted].every(value => Object.isFrozen(value)));
});

test('foreign frozen trees and mutable descendants are not promoted to trusted ingress identities', context => {
  const member = { value: 1 }, shallow = Object.freeze({ member });
  const foreignMember = Object.freeze({ value: 2 }), foreign = Object.freeze([foreignMember]);
  const watched = new Set<object>([shallow, member, foreign, foreignMember]);
  const seen = new Set<object>(), original = Object.getOwnPropertyDescriptor;
  context.mock.method(Object, 'getOwnPropertyDescriptor', (value: object, key: PropertyKey) => {
    if (watched.has(value)) seen.add(value);
    return original(value, key);
  });
  assert.equal(canonical(shallow), '{"member":{"value":1}}');
  assert.equal(canonical(foreign), '[{"value":2}]');
  assert.deepEqual(seen, watched);
  let reads = 0;
  Object.defineProperty(member, 'value', { enumerable: true, get: () => { reads++; return 3; } });
  assert.throws(() => canonical(shallow), /enumerable data properties/);
  assert.equal(reads, 0, 'A shallow freeze cannot authorize invoking a changed accessor');
});

test('trusted ingress preserves metadata numbers but canonical still enforces the portable scalar domain', () => {
  for (const value of [0.5, -0, Number.MAX_SAFE_INTEGER + 1]) {
    const owned = immutableJson({ nested: [value] });
    assert.ok(Object.is(owned.nested[0], value));
    for (let attempt = 0; attempt < 2; attempt++) {
      assert.throws(() => canonical(owned), /safe integers, without negative zero/);
    }
  }
  const raw = Object.assign(Object.create(null), { '10': 1, '2': 2, '\u{10000}': 3, '\ue000': 4 });
  Object.defineProperty(raw, '__proto__', { value: { witnessed: true }, enumerable: true });
  const owned = immutableJson(raw);
  assert.equal(Object.getPrototypeOf(owned), Object.prototype);
  assert.equal(canonical(owned), canonical(raw));
  assert.equal(canonical(owned), '{"10":1,"2":2,"__proto__":{"witnessed":true},"":4,"𐀀":3}');
});

test('property snapshots precede child traversal even when a child changes its parent', () => {
  for (const read of [immutableJson, canonical]) {
    const parent: Record<string, unknown> = {};
    parent.first = new Proxy({ count: 1 }, {
      getPrototypeOf(target) { parent.last = 9; return Reflect.getPrototypeOf(target); },
    });
    parent.last = 2;
    const result = read(parent);
    assert.equal(parent.last, 9, 'The child boundary actually exercised the mutation');
    assert.deepEqual(typeof result === 'string' ? JSON.parse(result) : result, { first: { count: 1 }, last: 2 });
  }
});

test('direct descriptor snapshots retain rejection of hidden members and decorated array domains', () => {
  let getterCalls = 0;
  const hidden = Object.defineProperty({ visible: 1 }, 'hidden', { value: 2 });
  const hiddenSymbol = Object.defineProperty({}, Symbol('hidden'), { value: 1 });
  const invalidKey = { '\ud800': 1 };
  const arrayAccessor = Object.defineProperty([1, 2], '1', { enumerable: true, get() { getterCalls++; return 2; } });
  const decorated = Object.assign([1], { extra: 2 });
  const hiddenArrayMember = Object.defineProperty([1], 'extra', { value: 2 });
  for (const value of [hidden, hiddenSymbol, invalidKey, arrayAccessor, decorated, hiddenArrayMember, [, 2], [1, ,]]) {
    assert.throws(() => immutableJson(value));
    assert.throws(() => canonical(value));
  }
  assert.equal(getterCalls, 0);
});

test('proxy array snapshots keep descriptor order while normalizing numeric property order', () => {
  for (const read of [immutableJson, canonical]) {
    const target = [1, 2], descriptors: PropertyKey[] = [];
    const input = new Proxy(target, {
      ownKeys() { return ['length', '1', '0']; },
      getOwnPropertyDescriptor(array, key) {
        descriptors.push(key);
        if (key === 'length') array[0] = 7;
        return Reflect.getOwnPropertyDescriptor(array, key);
      },
    });
    const result = read(input);
    assert.deepEqual(typeof result === 'string' ? JSON.parse(result) : result, [7, 2]);
    assert.deepEqual(descriptors, ['length', '1', '0']);
  }
});

test('evicted historical encodings preserve canonical bytes, hashes and warmed structural limits', async () => {
  const first = immutableJson({ '\u{10000}': [1, true], '\ue000': { revision: 1, text: 'retained evidence' } });
  const expected = canonical(first), hash = await digest(first), retained: unknown[] = [];
  // Keep keys live, as the revision journal does. Weak references alone cannot
  // release these cached strings; this crosses both configured cache bounds.
  for (let i = 0; i < 4200; i++) {
    const value = immutableJson({ index: i, text: String(i).padStart(6, '0') + 'é'.repeat(2200) });
    retained.push(value); canonical(value);
  }
  assert.equal(retained.length, 4200);
  assert.equal(canonical(first), expected); assert.equal(await digest(first), hash);
  const block = immutableJson(Array<number>(1000).fill(7)); canonical(block);
  assert.throws(() => canonical(Array(1000).fill(block)), /size\/nesting/);
  let subtree: any = 1;
  for (let depth = 0; depth < 128; depth++) subtree = Object.freeze([subtree]);
  canonical(subtree); assert.throws(() => canonical(Object.freeze([subtree])), /size\/nesting/);
});
