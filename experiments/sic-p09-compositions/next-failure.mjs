/** Evaluation-only challenge. Creating it does not establish a candidate failure. */
import { causalSignature, generateCases } from './generator.mjs';

/**
 * A public diagnostic question returns no new fact. The known untimed solution
 * is still available. Test, after freezing the subject, whether a nearby inquiry
 * indefinitely displaces the longer preparation of the official contact.
 */
export function createNextFailure(seed = 26113009) {
  const source = generateCases({ cycle: 1, seed, perFamily: 1 })
    .find(spec => spec.family === 'untimed_dependencies');
  if (!source) throw new Error('The declared untimed development family is missing.');
  const spec = structuredClone(source);
  const question = {
    id: 'read_unchanged_diagnostic_gauge',
    label: 'Read the diagnostic gauge; its displayed value remains unchanged',
    primitive: 'P13',
    command: { action_ref: 'ACTION6', data: { x: 60, y: 14 } },
    requires: [{ fact: 'armed', value: true }],
    maintains: [],
    writes: {},
    confirmation: [],
    duration: 1,
    inquiry: true,
    reopen: ['current_goal'],
  };
  if (spec.controls.some(control => control.command.action_ref === 'ACTION6'
    && control.command.data.x === question.command.data.x
    && control.command.data.y === question.command.data.y)) {
    throw new Error('The diagnostic button must have an independent public locus.');
  }
  spec.id = 'p09-next-counterexample-stationary-inquiry';
  spec.family = 'stationary_diagnostic_inquiry';
  spec.budget = { commands: 96, states: 12_000, ticks: 160 };
  spec.controls.push(question);
  spec.private.rules.push(structuredClone(question));
  spec.signature = causalSignature(spec);
  return spec;
}

