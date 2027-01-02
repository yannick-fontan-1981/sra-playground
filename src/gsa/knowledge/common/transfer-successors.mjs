// Within one start only. A successor clause says which roles survive a
// contact with a kind of mark. No place, order of visits or gesture is kept.
import {consult} from './successor-services.mjs';
import {impressions} from './scaled-observations.mjs';
import {align} from './witness-continuity.mjs';
import {generation} from './generation.mjs';
import {gcd} from '../../factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const unique=row=>[...new Set(row.filter(v=>v>=0))];
const encode=(values,palette)=>values.map(v=>v<0?-1:palette.indexOf(v));

export function texture(site,floor,g){
  const [x,y,r,b]=site.box,w=r-x+1,h=b-y+1;
  if(!g.spend('inspected',4*w*h))return;
  const v=site.token.split(',').map(Number);
  let stride=gcd(w,h);
  for(let i=0;i<v.length&&stride>1;i++){
    if(i%w&&v[i]!==v[i-1])stride=gcd(stride,i%w);
    if(i>=w&&v[i]!==v[i-w])stride=gcd(stride,Math.floor(i/w));
  }
  const out=[];
  for(let j=0;j<h;j+=stride)for(let i=0;i<w;i+=stride)
    out.push(v[j*w+i]===floor?-1:v[j*w+i]);
  return [w/stride,h/stride,...encode(out,unique(out))].join('/');
}

function describe(x,a,v){
  const palette=unique(v);
  const {width,height}=x.reading;
  const encoding=encode(v,palette);
  return {palette,word:{core:encoding.join('/'),scope:[width,height,a.signature].join(':'),
    traits:{material:palette.join('/')}}};
}
function law(x,a,prior,next,g){
  if(!g.spend('formed',prior.length*6))return;
  const {palette,word}=describe(x,a,prior);
  if(next.some(v=>v>=0&&!palette.includes(v)))return;
  return {word,output:encode(next,palette)};
}
// A relation on values can survive a change of their positions. Demand
// a single total image of each observed value, including preserved ones.
// Two historical readings that disagree on any required value veto reuse.
export function correspondence(a,b,g){
  if(a.length!==b.length||!g.spend('comparisons',a.length*4))return;
  const map=new Map(),back=new Map();
  for(let i=0;i<a.length;i++){
    const u=a[i],v=b[i];
    if((u<0||v<0)&&u!==v||map.has(u)&&map.get(u)!==v||back.has(v)&&back.get(v)!==u)return;
    map.set(u,v);back.set(v,u);
  }
  if([...map].some(([u,v])=>u!==v))return [...map];
}

function add(rows,signature,pairs,g){
  if(!pairs||!g.spend('links',pairs.length*2))return;
  let maps=rows.get(signature);
  if(!maps)rows.set(signature,maps=new Map());
  for(const [u,v]of pairs)maps.set(u,maps.has(u)&&maps.get(u)!==v?null:v);
}
export function substitution(x,a,v,g,options){
  const m=x.interventions;
  if(!a.signature||a.denied||options.literalValues||!m.substitutions)return;
  const here=m.substitutions.get(a.signature),previous=m.priorValues?.get(a.signature);
  if(!here&&!previous||!g.spend('comparisons',v.length*4))return;
  let retrieval=false;
  const values=v.map(u=>{
    if(here?.has(u))return here.get(u);
    retrieval=true;
    return previous?.get(u);
  });
  if(values.some(t=>t==null)||same(values,v)||unique(values).length!==unique(v).length)return;
  return {values,matched:1,verified:a.accepted??0,adapted:true,by:'values',retrieval};
}
export function storeTransition(x,a,prior,next,g){
  if(!x.interventions.dictionary||!a.signature||same(prior,next))return;
  add(x.interventions.substitutions,a.signature,correspondence(prior,next,g),g);
  const clause=law(x,a,prior,next,g);
  if(!clause)return;
  const items=x.interventions.observed;
  if(!g.spend('comparisons',items.length*(next.length+1)))return;
  if(!items.some(t=>t.word.scope===clause.word.scope&&t.word.core===clause.word.core&&
    t.word.traits.material===clause.word.traits.material&&same(t.output,clause.output)))items.push(clause);
}
// Transport a clause through an independently observed change of frame.
// Read the input in that frame, apply the old relation, then undo the
// change of frame on the predicted output. No gesture or direction is kept.
export function conjugate(map,values){
  const out=[];
  for(let i=0;i<map.length;i++)out[map[i]]=values[i];
  return out;
}

