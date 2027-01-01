// Evidence has a location and a lifetime. A changed premise can buy
// another measurement, never a claim that the old obstacle has vanished.
import {unit,key,at,vector} from '../../factors/scene.mjs';
import {compileQuestion} from './question-methods.mjs';
import {generation} from './generation.mjs';
import {feature,coincide,aperture,relocate,translate} from './effect-observation.mjs';

const justify=compileQuestion([
  ['unlicensed','missing-witness'],
  ['unlicensed','separate-motion'],
  ['separate-motion','projected','contrary-return'],
  ['unlicensed','occlusion','new-actor'],
  ['unlicensed','new-occupancy','incompatible-contact'],
  ['worth-retesting','comparable','unresolved','affordable'],
  ['worth-retesting','contrary-credit','verified-source'],
  ['comparable','same-place','same-operation'],
  ['comparable','role-proved','relation-carried'],
  ['unresolved','disputed','new-circumstance'],
  ['new-circumstance','local-change','field-observed'],
  ['new-circumstance','public-unlock'],
  ['affordable','one-step','read-budget'],
  ['affordable','proof-preserved','read-budget']
]);

function conclude(relation,subject,known,options,cost,remaining){
  const ask={relation,subject,known,remaining};
  const answer=justify(ask,cost,{join:!options.shortReview,
    equipped:options.localClosure,reverse:options.reverseReview,flat:options.flatReview},2);
  return {ask,way:answer.way??null,path:answer.path??null,work:answer.work,
    stop:answer.stop??answer.proof?.stop??null,certain:!!answer.permission};
}

// Record the obligations of this prediction, not an immutable union.
// Signatures are never a test of identity under occlusion.
export function materialize(group,anchor,scene,g){
  if(group.length<2)return;
  if(!g.spend('links',group.length))return;
  const members=[];
  for(const t of group.slice(1)){
    const u=scene.label(t.point);
    if(!u||!g.spend('inspected',u.area))return;
    const shape=u.mask.map(([i,j])=>vector(anchor.at,[u.x+i,u.y+j]));
    members.push({kind:t.kind,offset:vector(anchor.at,t.at),color:u.color,shape,
      corners:[[u.x,u.y],[u.r,u.s]].map(p=>vector(anchor.at,p))});
  }
  return members;
}
export function projectAssembly(h,expected,g){
  if(!h.coherence?.length)return;
  if(!g.spend('links',h.coherence.length))return;
  return h.coherence.map(t=>at(expected,t.offset));
}
// A boundary can disappear when two same-coloured regions meet. In
// that case require actual flux in both directions and full occupancy
// of the projected mask. A prefabricated patch does not satisfy this.
function registered(t,h,before,scene,to,g){
  if(!g.spend('comparisons',t.shape.length*4))return;
  let complete=0,entered=0,left=0;
  for(const v of t.shape){
    const [x,y]=at(to,v),[a,b]=at(h.focus.at,v);
    const seen=scene.rows[y]?.[x]===t.color;
    if(seen)complete++;
    if(seen&&before.rows[y]?.[x]!==t.color)entered++;
    if(before.rows[b]?.[a]===t.color&&scene.rows[b]?.[a]!==t.color)left++;
  }
  return {size:t.shape.length,complete,entered,left,
    retained:complete===t.shape.length&&entered>0&&left>0};
}
export function checkAssembly(h,before,scene,marker,prediction,options,cost){
  if(!h.coherence?.length||!prediction.members)return;
  const g=generation(cost,'sustained-coupling');
  const out={work:g.stats,prior:h.parts,held:[],unknown:[],separated:[],remaining:[]};
  const ref=feature(scene.label(marker.point)),parts=[ref];
  const checked=[];
  const moving=coincide(marker.to,prediction.expected);
  let different=false;
  if(!g.spend('inspected',h.coherence.length*4))return {...out,stop:'capacity'};
  for(const [i,t]of h.coherence.entries()){
    const witness=relocate({kind:t.kind,at:at(h.focus.at,t.offset),copies:1},scene,g);
    const should=moving?prediction.members[i]:at(marker.to,t.offset);
    if(!witness&&!options.strictBoundary){
      const evidence=registered(t,h,before,scene,marker.to,g);
      if(!evidence)return {...out,stop:'capacity'};
      (out.fragments??=[]).push({i,...evidence});
      if(evidence.retained){
        const box=t.corners.flatMap(v=>at(marker.to,v));
        parts.push({box});
        out.held.push(i);checked.push(t);
        continue;
      }
    }
    if(!witness){out.unknown.push(i);continue}
    if(!coincide(witness.to,should)){
      different=true;
      out.separated.push({i,expected:should,actual:witness.to});continue;
    }
    parts.push(feature(scene.label(witness.point)));
    out.held.push(i);checked.push(t);
  }
  if(g.stats.cuts.length)return {...out,stop:'capacity'};
  if(!different&&!out.unknown.length)return {...out,retained:true};
  const known=['projected'];
  if(different)known.push('contrary-return');
  if(out.unknown.length)known.push('missing-witness');
  const answer=conclude('unlicensed',key(ref.at),known,options,cost,1);
  out.answer=answer;
  out.remaining=checked;
  out.frame=aperture(parts);
  out.principal=ref;
  out.apply=answer.certain&&!options.cutReview&&!options.keepUnion;
  out.verdict=different?'contradicted':'unmeasured';
  return out;
}

