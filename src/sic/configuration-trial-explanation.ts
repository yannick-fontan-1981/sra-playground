import type { NativeBox, NativeObservation, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { describeMeasuredPatch, encloseReturnRegions, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { colorName } from './contact-discoveries.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import type { ConfigurationMemory, ConfigurationTrial } from './configuration-trials.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';

function trialSites(trial: ConfigurationTrial | undefined, memory: ConfigurationMemory | undefined) {
  if (!trial || !memory || trial.from.length !== memory.factors.length) return undefined;
  const sites = memory.factors.map(({ site, values }, index) => ({
    site,
    from: values[Number(trial.from[index]) as 0 | 1],
    expected: values[Number(trial.expected[index]) as 0 | 1],
    target: values[Number(trial.target[index]) as 0 | 1],
  }));
  if (sites.some(site => site.from === undefined || site.expected === undefined || site.target === undefined)) return undefined;
  const addressed = sites.find(site => site.from !== site.expected);
  return addressed ? { sites, addressed } : undefined;
}

const position = ([column, row]: readonly [number, number]) => `column ${column + 1}, row ${row + 1}`;

export function explainConfigurationTrial(trial: ConfigurationTrial, memory: ConfigurationMemory | undefined,
  palette: readonly string[] = []) {
  const view = trialSites(trial, memory);
  if (!view) return undefined;
  const { sites, addressed } = view;
  const color = (value: number) => colorName(value, palette);
  const targetChanges = sites.filter(site => site.from !== site.target);
  const target = targetChanges.slice(0, 3).map(site => `${color(site.target)} at ${position(site.site)}`).join(' and ');
  const otherTargets = targetChanges.length > 3 ? `, with ${targetChanges.length - 3} more sites to change` : '';
  return {
    purpose: `Test a new combination across ${sites.length} tracked sites`,
    why: `Earlier controls changed separate sites. SIC chose a shortest route in its search to an untried combination with ${target}${otherTargets}.`,
    expected: `Look for ${color(addressed.from)} to become ${color(addressed.expected)} at ${position(addressed.site)} while the other tracked sites keep their colors.`,
    mode: 'measurement' as const,
  };
}

// Evaluate the competing predictions against the measured sites, including
// on the old board during a transition. Completion alone tells us neither.
export function reviewContrast(trial: ConfigurationTrial, source: string,
  sites: readonly {from:number; expected:number; actual:number|null}[]) {
  const question=trial.questions?.find(q=>q.id==='C13' && q.source===source);
  if (!question || sites.length!==trial.from.length) return;
  const predictions=question.evidence.filter(e=>e.terms[0]==='prévoit' && e.terms[2]===trial.action);
  const observed=sites.some(site=>site.actual===null) ? null
    : sites.every(site=>site.actual===site.from) ? trial.from
    : sites.every(site=>site.actual===site.expected) ? trial.expected : undefined;
  const supported=predictions.filter(e=>e.terms[3]===observed);
  return {question:question.id,source,action:trial.action,
    supported:supported.length===1?supported[0]!.terms[1]:null,
    refuted:observed===null?[]:predictions.filter(e=>e.terms[3]!==observed).map(e=>e.terms[1])};
}

export function reviewConfigurationTrial(trial: ConfigurationTrial | undefined, memory: ConfigurationMemory | undefined,
  before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[]): Pick<NativeRecordResult,
    'reviewEvidence' | 'resolutionFinding' | 'resolutionCompletion' | 'resolutionAnimation' | 'resolutionObservation'> | undefined {
  const view = trialSites(trial, memory);
  if (!trial || !view) return undefined;
  const { sites, addressed } = view;
  const read = (rows: NativeRows, [x, y]: readonly [number, number]) => rows[y]?.[x];
  if (!sites.every(site => read(first, site.site) === site.from)) return undefined;
  const color = (value: number) => colorName(value, before.palette ?? []);
  const expected = `${color(addressed.expected)} at ${position(addressed.site)}`;
  const reachedTarget = sites.every(site => site.expected === site.target);
  const matches = (rows: NativeRows) => sites.every(site => read(rows, site.site) === site.expected);
  const xs = sites.map(({ site }) => site[0]), ys = sites.map(({ site }) => site[1]);
  const bounds: NativeBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const observed = (rows: NativeRows, observedIn: 'settled_board' | 'old_board_animation',
    extra: Record<string, unknown> = {}) => {
    const measured=sites.map(part => ({ ...part, actual: read(rows, part.site) ?? null }));
    const contrast=reviewContrast(trial,before.observation_ref,measured);
    return { schema: 'sic.configuration-return.v1',
      beforeRef: before.observation_ref, afterRef: after.observation_ref, sites:measured,
      observedIn, combinationVerified: matches(rows), ...(contrast?{contrast}:{}), ...extra };
  };
  if (after.levels_completed > before.levels_completed) {
    const oldBoard = completionAnimationOnOldBoard(before, after, first, second, frames);
    const witness = observedCompletionFrame(oldBoard, bounds, matches);
    if (witness) return {
      resolutionObservation: observed(oldBoard[witness.frameIndex]!, 'old_board_animation', { completion: { level: before.levels_completed + 1, animationFrame: witness.frameIndex + 1 } }),
      resolutionCompletion: { ...witness, effectOnly: true },
      reviewEvidence: `The animation shows ${expected}. The other tracked sites keep their colors. ${reachedTarget ? 'The planned combination appears' : 'This was a step toward the planned combination'}. The winning condition remains open.`,
    };
    const visible = oldBoard.flatMap((frame, index) => frame.length ? [{ frame, index }] : []);
    const unchanged = visible.length > 0 && visible.every(({ frame }) => sites.every(site => read(frame, site.site) === site.from));
    const receipt = unchanged ? ` In ${visible.length === 1 ? 'the one frame' : `all ${visible.length} frames`} from the preceding board, the targeted site stays ${color(addressed.from)} and the other tracked sites keep their colors.` : '';
    const unverified = `SIC expected ${expected} with the other tracked colors unchanged.${receipt}`;
    if (unchanged) {
      for (const { frame, index } of visible.slice().reverse()) {
        const changes = measureChangedRegions(first, frame);
        const region = changes.regions[0];
        if (!region) continue;
        const detail = describeMeasuredPatch(previewChangedRegions(first, frame, changes));
        if (!detail) continue;
        return {
          resolutionObservation: observed(frame, 'old_board_animation', { unchangedFrames: visible.length, changedElsewhere: { ...region, others: changes.regions.length - 1 },
            completion: { level: before.levels_completed + 1, animationFrame: index + 1 } }),
          reviewEvidence: `${unverified} The animation shows a change elsewhere on the same board. ${detail} The level advanced before the expected combination could be verified.`,
          resolutionCompletion: { frameIndex: index, bounds: encloseReturnRegions(bounds, [region.box]), effectOnly: true },
        };
      }
    }
    const comparison = unchanged ? visible.at(-1) : undefined;
    return { reviewEvidence: `${unverified} The level advanced before that combination could be verified.`,
      ...(comparison ? { resolutionObservation: observed(comparison.frame, 'old_board_animation', { unchangedFrames: visible.length, completion: { level: before.levels_completed + 1, animationFrame: comparison.index + 1 } }), resolutionAnimation: { frameIndex: comparison.index, bounds, comparison: 'tracked_sites' } } : {}) };
  }
  if (before.level_epoch !== after.level_epoch || before.state !== after.state) return undefined;
  const witness = observedCompletionFrame(frames, bounds,
    frame => sites.every(({ site }) => read(frame, site) === read(second, site)));
  const visual = witness ? { resolutionAnimation: witness } : {};
  const unexpected = sites.filter(site => read(second, site.site) !== site.expected);
  if (!unexpected.length) {
    const text = `The return shows ${expected}. The other tracked sites keep their colors. ${reachedTarget ? 'The planned combination is now visible.' : 'The expected intermediate combination is visible.'}`;
    return { ...visual, resolutionObservation: observed(second, 'settled_board'), reviewEvidence: text, resolutionFinding: { verdict: 'supported', observed: text } };
  }
  const actual = unexpected.slice(0, 3).map(({ site }) => {
    const value = read(second, site);
    return value === undefined ? `the site at ${position(site)} is outside the returned image` : `${color(value)} is visible at ${position(site)}`;
  }).join(' and ');
  const more = unexpected.length > 3 ? `, with ${unexpected.length - 3} other differences` : '';
  const missing = unexpected.every(site => read(second, site.site) === undefined);
  const conclusion = missing ? 'The return leaves the expected combination unverified.' : 'The returned colors differ from that projection.';
  const text = `SIC expected ${expected} with the other tracked colors unchanged. ${conclusion} In the return, ${actual}${more}.`;
  return { ...visual, resolutionObservation: observed(second, 'settled_board'), reviewEvidence: text, resolutionFinding: { verdict: missing ? 'undecided' : 'refuted', observed: text } };
}
