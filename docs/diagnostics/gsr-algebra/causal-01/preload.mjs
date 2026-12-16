// Run from the repository root with ABLATION set to one of the five arms.
// Only the chronological replay child gets instrumented.
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

if (process.env.SIC_REPLAY_CHILD === '1') {
  const arm = process.env.ABLATION;
  if (!['on', 'old', 'priority', 'ref', 'cheap'].includes(arm)) throw Error('Unknown arm');
  if (arm === 'old' || arm === 'priority' || arm === 'ref') {
    const base = arm === 'ref' ? '38e1cff86' : '62f98cb29';
    const git = (...args) =>
      execFileSync('git', args, { encoding: 'utf8', maxBuffer: 4000000, windowsHide: true });
    const diff = new Set(git('diff', '--name-only', base, '--', 'src').trim().split('\n'));
    registerHooks({
      load(url, ctx, next) {
        const r = next(url, ctx);
        if (!url.includes('/src/sic/')) return r;
        const file = 'src/sic/' + url.split('/src/sic/').pop();
        if (arm !== 'ref' && (file.includes('algebra/') || file.endsWith('/motion-contribution.ts')))
          throw Error('new source ' + file);
        if (diff.has(file)) {
          r.source = git('show', base + ':' + file);
          if (arm === 'priority') {
            if (file.endsWith('visible-motion-experiments.ts'))
              r.source = r.source.replace(
                '(!controlledGates?.size && !water.size && !state.reflectors.length)',
                'false',
              );
            if (file.endsWith('/motion-study.ts'))
              r.source = r.source.replaceAll(
                'm.candidates.map((cs) => cs[0]!)',
                "m.candidates.map((cs) => cs.find(role => role==='push') ?? cs[0]!)",
              );
          }
        }
        return r;
      },
    });
  }
  if (arm === 'on') {
    globalThis.noteScore = (o, result) =>
      appendFileSync(
        process.argv[4] + '.scores',
        JSON.stringify({ seq: o.revision, ...result.score }) + '\n',
      );
    registerHooks({
      load(url, ctx, next) {
        const r = next(url, ctx);
        if (url.endsWith('/sic/motion-study.ts'))
          r.source = String(r.source).replace(
            /steps\[0\]!\.contribution\s*=\s*result.score;/,
            '$&globalThis.noteScore(o,result);',
          );
        if (url.endsWith('/sic/handle-study.ts'))
          r.source = String(r.source).replace(
            /return chosen;/,
            'globalThis.noteScore(o,{score:chosen[0]!.contribution});return chosen;',
          );
        return r;
      },
    });
  }
  if (arm === 'cheap') {
    registerHooks({
      load(url, ctx, next) {
        const r = next(url, ctx);
        if (url.endsWith('/sic/motion-contribution.ts')) {
          const s = String(r.source).replace(
            /const goal = jointObjective\(source, criteria\);\s*if \(!goal\) return;/,
            '',
          );
          const i = s.indexOf('const choices = contributions('),
            j = s.indexOf('const chosen = futures.get(best.input)!');
          if (i < 0 || j < i || s.includes('const goal = jointObjective')) throw Error('wrong version');
          r.source =
            s.slice(0, i) +
            `const choices=[];let best={input:id(route[0]!)};
 for(const [name,f] of futures){if(!f.blocked&&criteria.every(c=>f.outcome.values[c])&&f.outcome.cost<futures.get(best.input).outcome.cost)best={input:name};}
 ` +
            s.slice(j);
        }
        return r;
      },
    });
  }
}
