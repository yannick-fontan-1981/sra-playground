import { geometricComponents } from '../../src/logos-engine/v6-native-observer.ts';
import { gateScene } from '../../src/gsa/mode-gates.mjs';
import { markedScene, passageReview } from '../../src/gsa/paired-passage.mjs';
import { limitedReview } from '../../src/gsa/limited-sites.mjs';
import { landingGraph, landingEvidence } from '../../src/gsa/landing-hypotheses.mjs';
import { digest } from './episode.mjs';
import { collectionGraph, predictCollection, compareIndicator, readPanel } from '../../src/gsa/collection-condition.mjs';
import { projectLandings, assessRedistribution, forecastRecord, resourceScenario } from '../../src/gsa/landing-simulation.mjs';

const point = ({bbox:[l,t,r,b]}) => [Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
const samePoint = (a,b) => a[0]===b[0] && a[1]===b[1];
const extent = ({bbox:[l,t,r,b]}) => [r-l+1,b-t+1].join('/');

export function passageQuestion(frame,transfer,trace) {
  if (!transfer?.offset) return;
  const layout=projection(frame,1,[],transfer.offset);
  const collection=layout && collectionQuestion({frame,step:1},undefined,transfer);
  if (!collection || !layout.choices.length) return;
  const size=geometricComponents(frame).find(p=>p.rectangular &&
    layout.choices.some(c=>samePoint(point(p),c.site)))?.bbox;
  if (!size || size[2]-size[0]!==size[3]-size[1]) return;
  const scene=markedScene(frame,layout,size[2]-size[0]+1,collection);
  if (!scene) return;
  const limited=limitedReview(scene,frame,trace);
  if (scene.special.length===2) return {...passageReview({...scene,pair:scene.special},trace),limited};
  return limited;
}

export function gateQuestion(frame,transfer) {
  if (!transfer?.compatible || !transfer.invitations?.length) return;
  const parts=geometricComponents(frame);
  const tile=parts.find(p=>p.rectangular && samePoint(point(p),transfer.invitations[0]));
  if (!tile) return;
  const [l,t,r,b]=tile.bbox;
  if (r-l===b-t) return gateScene(frame,transfer,r-l+1);
}
function inset(p,parts) {
  const [l,t,r,b]=p.bbox;
  return !p.rectangular && parts.some(({bbox:[x,y,u,v]})=>
    x>l && y>t && u<r && v<b && x+u===l+r && y+v===t+b);
}
// A marked site may carry a centered symbol. Require the same outer
// dimensions, a complete rim and the same ink as other invitations.
function invitation(p,parts) {
  if (p.rectangular) return true;
  if (!inset(p,parts)) return false;
  const [l,t,r,b]=p.bbox;
  return p.mask.filter(([x,y])=>!x || !y || x===r-l || y===b-t).length===2*(r-l+b-t);
}

// Candidate grid sites are groups of solid components of like size and ink.
// Inset components of the same extent provide possible anchors. No label,
// click, game name, chosen plan, or future image enters this calculation.
export function geometry(rows,tick) {
  const parts = geometricComponents(rows);
  const results = [];
  for (const [size,peers] of Map.groupBy(parts,extent)) {
    const anchors = peers.filter(p=>!p.rectangular).map(p=>({id:p.id,point:point(p)}));
    if (!anchors.length) continue;
    const groups = [...Map.groupBy(peers.filter(p=>invitation(p,parts)),p=>p.color).values()]
      .filter(group=>group.some(p=>p.rectangular)).map(group=>group.map(p=>({id:'site/'+p.id,point:point(p)})));
    const graph = landingGraph({frame:digest(JSON.stringify(rows)),tick,anchors,groups});
    for (const h of graph.models) {
      const position = role=>graph.nodes.get(h.bindings[role]).properties.point;
      results.push({size,anchor:position('cursor'),site:position('destination'),
        offset:h.evidence[1].step, status:h.status,expects:h.expects,alternative:h.alternative});
    }
  }
  return results;
}

// Only project a board with an unambiguous anchor and an inset goal candidate.
export function projection(rows,tick,required=[],priorOffset) {
  const candidates=geometry(rows,tick).filter(h=>!priorOffset || samePoint(h.offset,priorOffset));
  if (!candidates.length) return;
  const {anchor,offset,size}=candidates[0];
  if (candidates.some(h=>h.size!==size || !samePoint(h.anchor,anchor) || !samePoint(h.offset,offset))) return;
  const parts=geometricComponents(rows);
  const peers=parts.filter(p=>extent(p)===size);
  const actor=peers.find(p=>samePoint(point(p),anchor));
  let goals=peers.filter(p=>p!==actor && inset(p,parts));
  // When several sites have centres, try a nested hollow frame.
  if (priorOffset && goals.length>1) goals=goals.filter(p=>
    parts.some(s=>!s.rectangular && samePoint(point(p),point(s)) &&
      s.bbox[0]>p.bbox[0] && s.bbox[1]>p.bbox[1] && invitation(s,parts)));
  if (goals.length!==1) return;
  const sites=peers.filter(p=>p.rectangular && p.color===actor.color).map(point);
  return projectLandings({anchor,goal:point(goals[0]),sites,lit:candidates.map(h=>h.site),offset,required});
}

// Only the opening observation and, when disclosed, the prior goal are read.
// Repeated compact shapes centered on a tile are distinct from hollow gauges
// outside the play area. A solid bar is neither an object nor an empty slot.
export function collectionQuestion(board,previous,transfer) {
  const {frame:rows,step}=board;
  if (step!==1) return;
  const direct=projection(rows,step);
  const layout=direct ?? (transfer && projection(rows,step,[],transfer.offset));
  if (!layout) return;
  const {anchor,goal}=layout;
  const ink=rows[goal[1]][goal[0]];
  const parts=geometricComponents(rows);
  const actor=parts.find(p=>samePoint(point(p),anchor));
  const tiles=parts.filter(p=>extent(p)===extent(actor));
  const inField=([x,y])=>x>=Math.min(...tiles.map(p=>p.bbox[0])) && x<=Math.max(...tiles.map(p=>p.bbox[2])) &&
    y>=Math.min(...tiles.map(p=>p.bbox[1])) && y<=Math.max(...tiles.map(p=>p.bbox[3]));
  const signals=parts.filter(p=>p.color===ink && !p.rectangular);
  const shape=p=>JSON.stringify(p.mask);
  const objects=signals.filter(p=>!samePoint(point(p),goal) && !samePoint(point(p),anchor) &&
    tiles.some(t=>samePoint(point(t),point(p)) &&
      t.color!==p.color && p.bbox[0]>=t.bbox[0] && p.bbox[1]>=t.bbox[1] &&
      p.bbox[2]<=t.bbox[2] && p.bbox[3]<=t.bbox[3]));
  const hollow=signals.filter(p=>!inField(point(p)) && invitation(p,parts));
  const pairs=[];
  for (const items of Map.groupBy(objects,shape).values()) {
    for (const cells of Map.groupBy(hollow,shape).values()) {
      const signature=digest(JSON.stringify([items[0].mask,cells[0].mask]));
      const familiar=transfer?.pair===signature;
      if ((items.length>=2 || familiar) && items.length===cells.length && items.length<=8)
        pairs.push({marks:items.map(point),slots:cells.map(p=>p.bbox),signature});
    }
  }
  if (pairs.length!==1) return;
  const {marks,slots,signature}=pairs[0];
  const old=previous && projection(previous.frame,previous.step)?.goal;
  const changed=old ? previous.frame[old[1]][old[0]]!==ink : null;
  const graph=collectionGraph({frame:digest(JSON.stringify(rows)),tick:step,marks,slots,goal,ink,changed});
  const question={status:'hypothesis',marks,slots,goal,changed,signature,
    links:graph.models.map(({schema,alternative,missing})=>({schema,alternative,missing}))};
  if (!direct) return {...question,viaStatus:'terrain-unverified'};
  const {route,via}=projection(rows,step,marks);
  return {...question,
    directCost:route.path?.length,viaCost:via.path?.length,viaStatus:via.status,
    projected:via.path && predictCollection(marks,goal,via.path)};
}

// A special destination can hide the invitation. Follow the unique moving
// signature independently of the simulator and of the pilot strategy.
export function trackActor(opening,anchor) {
  const parts=geometricComponents(opening);
  const actor=parts.find(p=>!p.rectangular && samePoint(point(p),anchor));
  if (!actor) return;
  const matches=p=>p.color===actor.color && JSON.stringify(p.mask)===JSON.stringify(actor.mask);
  if (parts.filter(matches).length!==1) return;
  return rows=>{
    const found=geometricComponents(rows).filter(matches);
    if (found.length===1) return point(found[0]);
  };
}

// Use a fixed visual reference only within this episode. Mixed or unreadable
// interiors do not become empty slots. A hidden mark never counts as removed.
export function legendReview(opening,window) {
  if (window.length<2 || window.length>3 || window.some((b,i)=>b.code!==opening.code ||
      b.level!==opening.level || b.step!==window[0].step+i)) return;
  const question=collectionQuestion(opening);
  if (!question) return;
  const {slots,marks,goal}=question;
  const mark=marks.find(p=>window[0].command==='ACTION6:'+p.join());
  if (!mark) return;
  const color=opening.frame[goal[1]][goal[0]];
  const parts=geometricComponents(opening.frame);
  const tile=parts.find(p=>samePoint(point(p),mark) && p.color!==color);
  const original=parts.find(p=>samePoint(point(p),mark) && p.color===color);
  const actor=parts.find(p=>samePoint(point(p),projection(opening.frame,1).anchor));
  if (!tile || !original || !actor) return;
  const [l,t,r,b]=tile.bbox;
  const samples=window.map(({step,frame})=>{
    const cells=frame.slice(t,b+1).flatMap(row=>row.slice(l,r+1));
    const components=geometricComponents(frame);
    const matches=components.filter(p=>samePoint(point(p),mark));
    const hasShape=(p,source)=>p.color===source.color && JSON.stringify(p.mask)===JSON.stringify(source.mask);
    const has=source=>matches.some(p=>hasShape(p,source));
    const site=has(actor)?'covered':has(original)?'present':new Set(cells).size===1?'clear':'unknown';
    const visible=marks.filter(m=>components.some(p=>samePoint(point(p),m) && hasShape(p,original)));
    return {step,site,visible,...readPanel(opening.frame,frame,{slots,goal})};
  });
  return {mark,samples,...compareIndicator(samples)};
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

// Search the entire stable display. Preserve remote changes even when no bar
// explains them. Width and height are observations, never action counts.
export function indirectChanges(rows,next,local=[]) {
  if (rows.length!==next.length || rows.some((r,y)=>r.length!==next[y].length)) return;
  const parts=geometricComponents(rows), later=geometricComponents(next);
  const ignored=new Set(local.map(p=>p.join()));
  const changed=rows.map((r,y)=>r.map((ink,x)=>Number(ink!==next[y][x])));
  for (const part of [...parts,...later]) {
    if (!ignored.has(point(part).join())) continue;
    const [x,y]=part.bbox;
    for (const [dx,dy] of part.mask) changed[y+dy][x+dx]=0;
  }
  const regions=geometricComponents(changed).filter(p=>p.color===1).map(p=>p.bbox);
  const bars=[];
  for (const p of parts) {
    if (!p.rectangular || ignored.has(point(p).join())) continue;
    const [l,t,r,b]=p.bbox;
    const horizontal=r-l>b-t;
    const length=([x,y,u,v])=>horizontal?u-x+1:v-y+1;
    const width=horizontal?b-t+1:r-l+1;
    if (length(p.bbox)<3*width) continue;
    const matches=later.filter(q=>{
      if (q.color!==p.color || !q.rectangular) return false;
      const [x,y,u,v]=q.bbox;
      return horizontal ? y===t && v===b && (x===l || u===r) :
        x===l && u===r && (y===t || v===b);
    });
    if (matches.length!==1) continue;
    const from=length(p.bbox),to=length(matches[0].bbox);
    const [x,y]=matches[0].bbox;
    const fixedEdge=horizontal ? (x===l?'left/'+l:'right/'+r) : (y===t?'top/'+t:'bottom/'+b);
    const track=[p.color,fixedEdge,horizontal?t:l,width].join('/');
    if (from!==to) bars.push({box:p.bbox,track,from,to,delta:to-from,
      unit:'pixels',resourcePerCommand:null,interpretation:'possible indicator'});
  }
  return {regions,bars};
}

export function reviewTransition(before,after) {
  if (before.level!==after.level) return {status:'level change'};
  const tick=Number(before.ticket.split('/')[1]);
  const plan=projection(before.frame,tick);
  const evidence=compareLanding(before,after);
  const motion=evidence.length===1 ? evidence[0] : null;
  // Read the marked group independently of the displacement law under test.
  // Unexpected sites must not be discarded by a geometric match.
  const mark=motion && geometricComponents(before.frame).find(p=>p.rectangular &&
    samePoint(point(p),motion.destination));
  const final=geometricComponents(after.frame);
  const sites=mark ? final.filter(p=>invitation(p,final) &&
    p.color===mark.color && extent(p)===extent(mark)).map(point) : [];
  const local=plan && motion?.observedOffset ? [plan.anchor,motion.destination,
    ...plan.choices.map(c=>c.site),...sites] : [];
  return {evidence,redistribution:plan && assessRedistribution(plan,motion,sites),
    indirect:indirectChanges(before.frame,after.frame,local)};
}

export function reviewPrefix(boards) {
  const current=boards.at(-1);
  const plan=projection(current.frame,current.step);
  if (!plan || boards.length<2) return;
  const reviews=boards.slice(1).map((b,i)=>reviewTransition(boards[i],b));
  return {geometry:forecastRecord(reviews),resource:resourceScenario(reviews,plan.route.path?.length)};
}
