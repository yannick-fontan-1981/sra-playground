// Episode-local experience. A move and a credit are different public
// outcomes. A credit without pixels cannot establish a displacement.
import {recognizeAgain} from './recognize-again.mjs';
import {layouts} from '../../factors/lattice.mjs';
import {shapeOf} from '../../factors/site-roles.mjs';
import {vector} from '../../factors/scene.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {resolveMarks,createAssociations} from './role-evidence.mjs';
import {buildLineage,applies} from './lineage.mjs';

const same=(a,b)=>canonical(a)===canonical(b);
const sort=(a,b)=>a<b?-1:a>b?1:0;
const order=xs=>[...new Set(xs)].sort(sort);
const kinds=['bearer','receiver'];
const effect='distinguish-occurrences';
const roles={image:'appearance',missing:'open-role',support:'experience'};
function contract(kind,observed,forecast,counterexample){
  return {key:kind,revision:1,category:'principle',functions:['reasoning','mobilization'],
    status:'admitted',origin:'declared',roles,links:[],effect,
    conditions:{necessary:[['image','repeated',true],['missing',kind,true],['support',kind,true]],
      sufficient:[],supposed:[['image','corresponding',true]],unknown:[],exclude:[]},
    invariants:['independent-confirmations','no-historical-command'],forecast,
    resources:['visible-marks','local-evidence'],holds:['only-current-universe'],
    sideEffects:['incidental-correlation'],failures:[counterexample,'ambiguous-correspondence'],
    time:'until-incompatible-observation',release:'unresolved-after-mismatch',
    operation:{effect,form:'constraint',limit:1,input:Object.values(roles),output:[kind],
      interrupt:'absent-or-disputed',terms:[observed]},
    scope:{verified:[],assumed:['same-functional-shape'],open:['changed-local-rule'],exceptions:[]},
    evidence:[],revisionRule:'retain-independent-signatures-and-suspend-conflicts'};
}
export const contracts=immutable([
  contract('bearer','confirmed-arrival','origin-may-move','stationary-mark'),
  contract('receiver','credit-after-contact','end-may-cause-credit','arrival-without-completion')
]);
function locate(scene,cost){
  const areas=layouts(scene);
  const n=areas.reduce((s,t)=>s+t.cells.length,0);
  if(!n||!cost.assess(0,n))return;
  const index=new Map(),grid=new WeakMap();
  for(const group of areas)for(const c of group.cells){
    const k=canonical(c.source);
    if(!index.has(k))index.set(k,[]);
    index.get(k).push(c);
    grid.set(c,group);
  }
  return (p,local)=>local?(index.get(canonical(p))??[]).filter(c=>grid.get(c)===grid.get(local)):
    index.get(canonical(p))??[];
}
const read=cells=>resolveMarks(cells).value;
const link=(shape,pattern)=>canonical([shape,pattern]);

