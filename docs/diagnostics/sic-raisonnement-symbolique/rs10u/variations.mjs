// Perturb the actual evidence in the recorded decisions. No game is opened.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { observedTrack } from '../../../../src/sic/inner-voice-windows.ts';
import { recallTrack } from '../../../../src/sic/marker-arrival.ts';
import { reconsiderCadence } from '../../../../src/sic/inner-voice-cadence.ts';
const take = (code) =>
  JSON.parse(gunzipSync(readFileSync(new URL(code + '.json.gz', import.meta.url))))[0].sample;
const sign = take('SIGN'),
  cycle = sign.state.patrol.cycle;
const track = cycle.positions.map((p) => p.join(','));
const cadence = observedTrack([...track, ...track], cycle.cadence.question.source, track.length);
const moved = cycle.positions.map(([x, y]) => [2 * y + 1, 2 * x - 4]);
const measure = (positions, visible = true) =>
  recallTrack({ ...cycle, cadence, positions }, sign.at, visible);
const q = take('SMLP').state.timing.cadence;
const terms = q.evidence[0].terms;
const binding = {
  unit: 'animation',
  learned: terms.slice(1, 3),
  present: ['at/x', 'advance/x'],
  scope: 'same',
  currentScope: 'same',
  rebound: true,
};
function alter(edit, changes = {}) {
  const copy = structuredClone(q);
  edit?.(copy.evidence);
  return !!reconsiderCadence(q.source, copy, { ...binding, ...changes });
}
const report = {
  SIGN: {
    observed: !!measure(cycle.positions),
    changedCoordinates: measure(moved)?.question?.forecasts,
    occluded: !!measure(moved, false),
    changedRevisit: !!measure(moved.map((p, i) => (i === 1 ? [0, 0] : p))),
    future: !!recallTrack({ ...cycle, cadence }, sign.at.replace(/revision:\d+/, 'revision:1'), true),
  },
  SMLP: {
    renamed: alter(),
    missing: alter((e) => e.pop()),
    duplicated: alter((e) => (e[1] = e[0])),
    overlapping: alter((e) => (e[1].terms[4] = '2-5')),
    differentSubject: alter((e) => (e[1].terms[1] = 'other')),
    wrongUnit: alter(null, { unit: 'command' }),
    wrongScope: alter(null, { currentScope: 'other' }),
    contradictory: alter((e) => (e[1].terms[3] = '4')),
    changedDelay: alter((e) => e[1].terms.splice(3, 2, '4', '3-7')),
  },
};
console.log(report);
writeFileSync(new URL('variations.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
