import { coherences, type Coherence } from './coherence-library.ts';
import { issuedConsensus } from './inner-voice-continuations.ts';
import type { VoiceProofs } from './inner-voice-proofs.ts';

export type PositiveReading = { at: string; rules: readonly Coherence[]; proposed?: string };
type Shared = {
  level: number;
  revision: number;
  actual: string;
  rules: readonly Coherence[];
  applied: boolean;
  result: string;
};
type Decision = {
  level: number;
  revision: number;
  command: string;
  rules: Coherence[];
  compared: Coherence[];
  decisive: Coherence[];
  result: string;
};
const empty = () => ({ read: 0, proposed: 0, executed: 0, compared: 0, decisive: 0 });
const unique = <T>(a: readonly T[]) => [...new Set(a)];

// All readers share one public decision. Report rule incidences separately
// from the number of commands. An untested withdrawal is not a negative test.
export function relationImpact(
  readings: Iterable<PositiveReading>,
  receipts: readonly Shared[],
  proofs: ReturnType<VoiceProofs['report']>,
  phases: readonly import('./decision-phases.ts').PhaseReceipt[] = [],
) {
  const counts = Object.fromEntries(Object.keys(coherences).map((k) => [k, empty()])) as Record<
    Coherence,
    ReturnType<typeof empty>
  >;
  const contrasts = { available: 0, selected: 0, readable: 0, fixed: 0, differsFromFixed: 0 };
  const positive = new Map<string, Set<Coherence>>(),
    proposed = new Map<string, Set<Coherence>>();
  const remember = (map: Map<string, Set<Coherence>>, at: string, rules: readonly Coherence[]) => {
    const known = map.get(at) ?? new Set<Coherence>();
    for (const r of rules) known.add(r);
    map.set(at, known);
  };
  const decisions = new Map<string, Decision>();
  function merge(d: Decision) {
    const key = JSON.stringify([d.level, d.revision, d.command]);
    const prior = decisions.get(key);
    if (prior) {
      prior.rules = unique([...prior.rules, ...d.rules]);
      prior.compared = unique([...prior.compared, ...d.compared]);
      prior.decisive = unique([...prior.decisive, ...d.decisive]);
    } else decisions.set(key, d);
  }
  for (const reading of readings) {
    remember(positive, reading.at, reading.rules);
    if (reading.proposed) remember(proposed, reading.at, reading.rules);
  }
  for (const r of receipts) {
    const at = JSON.stringify([r.level, r.revision]);
    remember(positive, at, r.rules);
    remember(proposed, at, r.rules);
    if (r.applied)
      merge({
        level: r.level,
        revision: r.revision,
        command: r.actual,
        rules: unique(r.rules),
        compared: [],
        decisive: [],
        result: r.result,
      });
  }
  for (const p of proofs) {
    const probe = p.contrast;
    if (probe) {
      const at = JSON.stringify([p.level, p.revision]);
      remember(positive, at, ['C13']);
      contrasts.available++;
      if (probe.selected) {
        contrasts.selected++;
        remember(proposed, at, ['C13']);
        const readable = p.answer && probe.selected.outcomes.includes(p.answer.outcome);
        if (readable) contrasts.readable++;
        const comparison = probe.comparison;
        if (comparison?.policy === 'fixed') {
          contrasts.fixed++;
          if (comparison.action !== p.command) contrasts.differsFromFixed++;
        }
        const masked = comparison?.policy === 'without_contrast';
        merge({
          level: p.level,
          revision: p.revision,
          command: p.command,
          rules: ['C13'],
          compared: masked ? ['C13'] : [],
          decisive: masked && comparison.action !== p.command ? ['C13'] : [],
          result: p.credit ? 'credit' : readable ? 'distinguished' : 'suspended',
        });
      }
    }
    if (p.viability && !p.index && p.viability.history === p.at) {
      const at = JSON.stringify([p.level, p.revision]);
      if (p.viability.rows.some((r) => r.question?.id === 'C15')) remember(positive, at, ['C15']);
      if (issuedConsensus(p.viability, p.at, p.command)) {
        remember(proposed, at, ['C15']);
        merge({
          level: p.level,
          revision: p.revision,
          command: p.command,
          rules: ['C15'],
          compared: [],
          decisive: [],
          result: p.credit ? 'credit' : 'observed',
        });
      }
    }
    const trial = p.inputTrial;
    if (!trial || trial.at !== p.at || trial.action !== p.command) continue;
    const at = JSON.stringify([p.level, p.revision]);
    const rules = unique(trial.rules);
    remember(positive, at, rules);
    remember(proposed, at, rules);
    const compared = rules.filter((id) => trial.without[id]);
    merge({
      level: p.level,
      revision: p.revision,
      command: p.command,
      rules,
      compared,
      decisive: compared.filter((id) => trial.without[id] !== p.command),
      result: p.credit ? 'credit' : 'observed',
    });
  }
  // P09. Preserve the existing unit of observation for impact (executed
  // interventions). Selection and preparation remain visible in the ledger.
  // A successful guard is not evidence of either causation or utility.
  for (const p of phases) {
    const at = JSON.stringify([p.level, p.revision - p.index]);
    remember(positive, at, p.rules);
    remember(proposed, at, p.rules);
    if (p.phase !== 'intervention') continue;
    merge({
      level: p.level,
      revision: p.revision,
      command: p.command,
      rules: unique(p.rules),
      compared: [],
      decisive: [],
      result: p.credit
        ? 'credit'
        : p.matched === true
          ? 'matched'
          : p.matched === false
            ? 'mismatch'
            : 'unresolved',
    });
  }
  for (const ids of positive.values()) for (const id of ids) counts[id].read++;
  for (const ids of proposed.values()) for (const id of ids) counts[id].proposed++;
  const rows = [...decisions.values()];
  for (const d of rows) {
    for (const id of d.rules) counts[id].executed++;
    for (const id of d.compared) counts[id].compared++;
    for (const id of d.decisive) counts[id].decisive++;
  }
  return {
    counts,
    contrasts,
    executed: rows.length,
    compared: rows.filter((d) => d.compared.length).length,
    decisive: rows.filter((d) => d.decisive.length).length,
    decisions: rows,
  };
}
