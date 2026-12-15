import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { phasePlan, type Intent } from './decision-phases.ts';
import type { PressureTrial } from './pressure-group-transfer.ts';
import { releaseAlternatives, verifiedDependency } from './inner-voice-release.ts';

// The choice to keep a resource can be motivated by a possible release.
// It is not a release. Only a command that attempts the actual contact
// can be counted as an intervention in the ordinary register.
export function pressurePhases(
  family: string,
  at: string,
  key: string,
  trial: PressureTrial,
  actions: readonly NativeCommand[],
) {
  const dependencies = trial.dependencies;
  const effect = trial.gate.join(',');
  if (
    !dependencies?.length ||
    dependencies.length !== trial.plates.length ||
    !trial.roleRefs.length ||
    trial.roleRefs.some((r) => !r)
  )
    return;
  const sites = trial.plates.map((p) => p.join(','));
  if (
    new Set(sites).size !== sites.length ||
    !sites.every((site) => dependencies.filter((d) => verifiedDependency(d, at, site, effect)).length === 1)
  )
    return;
  const source = trial.roleRefs.at(-1)!;
  const proof = [...trial.roleRefs, at, ...(trial.returnRefs ?? [])];
  let rules: Intent['rules'] = ['C08'];
  let intervention = false;
  let question: string;
  if (trial.kind === 'placement') {
    const site = trial.destinationPlate === undefined ? undefined : sites[trial.destinationPlate];
    if (!site) return;
    intervention = true;
    question = 'press/' + site + '/' + effect;
  } else if (trial.kind === 'contrast') {
    const trialRelease = trial.releases?.find((t) => 'pressure:' + t.operation === key);
    const dependency = dependencies.find((d) => d.probe[1] === trialRelease?.question.probe[1]);
    if (!trialRelease || !dependency || !releaseAlternatives(at, dependency, trialRelease)) return;
    rules = ['C08', 'C25', 'C13'];
    intervention = true;
    question = 'release/' + trialRelease.operation;
  } else if (trial.information) {
    const { choice, projection } = trial.information.reason;
    if (choice.at !== at || choice.effect !== effect || !projection.origins.includes(at)) return;
    proof.push(...projection.origins);
    question = 'preserve/' + effect;
    rules = ['C08', 'C25', 'C13'];
  } else return;
  return phasePlan(
    family,
    at,
    source,
    proof,
    actions,
    actions.map(
      (a, i): Intent => ({
        phase:
          intervention && i === actions.length - 1
            ? 'intervention'
            : trial.kind === 'select'
              ? 'selection'
              : 'preparation',
        question,
        rules,
      }),
    ),
  );
}
