import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const arm = process.env.SIC_SUPPORT_COMPOSITION_ARM;
if (arm !== 'consensus' && arm !== 'first-closure') throw Error('Unknown support composition arm');

function replaceOnce(source, marker, replacement) {
  const at = source.indexOf(marker);
  if (at < 0 || source.indexOf(marker, at + marker.length) >= 0) throw Error('Support composition marker moved');
  return source.slice(0, at) + replacement + source.slice(at + marker.length);
}

function consensus(source) {
  const withPartialVectors = replaceOnce(source,
    'if (!state.heldOrigin || Object.keys(state.vectors).length !== state.layout.buttons.length) return null;',
    'if (!state.heldOrigin || !Object.keys(state.vectors).length) return null;');
  return replaceOnce(withPartialVectors,
    'return layouts.size === 1 ? layouts.values().next().value! : null;',
    `if (!layouts.size) return null;
  const [first, ...alternatives] = [...layouts.values()];
  return new Map([...first].filter(([position]) => alternatives.every(layout => layout.has(position))));`);
}

function firstClosure(source) {
  const marker = '  if (phases.length >= 27 && period === undefined) period = 0;';
  return replaceOnce(source, marker, `  if (period === undefined && phases.length >= 4 && state.stableActor) {
    const distinct = phases.slice(0, -1).map(phase => JSON.stringify(phase));
    const hasRepeat = new Set(distinct).size !== distinct.length;
    const observedClosure = Object.keys(phases.at(-1)!).length === 0;
    if (!hasRepeat && observedClosure) period = distinct.length;
  }
${marker}`);
}

registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (!url.endsWith('/src/sic/carried-support-route.ts')) return loaded;
    const source = String(loaded.source ?? readFileSync(fileURLToPath(url), 'utf8'));
    return { ...loaded, source: arm === 'consensus' ? consensus(source) : firstClosure(source) };
  },
});
