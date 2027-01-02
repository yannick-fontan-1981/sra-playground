// An intervention can be an endomorphism with an unknown successor,
// not necessarily a permutation. Keep the support of a value, its
// appearance and its assignment distinct. Reconsider them after contact.
import {texture,predict,storeTransition} from './transfer-successors.mjs';
import {symmetries} from './finite-symmetries.mjs';
import {key} from '../../factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function discrepancy(a,b){
  const support=v=>v.map(c=>c>=0);
  const inks=v=>[...new Set(v.filter(c=>c>=0))].sort((x,y)=>x-y);
  const differ=[];
  if(!same(support(a),support(b)))differ.push('shape');
  if(!same(inks(a),inks(b)))differ.push('material');
  if(!differ.length&&!same(a,b))differ.push('placement');
  return differ;
}

// The first occupied cell may itself have been a control. Inspect only
// its last unobscured image. Do not infer a role from a hidden contour.
export function priorSurface(x,h,scene,g,options){
  if(!scene||!h.from||!h.focus||options.onlyPresentSite||!x.bar?.segmented)return;
  const dx=h.focus.at[0]-h.from[0],dy=h.focus.at[1]-h.from[1];
  if(Math.abs(dx)+Math.abs(dy)!==h.pitch)return;
  const u=x.sites.get(key(x.pose));
  if(!u||u.distinct)return;
  const [l,t,r,b]=u.box,values=[];
  if(!g.spend('inspected',(r-l+1)*(b-t+1)*2))return;
  let inset=true;
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
    const v=scene.rows[j]?.[i];
    if(v==null)return;
    values.push(v);
    if(v===h.floor)continue;
    if(j===t||j===b||i===l||i===r)inset=false;
    const item=scene.label([i,j]);
    if(!item||item.x<Math.min(l,l-dx)||item.r>Math.max(r,r-dx)||
      item.y<Math.min(t,t-dy)||item.s>Math.max(b,b-dy))return;
  }
  if(new Set(values).size<2)return;
  Object.assign(u,{token:values.join(','),distinct:true,inset,filled:!values.includes(h.floor)});
  return u;
}