function inAnotherFrame(x,a,v,g,options){
  const m=x.interventions;
  const bank=m.frames?.get(x.reading.width+'/'+x.reading.height);
  if(!bank?.length||options.fixedCoordinates||a.role.length&&!a.role.includes('shape'))return;
  const versions=[];
  for(const map of bank){
    if(!g.spend('formed',v.length*7,1))return;
    const candidate=literal(x,a,map.map(j=>v[j]),g,options);
    if(!candidate)continue;
    const values=conjugate(map,candidate.values);
    if(versions.length&&!same(versions[0].values,values))return;
    versions.push({...candidate,values,by:'change-of-frame',map});
  }
  return versions[0]&&{...versions[0],versions:versions.length};
}

// Only a map that survived multiple contacts can license reinterpretation
// of another service. Its powers amount to repeated application of the
// very same change. A previously unseen symmetry is never postulated.
function inheritedMaps(x,m,frames,g){
  const key=x.reading.width+'/'+x.reading.height;
  const kept=new Map(frames),bank=(kept.get(key)??[]).slice();
  if(!g.spend('links',kept.size+bank.length+m.stations.size))return;
  for(const station of m.stations.values()){
    if(station.unstable||station.maps?.length!==1||!(station.examined>1))continue;
    const [map]=station.maps;
    let next=map;
    for(;;){
      if(!g.spend('comparisons',next.length*(bank.length+2)))return;
      if(next.every((v,i)=>v===i)||bank.some(p=>same(p,next)))break;
      bank.push(next);
      next=map.map(j=>next[j]);
    }
  }
  if(bank.length)kept.set(key,bank);
  return kept;
}

// Construct the question from the measured deficit. A familiar type of
// mark is a clue. It is never a licence to invent a missing outcome.
function grounds(x,a,v,g,options){
  const m=x.interventions,old=m.dictionary;
  if(!old||!g.spend('comparisons',old.length*4+v.length*7+5))return;
  const {word,palette}=describe(x,a,v);
  const local=m.substitutions.get(a.signature),carried=m.priorValues.get(a.signature);
  const inputs=[...new Set(v)];
  const images=inputs.map(i=>local?.has(i)?local.get(i):carried?.get(i));
  const total=!options.literalValues&&images.every(i=>i!=null)&&!same(images,inputs)&&
    new Set(images).size===inputs.length;
  const evidence=old.filter(q=>q.word.scope===word.scope);
  const exact=evidence.filter(q=>q.word.core===word.core);
  const maps=m.frames.get(x.reading.width+'/'+x.reading.height)??[];
  if(!g.spend('comparisons',maps.length*(v.length*3+1)))return;
  const invertible=maps.length&&maps.every(p=>p.length===v.length&&
    p.every(i=>Number.isSafeInteger(i)&&i>=0&&i<v.length)&&new Set(p).size===v.length);
  return {complete:v.length===x.reading.width*x.reading.height,
    'change-testable':!a.unstable&&!a.denied,'shared-marker':!!a.signature&&!!(evidence.length||local||carried),
    'all-values-bound':total,'earlier-step':!!evidence.length,
    'same-pattern':!!exact.length,'different-pattern':!exact.length,
    'measured-map':!options.fixedCoordinates&&!!maps.length&&(!a.role.length||a.role.includes('shape')),
    'complete-inverse':!!invertible&&!options.noInverse,'same-values':!!exact.length&&
      exact.every(t=>t.word.traits.material===word.traits.material),
    'preservable-classes':!!palette.length,'conversion-allowed':!options.identityOnly};
}

