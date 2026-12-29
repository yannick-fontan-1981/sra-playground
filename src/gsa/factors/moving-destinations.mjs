// Estimate a destination from a relation that moves with the actor.
// Reuse the descriptions of prospective contacts and of remote sites.
// No latent state, command from a teacher or future image is needed.
import {emblems} from './marks.mjs';
import {receiverScores} from './receiver-map.mjs';
import {attributesOf,recognitions} from './receiver-attributes.mjs';

export function movingDestinations(view,menu,roles){
  if(!view?.tracked||!roles)return [];
  const {m,active:actor,tracked:ref}=view;
  if(!actor.fragments||!m.signs)emblems(m);
  if(!actor.fragments.some(t=>t.tag===ref.tag))return [];
  const subject={m,actor,ref};
  const {map}=receiverScores(subject,undefined,menu,roles.receiving);
  const descriptions=attributesOf(subject);
  const rows=[];
  for(const [name,r]of map){
    if(!r.incoming.length)continue;
    const early=recognitions(descriptions.get(name),roles.destinations);
    const mark=r.transferred,position=early.position,parts=early.parts;
    const before=early.mean;
    const combined=(mark+before)/2;
    const common=Math.min(mark,before);
    rows.push({name,t:r.t,mark,position,parts,before,combined,common,
      proximity:(mark+position)/2,edge:r.context,shape:early.site,
      accessible:r.incoming.some(q=>q.pass>.5),distance:r.distance});
  }
  return rows;
}
export function orderedDestinations(rows,criterion='combined',scope='all'){
  const available=rows.filter(q=>scope==='all'||scope==='mark'&&!q.t.flat||
    scope==='single'&&q.t.copies===1||scope==='accessible'&&q.accessible);
  return available.sort((a,b)=>b[criterion]-a[criterion]);
}

// A single actor can try several possible destinations. Multiple choices
// do not by themselves imply that more bodies exist. No common colour
// or activation signal is inferred from a statistical nomination.
export function plausibleSites(ranked,limit=3){
  if(!Number.isInteger(limit)||limit<1)throw Error('Invalid site budget');
  const top=ranked.filter(q=>q.combined>.5&&!q.t.flat);
  // A tie cannot be decided by raster order, including at the boundary.
  const cutoff=top[limit]?.combined??-Infinity;
  return top.slice(0,limit).filter(q=>q.combined-cutoff>1e-9);
}
export const movingGoalFields='read offered projected qualified selected alternatives retained visits proposed claimed confirmed tested insufficient changed reopened exhausted interrupted supports dormant';
export const goalStats=()=>Object.fromEntries(movingGoalFields.split(' ').map(k=>[k,0]));
export function proposeSites(view,menu,cells,flags,prior){
  if(!view.tracked||!flags.movingGoals||!flags.movingPriors||prior&&!flags.questionSites)return prior;
  const counts=flags.movingCounts;
  counts.read++;
  const options=orderedDestinations(movingDestinations(view,menu,flags.movingPriors));
  counts.projected+=options.length;
  const selected=plausibleSites(options);
  if(!selected.length)return prior;
  counts.offered++;counts.qualified+=selected.length;
  const indices=selected.map(q=>view.m.cells.indexOf(q.t));
  const sites=indices.map(i=>cells[i]);
  const reasons=selected.map((q,j)=>({i:indices[j],earlier:q.before,contact:q.mark}));
  return {origin:'movement',hue:undefined,sites,reasons,alternatives:true};
}

export function beginSites(g,counts){
  if(!counts||g.frame?.dock?.origin!=='movement')return;
  counts.selected++;
  counts.alternatives+=g.sites.length;
  const records=g.sites.map(i=>({i,appearance:g.m.cells[i].code,attempts:0,active:true}));
  return {records,counts};
}
// Reaching a position can be sufficient, insufficient or accompanied by
// a separate change. A claim of sufficiency is suspended after a public
// counterexample. A change visible at that destination licenses a new
// trial. Merely leaving the position or seeing a clock tick does not.
export function reviseSites(state,g,before,after,map){
  if(!state)return;
  const {records,counts}=state;
  const occupied=after.agents[0],previous=before.agents[0];
  let changed=false;
  for(const r of records){
    if(r.i===occupied){
      if(previous===occupied||!r.active)continue;
      r.active=false;r.attempts++;r.justVisited=true;changed=true;
      counts.insufficient++;counts.visits++;
      continue;
    }
    const now=map.cells[r.i].code;
    if(previous===r.i||r.justVisited){
      // Discover the uncovered support before judging later changes.
      r.justVisited=false;
      if(now!==r.appearance)counts.supports++;
      r.appearance=now;
      continue;
    }
    if(now===r.appearance)continue;
    counts.changed++;
    r.appearance=now;
    if(!r.active&&r.attempts<2){
      r.active=true;counts.reopened++;changed=true;
    }
  }
  if(!changed)return;
  g.sites=records.filter(t=>t.active).map(t=>t.i);
  counts.retained+=g.sites.length;
  if(!g.sites.length)counts.exhausted++;
  return {sites:g.sites.slice(),exhausted:!g.sites.length};
}
