// HID research extension. No change to the live ontology, command or historical pilot.
import { compileOntology, ontology } from './ontology.mjs';
import { WorldGraph } from './world-schema.mjs';

const data = structuredClone(ontology.data);
data.parents.sharedDisplacement = ['correspondence'];
data.parents.cursor = ['role'];
data.relations.sharedDisplacement = ['component', 'site'];
data.schemas.sharedDisplacement = {
  condition: 'sharedDisplacement', from: 'component', to: 'site',
  roles: ['cursor', 'destination'], expects: 'occupancy',
  alternative: 'local selection or independent decoration',
  missing: 'departure and arrival of the same object',
  witness: 'target', scope: 'frame', exceptions: ['unobservable', 'confounded'],
  source: 'HID-02/geometry',
};
export const landingOntology = compileOntology(data);

// Reflection and axis exchange preserve the unordered unsigned displacement.
// A match opens a question, never a motor command or a claim of reachability.
function offset(a, b) {
  const dx = Math.abs(a[0]-b[0]), dy = Math.abs(a[1]-b[1]);
  return [Math.min(dx,dy), Math.max(dx,dy)];
}
const same = (a,b) => a[0] === b[0] && a[1] === b[1];
export function landingGraph({ frame, tick, anchors, groups }) {
  const graph = new WorldGraph(frame, tick, landingOntology);
  for (const a of anchors) {
    const actor = graph.node(a.id,'component',{point:a.point});
    for (const group of groups) {
      if (new Set(group.map(s=>s.point.join())).size < 2) continue;
      const step = offset(a.point,group[0].point);
      if (!step[1] || !group.every(s=>same(offset(a.point,s.point),step))) continue;
      for (const site of group) {
        if (!graph.nodes.has(site.id)) graph.node(site.id,'site',{point:site.point});
        const edge = graph.link(actor,'sharedDisplacement',site.id,'geometry');
        graph.echo(edge,[{step, peers:group.map(s=>s.id)}]);
      }
    }
  }
  return graph;
}

// One observation is evidence about one displacement only. A stable landmark
// and identifiable endpoints are necessary to interpret a change as movement.
export function landingEvidence({ origin, destination, referenceStable, departed, arrived }) {
  const observed = referenceStable === true && departed === true && arrived === true && !same(origin,destination);
  return { observedOffset: observed ? [destination[0]-origin[0],destination[1]-origin[1]] : null,
    completeLawEstablished:false, continuationEstablished:false };
}

// Compare probes only within the same risk and cost class. Keep ties and
// abstain when the caller supplies no observable contrast or no safe action.
export function usefulProbes(options) {
  const tests = options.filter(o=>o.admissible === true && o.predictions.length>=2 &&
    o.predictions.every(p=>typeof p==='string' && p.length>0) && new Set(o.predictions).size>=2);
  const dual = tests.filter(o=>o.advancesGoal === true);
  return dual.length ? dual : tests;
}
