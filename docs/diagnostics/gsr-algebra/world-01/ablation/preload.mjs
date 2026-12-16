// SS18 retrospective. Preload this only for the diagnostic process at 8d98609c5.
// All actions still come from the SIC runtime. The hook changes module sources only.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const variant = process.env.ABLATION;
const note = (line) => appendFileSync(process.argv[4] + '.audit', line + '\n');
function replace(s, a, b) {
  if (s.split(a).length !== 2) throw Error(a);
  return s.replace(a, b);
}
if (process.env.SIC_REPLAY_CHILD === '1') {
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (!url.includes('/src/sic/')) return r;
      const file = url.split('/src/sic/').pop();
      if (variant?.startsWith('old')) {
        const pre = [
          'conditional-choice.ts',
          'conditional-experiment.ts',
          'handle-access.ts',
          'observed-actor-composition.ts',
          'pressure-hypotheses.ts',
        ];
        const transfer = variant === 'oldPlus' || variant === 'oldCost';
        if (
          file === 'transition-readers.ts' ||
          (file.startsWith('algebra/') && (!transfer || file !== 'algebra/goal-continuations.ts'))
        )
          throw Error('new component ' + file);
        if (
          pre.includes(file) ||
          (!transfer &&
            ['motion-study.ts', 'motion-transfer.ts', 'visible-motion-experiments.ts'].includes(file))
        ) {
          note('old ' + file);
          let s = execFileSync('git', ['show', '62f98cb29dd9d1448c1e36f1287f91bb06f1057a:src/sic/' + file], {
            encoding: 'utf8',
            maxBuffer: 4000000,
            windowsHide: true,
          });
          if (!transfer && file === 'visible-motion-experiments.ts') {
            s = replace(s, '(!controlledGates?.size && !water.size && !state.reflectors.length)', 'false');
          }
          if (!transfer && file === 'motion-study.ts') {
            if (variant === 'oldPush')
              s = s.replaceAll(
                'm.candidates.map((cs) => cs[0]!)',
                "m.candidates.map((cs) => cs.find(role => role==='push') ?? cs[0]!)",
              );
            else s = replace(s, 'maxNodes: 48000,', 'maxNodes: 90000,');
            if (variant === 'oldMacros')
              s = replace(
                s,
                'maxNodes: 90000,\n        singleStep: true,',
                'maxNodes: 90000,\n        singleStep: false,',
              );
          }
          r.source = s;
        }
      }
      if (file === 'algebra/goal-continuations.ts') {
        note(variant);
        let s = String(r.source);
        if (variant === 'noRisk')
          s = replace(s, 'const rank = cost + risk + estimate;', 'const rank = cost + estimate;');
        if (['onlyCost', 'oldCost', 'shortCost'].includes(variant))
          s = replace(s, 'const rank = cost + risk + estimate;', 'const rank = cost;');
        if (variant === 'noRank') s = replace(s, 'const rank = cost + risk + estimate;', 'const rank = 0;');
        if (variant === 'oneGoal' || variant === 'shortCost')
          s = replace(s, 'if (best?.remaining === 0) break;', 'if (best) break;');
        r.source = s;
      } else if (file.startsWith('algebra/') && variant === 'noCore') {
        note('blocked ' + file);
        if (file === 'algebra/transitions.ts')
          r.source =
            'export const compose=()=>{throw Error("disabled compose")};export const reviewStep=()=>{throw Error("disabled reviewStep")};';
        else if (file === 'algebra/experiment.ts')
          r.source =
            'export const chooseExperiment=()=>{throw Error("disabled choice")};export const reviewExperiment=()=>{throw Error("disabled review")};';
        else throw Error(file);
      }
      return r;
    },
  });
}
