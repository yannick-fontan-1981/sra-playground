import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
if (process.env.RS_VIEW) await import('../rs10h/transferts.mjs');
else await import('../rs10g/observer.mjs');
const mode = process.env.RS_RULE ?? 'active';
assert.ok(['active', 'C25'].includes(mode));
const plain = globalThis.issuedRS,
  save = globalThis.resultRS;
const chosen = [];
let order = 0;
globalThis.issuedRS = (command, board, proposal, plan) => {
  plain(command, board, proposal, plan);
  order++;
  const p = proposal?.fieldCarryPlan;
  const at = proposal?.binding?.observation_ref;
  if (p && chosen.at(-1)?.at !== at) {
    chosen.push({
      at,
      level: board.level,
      order,
      actions: p.steps.map((s) => s.action.action_ref),
      control: p.control,
      phases: proposal.phasePlan,
      source: p.memory.witness,
      reused: p.memory.controls,
      goal: p.localRoute?.purpose,
      role: p.memory.body,
    });
  }
};
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.controls',
    JSON.stringify({ chosen, mode, view: process.env.RS_VIEW ?? 'identity' }),
    { flag: 'wx' },
  );
};

if (mode !== 'active')
  registerHooks({
    load(url, ctx, next) {
      const m = next(url, ctx);
      if (!url.endsWith('/sic/inner-voice-access-loss.ts')) return m;
      const s = String(m.source);
      const anchor = 'const trial = releaseQuestion(';
      assert.equal(s.split(anchor).length, 2);
      return {
        ...m,
        source: s.replace(
          anchor,
          'const withoutLink=(s,c,e,l,r)=>releaseQuestion(s,c,e,undefined,r);const trial = withoutLink(',
        ),
      };
    },
  });
