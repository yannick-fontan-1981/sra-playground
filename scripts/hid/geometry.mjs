import { geometricComponents } from '../../src/logos-engine/v6-native-observer.ts';
import { landingGraph, landingEvidence } from '../../src/gsa/landing-hypotheses.mjs';
import { digest } from './episode.mjs';

const point = ({bbox:[l,t,r,b]}) => [Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
const samePoint = (a,b) => a[0]===b[0] && a[1]===b[1];

// Candidate grid sites are groups of solid components of like size and ink.
// Inset components of the same extent provide possible anchors. No label,
// click, game name, chosen plan, or future image enters this calculation.
export function geometry(rows,tick) {
  const parts = geometricComponents(rows);
  const extent = ({bbox:[l,t,r,b]}) => [r-l+1,b-t+1].join('/');
  const results = [];
  for (const [size,peers] of Map.groupBy(parts,extent)) {
    const anchors = peers.filter(p=>!p.rectangular).map(p=>({id:p.id,point:point(p)}));
    if (!anchors.length) continue;
    const groups = Array.from(Map.groupBy(peers.filter(p=>p.rectangular),p=>p.color).values(),
      group=>group.map(p=>({id:p.id,point:point(p)})));
    const graph = landingGraph({frame:digest(JSON.stringify(rows)),tick,anchors,groups});
    for (const h of graph.models) {
      const position = role=>graph.nodes.get(h.bindings[role]).properties.point;
      results.push({size,anchor:position('cursor'),site:position('destination'),
        offset:h.evidence[1].step, status:h.status,expects:h.expects,alternative:h.alternative});
    }
  }
  return results;
}

// Resolve only the clicked edge, after disclosure. A visually identical
// replacement remains possible, so the result describes the signature.
export function compareLanding(before,after) {
  const click = /^ACTION6:(\d+),(\d+)$/.exec(before.command);
  if (!click || before.level!==after.level) return [];
  const destination = click.slice(1).map(Number);
  const signature = p=>JSON.stringify([p.color,p.mask]);
  const parts = rows=>geometricComponents(rows).filter(p=>!p.rectangular);
  const initial = parts(before.frame), final = parts(after.frame);
  const start = Map.groupBy(initial,signature), end = Map.groupBy(final,signature);
  const unique = p=>start.get(signature(p)).length===1 && end.get(signature(p))?.length===1;
  const now = p=>point(end.get(signature(p))[0]);
  const referenceStable = initial.some(p=>unique(p) && samePoint(point(p),now(p)));
  const candidates = geometry(before.frame,Number(before.ticket.split('/')[1]));
  return candidates.filter(h=>samePoint(h.site,destination)).map(({anchor:origin})=>{
    const actor = initial.find(p=>samePoint(point(p),origin));
    const identified = actor && unique(actor);
    return {origin,destination,...landingEvidence({origin,destination,referenceStable,
      departed:identified && !samePoint(now(actor),origin),
      arrived:identified && samePoint(now(actor),destination)})};
  });
}
