import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
const seen = new Set();
globalThis.groupLog = (kind, data) => {
  const row = JSON.stringify({ kind, ...data });
  if (seen.has(row)) return;
  seen.add(row);
  appendFileSync(process.env.RS_WINDOW + '.groups', row + '\n');
};
registerHooks({
  load(url, context, next) {
    const mod = next(url, context);
    if (!url.endsWith('/sic/inner-voice-group-viability.ts') && !url.endsWith('/sic/composed-questions.ts'))
      return mod;
    const group = url.endsWith('/sic/inner-voice-group-viability.ts');
    const name = group ? 'groupViability' : 'goalCoverage';
    const src = String(mod.source);
    const tag = 'export function ' + name + '(';
    assert.equal(src.split(tag).length, 2, tag);
    const facts = group
      ? 'source:args[0],roles:args[1],allowed:args[2]?[...args[2]]:null'
      : 'source:args[0],goal:args[1],criteria:args[2],questions:args[3]';
    return {
      ...mod,
      source:
        src.replace(tag, 'function original(') +
        '\nexport function ' +
        name +
        '(...args){const result=original(...args);globalThis.groupLog("' +
        name +
        '",{' +
        facts +
        ',result});return result;}\n',
    };
  },
});
