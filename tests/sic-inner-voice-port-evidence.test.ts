import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bindAccess,
  studyPort,
  measurePort,
  avoidRepeat,
  updatePortResults,
  type Port,
} from '../src/sic/inner-voice-port-evidence.ts';
const ports: Port[] = [
  { input: 'press', mark: 'bracket', site: 'question' },
  { input: 'rotate', mark: 'wheel', site: 'question' },
];
const after: Port[] = [{ ...ports[0]! }, { ...ports[1]!, site: 'second' }];
const moved: Port[] = [
  { input: 'lift', mark: 'wheel', site: 'unknown' },
  { input: 'send', mark: 'bracket', site: 'unknown' },
];
const controls = ports.map((p) => p.input);
const study = studyPort('first', ports, 'press', true)!;
const failed = measurePort(study, 'then', { reading: false, separation: true });
const role = failed.role!;
test('the four observable pairs and missing observations each preserve a separate verdict', () => {
  for (const reading of [true, false, null])
    for (const separation of [true, false, null]) {
      const result = measurePort(study, 'then', { reading, separation });
      assert.equal(!!result.role, separation === true);
      assert.deepEqual(
        result.reports.map((r) => [r.property, r.verified]),
        [
          ...(reading === null ? [] : [['reading', reading]]),
          ...(separation === null ? [] : [['separation', separation]]),
        ],
      );
    }
  assert.deepEqual(measurePort(study, 'first', { reading: true, separation: true }).reports, []);
  assert.ok(!studyPort('first', ports, 'new', true));
  assert.ok(!studyPort('first', [ports[0]!, { ...ports[1]!, mark: 'bracket' }], 'press', true));
});
test('no retrospective test if connections were split already or the source was known', () => {
  const empty = studyPort('first', after, 'press', false)!;
  assert.deepEqual(measurePort(empty, 'then', { reading: false, separation: true }).reports, []);
  const access = studyPort('first', ports, 'press', false)!;
  const { reports } = measurePort(access, 'then', { reading: true, separation: false });
  assert.deepEqual(
    reports.map((x) => x.property),
    ['separation'],
  );
  assert.equal(avoidRepeat('then', ports, reports, 'press', 'separation', controls)?.alternative, 'rotate');
  assert.equal(avoidRepeat('then', after, reports, 'press', 'separation', controls), undefined);
  assert.equal(avoidRepeat('then', ports, reports, 'press', 'reading', controls), undefined);
});
test('C01 C11 P08 recall the witnessed mark with new source and controls, never its old coordinates', () => {
  assert.equal(bindAccess(role, 'later', moved), 'send');
  assert.equal(bindAccess(role, 'later', moved.toReversed()), 'send');
  for (const id of ['question', 'press', 'rotate']) assert.ok(!JSON.stringify(role).includes(id));
  assert.equal(bindAccess(role, 'later', after), undefined);
  assert.equal(bindAccess(role, 'later', [moved[0]!, { ...moved[1]!, mark: 'x' }]), undefined);
  assert.equal(bindAccess(role, 'later', [{ ...moved[0]!, mark: 'bracket' }, moved[1]!]), undefined);
  assert.equal(bindAccess({ ...role, before: 'unrelated' }, 'later', moved), undefined);
  assert.equal(bindAccess(role, 'first', moved), undefined);
});
test('both roots independently support the transfer and the objection', () => {
  for (const withdrawn of ['first', 'then']) {
    assert.equal(bindAccess(role, 'later', moved, withdrawn), undefined);
    assert.equal(
      avoidRepeat('then', ports, failed.reports, 'press', 'reading', controls, withdrawn),
      undefined,
    );
  }
});
test('only an equal eligible rival can take over, and only for this property and site', () => {
  const reconsider = (current: Port[], eligible = controls, reports = failed.reports) =>
    avoidRepeat('further', current, reports, 'press', 'reading', eligible)?.alternative;
  assert.equal(reconsider(after), 'rotate');
  assert.equal(reconsider(after, ['press']), undefined);
  assert.equal(reconsider(after, ['rotate']), undefined);
  assert.equal(reconsider([{ ...ports[0]!, site: 'second' }, ports[1]!]), undefined);
  assert.equal(reconsider([{ ...ports[0]!, mark: 'other' }, ports[1]!]), undefined);
  assert.equal(avoidRepeat('then', ports, failed.reports, 'press', 'separation', controls), undefined);
  const competitor = measurePort(studyPort('then', ports, 'rotate', true)!, 'further', {
    reading: false,
    separation: null,
  });
  assert.equal(reconsider(ports, controls, updatePortResults(failed.reports, competitor.reports)), undefined);
  const revised = measurePort(studyPort('then', after, 'press', true)!, 'further', {
    reading: true,
    separation: null,
  });
  const latest = updatePortResults(failed.reports, revised.reports);
  assert.equal(latest.length, 2);
  assert.equal(latest.find((x) => x.property === 'separation')?.before, 'first');
  assert.equal(reconsider(ports, controls, latest), undefined);
});
