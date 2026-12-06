import { publicActionLabels } from './public-command-label.ts';
import type { AgendaEntry } from './strategy-agenda.ts';

/** Describe the inputs already ordered by the caller. No choice is made here. */
export function explainOrderedControlProbe(chosen: string, inputs: readonly string[], context: string,
  measured: (input: string) => boolean, triedHere: (input: string) => boolean) {
  const name = publicActionLabels[chosen] ?? chosen;
  const candidates = inputs.map(input => ({
    input, name: publicActionLabels[input] ?? input,
    status: measured(input) ? 'measured' : triedHere(input) ? 'tried' : 'untested',
  }));
  const untested = candidates.filter(candidate => candidate.status === 'untested').length;
  const previous = candidates.slice(0, inputs.indexOf(chosen)).find(candidate => candidate.status === 'tried');
  const order = untested === 1 ? `${name} is the only command left to test here.`
    : `${name} comes first in the test order among the ${untested} commands still to try here.`;
  const alternatives: AgendaEntry[] = candidates.filter(candidate => candidate.input !== chosen).map(candidate => ({
    id: candidate.name,
    applicability: candidate.status === 'untested' ? 'applicable' : 'inapplicable',
    result: candidate.status === 'untested' ? 'lower_priority' : 'skipped',
    reason: candidate.status === 'measured' ? 'SIC has already measured an effect for this command.'
      : candidate.status === 'tried' ? `SIC has already tested this command ${context}.`
        : `This command is still open. It comes after ${name} in the test order.`,
  }));
  return { why: previous ? `${previous.name} has already been tested ${context}. ${order}` : order, alternatives };
}