// A revised extent changes the meaning of 'contact with this place'.
// Retain the records for audit, never transport them to a smaller body.
export function narrow(h,review){
  if(!review?.apply)return;
  h.parts=review.remaining.length+1;
  h.coherence=review.remaining;
  h.box=review.frame;
  review.released={contacts:h.visits.length,prohibitions:h.blocked.length,
    commands:h.route?.commands?.length??0};
  h.route=null;
  h.visits=[];
  h.blocked=[];
}

function sample(scene,box,g){
  const [x,y,r,b]=box;
  if(x<0||y<0||r>=scene.w||b>=scene.h||!g.spend('inspected',(r-x+1)*(b-y+1)))return;
  const values=[];
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)values.push(scene.rows[j][i]);
  g.held(values.length);
  return values.join(',');
}
// Attribute a local difference only to the extent that its support
// is local. One neighbouring ring suffices to detect an event crossing
// the footprint. A remote copy is irrelevant to a separate local event.
function ring(scene,frame,g){
  const [x,y,r,b]=frame;
  if(!g.spend('inspected',2*(r-x+b-y+2)))return;
  const values={};
  const read=(i,j)=>{values[key([i,j])]=scene.rows[j]?.[i]??null};
  for(let i=x;i<=r;i++){read(i,y-1);read(i,b+1)}
  for(let j=y;j<=b;j++){read(x-1,j);read(r+1,j)}
  return values;
}
function attribution(scene,edge,state,g){
  const [x,y,r,b]=edge.footprint;
  const cells=(r-x+1)*(b-y+1);
  if(!g.spend('comparisons',cells*10))return;
  const old=edge.states[0].split(',').map(Number),now=state.split(',').map(Number);
  const w=r-x+1,visited=new Set();
  const result={changed:0,contained:0,crossing:0};
  for(let i=0;i<cells;i++){
    if(visited.has(i)||old[i]===now[i])continue;
    const frontier=[i];
    let crossing=false;
    visited.add(i);
    for(let j=0;j<frontier.length;j++){
      const at=frontier[j],a=x+at%w,c=y+Math.floor(at/w);
      for(let d=1;d<=4;d++){
        const [u,v]=unit[d],ix=a+u,iy=c+v;
        if(ix<x||ix>r||iy<y||iy>b){
          if(edge.ring[key([ix,iy])]===old[i]&&scene.rows[iy]?.[ix]===now[i])crossing=true;
          continue;
        }
        const k=ix-x+(iy-y)*w;
        if(!visited.has(k)&&old[k]===old[i]&&now[k]===now[i]){frontier.push(k);visited.add(k)}
      }
    }
    result.changed+=frontier.length;
    result[crossing?'crossing':'contained']+=frontier.length;
    g.held(frontier.length+visited.size);
  }
  return result;
}
const match=(edge,h,d)=>coincide(h.focus.at,edge.from)&&d===edge.d;
export function rejectPassage(h,before,d,g,options){
  const prev=h.blocked.find(t=>match(t,h,d));
  const footprint=options.worldwide?[0,0,before.w-1,before.h-1]:translate(h.box,unit[d],h.pitch);
  const state=sample(before,footprint,g);
  const entry=prev??{from:h.focus.at,d,footprint,states:[],attempts:0};
  if(!prev){
    entry.ring=ring(before,footprint,g);
    if(!entry.ring)entry.permanent=true;
    h.blocked.push(entry);
  }
  entry.attempts++;
  if(!state||!g.spend('comparisons',state.length*(entry.states.length+1)))entry.permanent=true;
  else if(!entry.states.includes(state))entry.states.push(state);
  return {frame:footprint,recognized:!!state,attempts:entry.attempts,contexts:entry.states.length};
}

export function reopen(h,scene,menu,remaining,g,cost,options,trace){
  if(!h.blocked.length)return;
  if(!g.spend('comparisons',h.blocked.length*(menu.length+1)))return;
  const proven=new Set();
  for(const edge of h.blocked){
    if(!edge.footprint||edge.permanent||!menu.includes(edge.d)||
       !coincide(h.focus.at,edge.from))continue;
    const state=sample(scene,edge.footprint,g);
    if(!state||!g.spend('comparisons',state.length*(edge.states.length+1)))break;
    const change=!edge.states.includes(state);
    const entry={frame:edge.footprint,from:edge.from,d:edge.d,prior:edge.attempts,
      changed:change,alternative:'unrelated-decoration'};
    (trace.renewal??=[]).push(entry);
    if(!change||edge.attempts>1)continue;
    const region=attribution(scene,edge,state,g);
    if(!region)break;
    entry.region=region;
    const known=['same-place','same-operation','field-observed','disputed'];
    if(region.contained||options.noMargin)known.push('local-change');
    if(region.crossing)known.push('wider-change');
    if(remaining>=1)known.push('one-step');
    if(cost.budget.probes&&cost.budget.investigations)known.push('read-budget');
    const answer=conclude('worth-retesting',key(edge.from)+'/'+edge.d,known,options,cost,remaining);
    entry.answer=answer;
    if(answer.certain&&!options.cutReview&&!options.keepRefusal)proven.add(edge.d);
  }
  return proven;
}

export function settlePassage(h,d){
  const edge=h.blocked.find(t=>match(t,h,d));
  if(edge)h.blocked=h.blocked.filter(t=>t!==edge);
  return edge?{prior:edge.attempts,context:'current-only'}:null;
}
