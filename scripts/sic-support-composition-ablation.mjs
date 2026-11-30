import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const arm = process.env.SIC_SUPPORT_COMPOSITION_ARM;
const transforms = {
  audit: auditCalibration,
  consensus,
  'first-closure': firstClosure,
  'route-before-calibration': prioritizeProvenRoute,
  'route-and-observed-loop': source => prioritizeProvenRoute(firstObservedLoop(source)),
};
if (!Object.hasOwn(transforms, arm)) throw Error('Unknown support composition arm');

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

function prioritizeProvenRoute(source) {
  const marker = '    if (state.acquiredControl && state.stableActor) {';
  return replaceOnce(source, marker, `    if (state.acquiredControl && poses && state.switchCycles?.some(cycle => cycle.period && cycle.period > 1)) {
      const partialRoute = planMeasuredCycles(state, rows, pose, poses, remaining);
      if (partialRoute) return partialRoute;
    }
${marker}`);
}

function firstObservedLoop(source) {
  const marker = '  if (phases.length >= 27 && period === undefined) period = 0;';
  return replaceOnce(source, marker, `  if (period === undefined && phases.length >= 3 && state.stableActor) {
    const changed = (phase: Record<string, string>) => Object.keys(phase).length > 0;
    if (!changed(phases.at(-1)!) && phases.slice(1, -1).every(changed)) period = phases.length - 1;
  }
${marker}`);
}

function auditCalibration(source) {
  const marker = '  if (areas.some((area, i) => areas.slice(0, i).some(peer => [...area].some(at => peer.has(at))))) return null;';
  return replaceOnce(source, marker, `  console.log(JSON.stringify({
    event: 'support-phase-plan',
    remaining,
    positions: poses.size,
    periods: cycleRows.map(cycle => cycle.period),
    footprints: areas.map(area => area.size),
    overlaps: areas.flatMap((area, i) => areas.slice(0, i).map(peer => [...area].filter(at => peer.has(at)).length)),
  }));
${marker}`);
}

registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (!url.endsWith('/src/sic/carried-support-route.ts')) return loaded;
    const source = String(loaded.source ?? readFileSync(fileURLToPath(url), 'utf8'));
    return { ...loaded, source: transforms[arm](source) };
  },
});