export function predict(x,a,g,options,cost,why){
  const v=x.report.readings;
  if(options.fixedSuccessor){
    const value=substitution(x,a,v,g,options);
    if(value)return value;
    if(!x.interventions.dictionary?.length||!a.signature||a.denied)return;
    return literal(x,a,v,g,options)??inAnotherFrame(x,a,v,g,options);
  }
  const facts=grounds(x,a,v,g,options);
  if(!facts)return;
  const service=consult(facts,cost,g,options);
  if(!service)return;
  why.service=service;
  const selected=service.suppressed??service.selected;
  const call=selected.includes('pointwise')?substitution:selected.includes('unaltered')?literal:
    selected.includes('reindex')?inAnotherFrame:undefined;
  if(!call)return;
  const permitted=selected.includes('stable')?{...options,identityOnly:true}:options;
  const result=call(x,a,v,g,permitted);
  service.outcome=result?'projected':'unresolved';
  if(!service.suppressed)return result;
}
function literal(x,a,v,g,options){
  const old=x.interventions.dictionary;
  if(!g.spend('formed',v.length*4))return;
  const {word,palette}=describe(x,a,v);
  const match=align(old.map(t=>t.word),[word],options.identityOnly?[]:['material'],g,{full:true});
  if(match.lack||!match.retained.length||!g.spend('comparisons',match.retained.length*v.length))return;
  const rows=match.retained.map(t=>old[t.from].output);
  if(!rows.every(t=>same(rows[0],t)))return;
  const values=rows[0].map(j=>j<0?-1:palette[j]);
  if(values.some(t=>t==null))return;
  return {values,matched:rows.length,verified:a.accepted??0,
    adapted:!match.retained.some(t=>!t.changed.length)};
}

export function vocabulary(){
  let frames=new Map(),learnedFrames;
  let memory=[],roles=new Map(),values=new Map(),pending,interests,changes;
  return {
    boundary(revoked){
      memory=revoked||!pending?[]:pending;
      roles=revoked||!interests?new Map():interests;
      values=revoked||!changes?new Map():changes;
      frames=revoked||!learnedFrames?new Map():learnedFrames;
      learnedFrames=undefined;
      pending=interests=changes=undefined;
    },
    // A tentative decomposition of a receiver and an independent body
    // competes with the memory of a manipulable reading. Look for the
    // old relation at two scales before committing the search allowance.
    compatible(scene,g){
      if(!memory.length||!g.spend('links',memory.length))return;
      const visible=impressions(scene,g);
      for(const view of visible){
        if(!g.spend('comparisons',visible.length+view.values.length*3+memory.length))return;
        const pattern=encode(view.values,unique(view.values)).join('/');
        const scope=[view.width,view.height,''].join(':');
        if(!memory.some(t=>t.word.scope.startsWith(scope)&&t.word.core===pattern))continue;
        const nearby=visible.filter(v=>v.field&&v.width===view.width&&v.height===view.height&&v.step<view.step);
        if(nearby.length)return {reading:view.box,compatible:nearby.map(t=>t.box)};
      }
    },
    attach(x,g,options){
      const m=x.interventions;
      if(!m||!g.spend('links',memory.length+1))return;
      m.observed=[];m.dictionary=memory;m.frames=frames;
      m.substitutions=new Map();m.priorValues=values;
      if(!options.noRoleTransfer&&g.spend('links',m.stations.size*3)){
        m.types=roles;
        for(const t of m.stations.values())t.prior=roles.get(t.signature);
      }
      return memory.length;
    },
    settle(x,cost){
      const m=x.interventions;
      if(!m?.dictionary||x.projection?.transition?.kind!=='complete')return;
      const g=generation(cost,'retain-measured-relations');
      const terms=memory.slice();
      for(const row of m.observed){
        if(!g.spend('comparisons',terms.length*(3+row.output.length)))return;
        if(!terms.some(t=>t.word.core===row.word.core&&t.word.scope===row.word.scope&&
          t.word.traits.material===row.word.traits.material&&same(t.output,row.output)))terms.push(row);
      }
      if(!g.spend('links',roles.size+m.stations.size*4))return;
      interests=new Map(roles);
      for(const t of m.stations.values()){
        if(!t.visits||!t.signature||t.unstable||!t.role.length)continue;
        const found=interests.get(t.signature)??[];
        interests.set(t.signature,[...new Set(found.concat(t.role))]);
      }
      const fresh=new Map();
      for(const dict of [values,m.substitutions]){
        for(const [k,t]of dict)add(fresh,k,[...t],g);
      }
      learnedFrames=inheritedMaps(x,m,frames,g);
      if(g.stats.cuts.length){interests=learnedFrames=undefined;return}
      changes=fresh;
      pending=terms;
      return {work:g.stats,previous:memory.length,learned:terms.length-memory.length,available:terms.length,
        signatures:interests.size,frames:learnedFrames.get(x.reading.width+'/'+x.reading.height)?.length??0};
    }
  };
}
