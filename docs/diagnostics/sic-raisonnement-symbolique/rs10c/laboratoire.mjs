import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

// The control withdraws the response as a source for P07 and still performs
// exactly the same physical recovery. No ticket or model is supplied.
export function instrument({ probe = false, forget = false, capture }) {
  globalThis.captureDetour = capture;
  globalThis.withdrawDetour = forget;
  const patch = (source, old, replacement) => {
    assert.equal(source.split(old).length, 2, old);
    return source.replace(old, replacement);
  };
  return registerHooks({
    load(url, ctx, next) {
      const module = next(url, ctx);
      if (!url.endsWith('.ts') && !url.endsWith('.mjs')) return module;
      let source = String(module.source);
      if (url.endsWith('/sic/inner-voice-return.ts'))
        source = patch(
          source,
          'const trace = traceReadings(at.restored, uses, without);',
          'const trace = traceReadings(at.restored, uses, globalThis.withdrawDetour? at.observed : without);globalThis.captureDetour({uses,at,trace});',
        );
      else if (url.endsWith('/sic/pressure-group-transfer.ts') && probe)
        source = patch(source, "if (contrast && information?.value.decision !== 'common')", 'if (contrast)');
      else if (url.endsWith('/sic/frame-contact-trial.ts') && probe && forget)
        source = patch(
          source,
          'return recovered?{...entry,pressureCircuit:recovered}:undefined;',
          'return recovered?{...entry,pressureCircuit:recovered}:entry;',
        );
      else if (url.endsWith('/rs05f/native.mjs')) {
        const start = source.indexOf('assert.ok([last.before, last.after]');
        const end = source.indexOf('restored = null;', start);
        assert.ok(start >= 0 && end > start);
        source =
          source.slice(0, start) +
          `
        assert.equal(step.index,0);
        step.reused=[last.before,last.after].every(ref=>d.evidence.includes(ref));
        assert.equal(step.reused,!globalThis.withdrawDetour);
        if(step.reused)assert.deepEqual(d.models,[Number(last.model)]);
        else assert.deepEqual(d.models,[0,1]);
        ` +
          source.slice(end);
        source = patch(
          source,
          'assert.ok(!restored);',
          'if(!globalThis.withdrawDetour)assert.ok(!restored);',
        );
        source = patch(source, 'delete step.at;', 'step.evidence=d.evidence;');
      } else return module;
      return { ...module, source };
    },
  });
}

if (process.env.RS_CIRCUIT) {
  const mode = process.env.RS_CIRCUIT;
  assert.ok(['ordinary', 'probe', 'forget'].includes(mode));
  instrument({
    probe: mode !== 'ordinary',
    forget: mode === 'forget',
    capture: (t) => appendFileSync(process.argv[2] + '.trace', JSON.stringify(t) + '\n'),
  });
  await import('../rs05g/run.mjs');
}