// A prominent internal mark on an otherwise traversable support
// suggests a place to investigate. This is not an access certificate.
export function potential(x,floor,g,options){
  const stations=new Map();
  for(const site of x.sites.values()){
    if(!site.distinct||x.possible?.has(site.index))continue;
    const ink=site.token.split(',').map(Number);
    if(!g.spend('inspected',ink.length))return;
    if(!site.inset&&!site.filled&&ink.filter(v=>v===floor).length*2<ink.length)continue;
    stations.set(site.index,{signature:texture(site,floor,g),role:[],seen:new Map(),visits:0});
  }
  if(!stations.size&&!x.window)return;
  const need=discrepancy(x.report.readings,x.report.requirements);
  if(!need.length)return;
  x.interventions={stations,initial:need,ready:false};
  return {need,addresses:[...stations.keys()]};
}
export function amend(x,site,prior,seen,g,options){
  const m=x.interventions;
  if(!m)return;
  const a=m.stations.get(site.index);
  if(!a)return;
  if(!g.spend('comparisons',8*prior.length))return;
  const changed=discrepancy(prior,seen),id=prior.join('/'),stored=a.seen.get(id);
  if(!options.noQuotient&&changed.length&&!changed.includes('material')){
    const maps=symmetries(x.reading,prior,seen,g);
    if(!maps)return;
    if(maps.length)changed.splice(0,changed.length,'placement');
    if(!options.noOperator){
      a.maps=a.maps?a.maps.filter(t=>maps.some(v=>same(t,v))):maps;
      if(a.maps.length)a.examined=(a.examined??0)+1;
    }
  }
  storeTransition(x,a,prior,seen,g);
  const borrowed=x.projection?.borrowed;
  if(borrowed&&x.projection.next.site===site.index){
    if(same(seen,borrowed.values))a.accepted=(a.accepted??0)+1;
    else a.denied=true;
  }
  a.visits++;
  if(stored&&!same(stored,seen))a.unstable=true;
  if(!options.noSuccessor)a.seen.set(id,seen);
  if(!changed.length||a.seen.has(seen.join('/'))){
    a.closed=true;
    (a.redundant??=new Set()).add(seen.join('/'));
  }
  for(const k of changed)if(!a.role.includes(k))a.role.push(k);
  // Do not replace a valid permutation by a less constrained
  // successor relation. A multiplicity change is an actual refutation.
  if(!g.spend('comparisons',prior.length*2))return;
  const counts=new Map();
  for(const i of prior)counts.set(i,(counts.get(i)??0)+1);
  for(const i of seen)counts.set(i,(counts.get(i)??0)-1);
  if(options.everyEffect&&changed.length||[...counts.values()].some(n=>n!==0))m.ready=true;
  return {change:changed,reused:a.accepted??0,withheld:!!a.denied,roles:a.role.slice(),evidence:a.visits,closed:!!a.closed,
    compatible:!a.unstable,returns:a.seen.size};
}
export function proposal(x,site,g,options,cost,why){
  const a=x.interventions?.stations.get(site);
  if(!a)return;
  const actual=a.seen.get(x.report.readings.join('/'))??
    (a.maps?.length===1?a.maps[0].map(i=>x.report.readings[i]):undefined);
  const borrowed=actual?null:predict(x,a,g,options,cost,why);
  return {actual:actual??borrowed?.values,borrowed,role:a.role,
    verify:!!actual&&a.examined===1||!!borrowed&&(!a.accepted||options.remeasure),untested:a.visits===0};
}
// If positions and substances can vary together, preserve each shared
// substance and the equality pattern of the others. Background is fixed.
export function renaming(a,b){
  if(a.length!==b.length)return false;
  const left=new Set(a),right=new Set(b),pairs=new Map(),back=new Map();
  for(let i=0;i<a.length;i++){
    const u=a[i],v=b[i];
    if((u<0||v<0||right.has(u)||left.has(v))&&u!==v)return false;
    if(pairs.has(u)&&pairs.get(u)!==v||back.has(v)&&back.get(v)!==u)return false;
    pairs.set(u,v);back.set(v,u);
  }
  return true;
}
export function interested(x,g,options){
  const m=x.interventions;
  const need=discrepancy(x.report.readings,x.report.requirements);
  const dual=need.includes('material');
  if(!options.noQuotient&&need.includes('shape')&&(!dual||!options.separateQuotients)){
    if(dual&&!g.spend('comparisons',x.report.readings.length*8*8))return;
    const maps=symmetries(x.reading,x.report.readings,x.report.requirements,g,dual?renaming:undefined);
    if(!maps)return;
    if(maps.length)need.splice(need.indexOf('shape'),1,'placement');
  }
  if(!need.length)return {need,candidates:[{id:key(x.location),kind:'complete',rank:0}]};
  const candidates=[];
  for(const [id,t]of m.stations){
    if(!g.spend('comparisons',1+t.role.length+need.length,1))return;
    // A closed orbit exhausts *that input*. It says nothing about the
    // orbit after a separate intervention has changed the input.
    const exhausted=t.closed&&(options.globalClose||t.redundant?.has(x.report.readings.join('/')));
    if(t.unstable||exhausted||options.singleUseOnly&&t.visits)continue;
    const useful=t.role.some(r=>need.includes(r));
    if(t.visits&&!useful&&!options.ignorePurpose)continue;
    const prior=!t.visits&&t.prior?.length?t.prior:null;
    const relevant=prior?.some(r=>need.includes(r));
    candidates.push({id,kind:t.visits?'continue':'probe',prior,rank:useful?0:!prior||relevant?1:2});
  }
  return {need,candidates};
}
