// Shared by the dialogue and autonomous observation. Only the caller of
// the dialogue supplies an archival digest. The live reader uses local keys.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { landingGraph } from './landing-hypotheses.mjs';
import { collectionGraph, predictCollection } from './collection-condition.mjs';
import { projectLandings } from './landing-simulation.mjs';

export const point = ({bbox:[l,t,r,b]}) => [Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
export const samePoint = (a,b) => a[0]===b[0] && a[1]===b[1];
export const extent = ({bbox:[l,t,r,b]}) => [r-l+1,b-t+1].join('/');

function inset(p,parts) {
  const [l,t,r,b]=p.bbox;
  return !p.rectangular && parts.some(({bbox:[x,y,u,v]})=>
    x>l && y>t && u<r && v<b && x+u===l+r && y+v===t+b);
}
// A marked site may carry a centered symbol. Require the same outer
// dimensions, a complete rim and the same ink as other invitations.
export function invitation(p,parts) {
  if (p.rectangular) return true;
  if (!inset(p,parts)) return false;
  const [l,t,r,b]=p.bbox;
  return p.mask.filter(([x,y])=>!x || !y || x===r-l || y===b-t).length===2*(r-l+b-t);
}

export function landingReader(digest=text=>text) {
  // Candidate grid sites are groups of solid components of like size and ink.
  // Inset components of the same extent provide possible anchors. No label,
  // click, game name, chosen plan, or future image enters this calculation.
  function geometry(rows,tick) {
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
  function projection(rows,tick,required=[],priorOffset) {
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
  function collectionQuestion(board,previous,transfer) {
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
    // An odd-width symbol in an even-width cell may be half a pixel off
    // centre in either direction. Bind the site to its carrier, not the ink.
    const objects=signals.flatMap(p=>{
      const [x,y,u,v]=p.bbox;
      const owners=tiles.filter(t=>{
        const [l,top,r,b]=t.bbox;
        return t.color!==p.color && x>=l && y>=top && u<=r && v<=b &&
          Math.abs(x+u-l-r)<=1 && Math.abs(y+v-top-b)<=1;
      });
      if (owners.length!==1) return [];
      const site=point(owners[0]);
      return samePoint(site,goal) || samePoint(site,anchor)?[]:[{...p,site}];
    });
    const hollow=signals.filter(p=>!inField(point(p)) && invitation(p,parts));
    const pairs=[];
    for (const items of Map.groupBy(objects,shape).values()) {
      for (const cells of Map.groupBy(hollow,shape).values()) {
        const signature=digest(JSON.stringify([items[0].mask,cells[0].mask]));
        const familiar=transfer?.pair===signature;
        if ((items.length>=2 || familiar) && items.length===cells.length && items.length<=8)
          pairs.push({marks:items.map(item=>item.site),slots:cells.map(p=>p.bbox),signature});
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
  return {geometry,projection,collectionQuestion};
}