// A projector is summoned by a missing role in the current scene.
// Neither the observations nor this query contain the preferred control.
export function roleHistory({mode='passive',minimum=2,direct=false,flat=false,preserve='request'}={}){
  if(!['request','earlier','visible'].includes(preserve)||!['passive','withheld','bearer','receiver','both','forget'].includes(mode)||
    !Number.isSafeInteger(minimum)||minimum<1||minimum>32||typeof flat!=='boolean')throw Error('Invalid historical rights');
  const registry=direct?undefined:buildLineage(contracts);
  let memory=createAssociations();
  const moves=new Map();
  let episode=0,latest,retained;
  const carried=()=>[...moves.values()].filter(t=>t.episodes.size>=minimum);
  function facts(){
    return {bearers:[...moves.values()].map(t=>({pattern:t.pattern,shape:t.shape,episodes:[...t.episodes]})),
      receivers:memory.claims(),threshold:minimum};
  }
  function reset(change){
    if(!change){
      episode++;
      if(mode==='forget'){memory=createAssociations();moves.clear()}
    }
    latest=retained=undefined;
  }
  function before(state,command,forecasts,cost){
    if(!command.p)return;
    const forecast=forecasts.find(t=>t.change==='arrival'&&same(t.to,command.p));
    if(!forecast||cost.available<2)return;
    const at=locate(state.scene,cost);
    if(!at||!cost.assess(1,6))return;
    const origins=at(forecast.from),destinations=at(forecast.to);
    const origin=read(origins),target=read(destinations);
    const shapes=order(origins.flatMap(c=>at(forecast.to,c).filter(d=>d!==c)
      .map(d=>canonical(shapeOf(vector(c.p,d.p))))));
    return {target:forecast.target,mark:target??null,...forecast.parallel&&{ambiguousArrival:true},
      motion:origin&&shapes.length===1?{pattern:origin.pattern,shape:JSON.parse(shapes[0])}:null};
  }
  function after(prospect,response){
    if(!prospect)return;
    const outcome=response.reads.find(t=>t.relation==='contact');
    if(response.credit){
      if(prospect.ambiguousArrival)return {measured:'none',reason:'unseen-arrival'};
      if(!prospect.mark)return {measured:'none',reason:'absent-sign'};
      memory.learn({value:prospect.mark,status:'associated',
        condition:'arrival-anticipated-credit-observed'},episode);
      return {measured:'receiver',status:'associated',identity:prospect.mark.pattern};
    }
    const m=prospect.motion;
    if(!m||outcome?.status!=='confirmed'||outcome.at!==prospect.target||!(outcome.retained>0))
      return {measured:'none',reason:outcome?.status??'unknown'};
    const id=link(m.shape,m.pattern);
    if(!moves.has(id))moves.set(id,{...m,episodes:new Set()});
    moves.get(id).episodes.add(episode);
    return {measured:'bearer',status:'corroborated',identity:id};
  }
  function access(values,cost){
    if(cost.available<contracts.length+2)return {offers:[],reason:'width'};
    const result=direct?{offers:contracts.filter(c=>applies(c,values).status==='true').map(c=>c.operation),
      examined:contracts.length}:registry.request({effect,roles:Object.values(roles),values},{flat});
    if(!cost.assess(result.offers.length,8*result.examined))return {offers:[],reason:'price'};
    return {offers:order(result.offers.flatMap(t=>t.output)),examined:result.examined,
      reason:result.reason??(result.offers.length?null:'no-applicable-operation')};
  }
  function consult(scene,fields,cost){
    latest=undefined;
    if(!fields.length)return;
    const where=h=>canonical(h.points[h.start].p);
    const a=order(fields.map(where)),z=order(fields.flatMap(h=>h.goals.map(i=>canonical(h.points[i].p))));
    const missing={bearer:a.length>1,receiver:z.length>1};
    if(!missing.bearer&&!missing.receiver)return;
    const available=carried(),targets=memory.exportFacts(minimum);
    const support={bearer:available.length>0,receiver:targets.length>0};
    const question={image:{repeated:true},missing,support};
    const request=access(question,cost);
    latest={question,request,origins:a.length,possibilities:z.length,bindings:[],offered:[],admitted:[]};
    if(!request.offers.length)return;
    const at=locate(scene,cost);
    const marks=new Map(targets.map(t=>[t.pattern,t]));
    const laws=new Set(available.map(t=>link(t.shape,t.pattern)));
    if(!at||!cost.assess(0,fields.length*2+fields.reduce((s,t)=>s+t.goals.length,0))){
      latest.lack='reading-limit';return;
    }
    const claim=(kind,allowed)=>allowed.includes(kind);
    const candidates=fields.map(h=>{
      const x=read(at(h.points[h.start].p));
      const origin=!!(x&&h.condition.shape&&laws.has(link(h.condition.shape,x.pattern)));
      const goals=h.goals.filter(i=>marks.has(read(at(h.points[i].p))?.pattern));
      const positions=goals.map(i=>h.points[i].p);
      latest.bindings.push({from:h.points[h.start].p,origin,positions});
      return {h,origin,goals};
    });
    const identified=order(candidates.filter(x=>x.origin).map(x=>where(x.h)));
    const ends=order(latest.bindings.flatMap(x=>x.positions.map(p=>canonical(p))));
    const usable=request.offers.filter(k=>(k==='bearer'?identified:ends).length===1);
    latest.offered=usable;
    if(usable.includes('receiver'))latest.receiver=read(at(JSON.parse(ends[0]))).pattern;
    const allowed=usable.filter(k=>mode==='both'||mode===k);
    if(!allowed.length)return;
    const chosen=candidates.filter(t=>(!claim('bearer',allowed)||t.origin)&&
      (!claim('receiver',allowed)||t.goals.length===1));
    if(!chosen.length){latest.lack='incompatible-roles';return}
    latest.admitted=allowed;
    return chosen.map(t=>claim('receiver',allowed)?{...t.h,goals:t.goals}:t.h);
  }
  // If a projected operation is lost, retain separate evidence of its
  // endpoint only if that evidence can be located in the present world.
  function reconsider(scene,cost){
    if(preserve==='request'||latest?.offered.includes('receiver'))return;
    const evidence=memory.exportFacts(minimum);
    if(!evidence.length||mode!=='both'&&mode!=='receiver')return;
    const r=recognizeAgain(evidence,layouts(scene),cost);
    if(r.status!=='present')return r;
    retained=r[preserve];
    return {...r,preserve};
  }
  function release(){
    if(retained)return [structuredClone(retained)];
    if(!latest?.offered.includes('receiver'))return [];
    return memory.exportFacts(minimum).filter(t=>t.pattern===latest.receiver);
  }
  return {before,after,reset,consult,facts,release,reconsider,
    query:()=>latest&&structuredClone(latest),prepare:()=>{latest=retained=undefined}};
}
