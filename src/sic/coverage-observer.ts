import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import type { RelationFrame } from './relation-engine.ts';
import { reviewCoverage, type CoverageQuestion } from './coverage-reasoning.ts';

// A row of similar shapes supplies no mandate to complete it. A catalogue can
// suggest a finite domain. Calibration tells us how to read the border, not
// that the game's goal is to visit every member.
function catalogueQuestion(o: NativeObservation, frame: RelationFrame): CoverageQuestion[] {
  if (!frame.catalogue) return [];
  const { scene, border } = frame.catalogue;
  const members = scene.cards.map((card) => card.values.join(','));
  const scope = { reader: 'catalogue', domain: JSON.stringify(members), property: 'visited', at: frame.ref };
  const visited = new Set(scene.visited);
  return [
    {
      scope,
      now: o.revision,
      schema: {
        source: frame.ref,
        members,
        requirements: members.map((role) => ({
          role,
          origin: 'conjecture',
          source: frame.ref,
          due: o.revision,
        })),
      },
      witness: { ...scope, source: frame.ref, visibility: border == null ? 'partial' : 'covered' },
      observations: members.flatMap((role) => {
        if (!visited.has(role) && border == null) return [];
        return [{ role, source: frame.ref, status: visited.has(role) ? 'present' : 'absent' }];
      }),
    },
  ];
}

type Analysis = ReturnType<typeof reviewCoverage>;
export class CoverageObserver {
  private readings = 0;
  private counts = {
    geometricGaps: 0,
    matchingGroups: 0,
    C01: 0,
    C02: 0,
    both: 0,
    complete: 0,
    justified: 0,
    conjectures: 0,
    conditional: 0,
    functional: 0,
    testable: 0,
    unknown: 0,
  };
  private examples = new Map<string, Analysis>();
  private current?: Analysis;
  inspect() {
    return this.current && structuredClone(this.current);
  }
  observe(o: NativeObservation, frame: RelationFrame) {
    if (this.current?.at === frame.ref || frame.ref !== o.observation_ref) return;
    const questions = catalogueQuestion(o, frame);
    const trials = [frame.catalogue?.evaluation, frame.span?.evaluation, frame.peer?.evaluation].flatMap(
      (e) => (e?.selected ? [e.selected] : []),
    );
    // Check a conditional premise of an already described experiment, even
    // when no pair is visually similar. Its source is the earlier transition.
    for (const { trial } of trials) {
      const scope = {
        reader: 'selective-edit',
        domain: trial.fact.command,
        property: 'retained',
        at: frame.ref,
      };
      const role = JSON.stringify([trial.protect, trial.retained]);
      questions.push({
        scope,
        now: o.revision,
        schema: {
          source: trial.fact.before,
          members: [role],
          requirements: [{ role, origin: 'plan', source: trial.fact.before, due: o.revision }],
        },
        witness: { ...scope, source: frame.ref, visibility: 'covered' },
        observations: [
          {
            role,
            status: trial.fact.to[trial.protect] === trial.retained ? 'present' : 'absent',
            source: frame.ref,
          },
        ],
      });
    }
    const reading = reviewCoverage({
      at: frame.ref,
      marks: o.entities.map((e) => ({ subject: e.id, sign: e.signature, source: frame.ref })),
      questions,
      spaces: frame.gap ? [{ site: frame.gap.box.join(','), source: frame.ref }] : [],
    });
    this.current = reading;
    this.readings++;
    const c = this.counts;
    c.geometricGaps += reading.spaces.length;
    c.matchingGroups += reading.C01.length;
    c.C01 += Number(!!reading.C01.length);
    c.C02 += Number(!!reading.C02.length);
    c.both += Number(!!reading.C01.length && !!reading.C02.length);
    for (const q of reading.C02) {
      c.complete += Number(q.complete);
      for (const r of q.requirements) {
        c.justified += Number(r.supported);
        c.conjectures += Number(r.state === 'conjecture');
        c.conditional += Number(r.state === 'conditional-gap');
        c.functional += Number(r.state === 'functional-gap');
        c.unknown += Number(r.state === 'unknown');
      }
    }
    c.testable += new Set(trials.map((t) => t.edit.action)).size;
    // No unbounded history of scene snapshots. Keep one witness per pattern.
    const key = [+!!reading.C01.length, +!!reading.C02.length, +!!reading.spaces.length].join('');
    if (key !== '000' && !this.examples.has(key)) this.examples.set(key, reading);
  }
  report() {
    return {
      version: 'coverage-v1',
      readings: this.readings,
      counts: this.counts,
      examples: [...this.examples.values()],
    };
  }
}
