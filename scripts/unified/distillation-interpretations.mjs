// Independent examiner. Form one claim from the information available
// before action. Only judging that claim may consume the public return.
import assert from 'node:assert/strict';
import {identify} from '../../src/gsa/factors/processes.mjs';

const key=values=>values.join(',');
const same=(x,y)=>key(x)===key(y);
const sites=values=>values.length?key(values):'∅';
const locations=Object.freeze({crates:'C',bridges:'S',threats:'D',mirrors:'M',covered:'V'});
const extent={contact:'local',remote:'distant',both:'mixte'};
const op=t=>t.d===6?'('+key(t.p)+')':'A'+t.d;
const difference=(x,y)=>x.filter(i=>!y.includes(i));
const observe=x=>x.map((i,k)=>'a'+k+'@'+i);
const transitions=(x,y)=>x.map((i,k)=>i!==y[k]?'a'+k+' '+i+'→'+y[k]:'').filter(Boolean);

export function snapshot(s){
  return [...observe(s.agents),'actif a'+s.turn,
    ...Object.entries(locations).filter(([k])=>s[k]?.length).map(([k,n])=>n+' '+sites(s[k]))].join(' · ');
}
// Charges are sets. Do not infer an object's identity from matching
// sorted ordinals, particularly under displacement of a whole chain.
export function changes(a,b){
  const fields=transitions(a.agents,b.agents);
  if(a.turn!==b.turn)fields.push('actif a'+b.turn);
  for(const [name,n]of Object.entries(locations)){
    const x=a[name]??[],y=b[name]??[];
    if(same(x,y))continue;
    const out=difference(x,y),back=difference(y,x);
    const elems=[out.length?'−{'+sites(out)+'}':'',back.length?'+{'+sites(back)+'}':''].filter(Boolean);
    fields.push(n+(elems.join(' ')||' ordre '+sites(y)));
  }
  return fields.join(' · ')||'stable';
}
function intentions(p){
  const picked=p.decision.rows.find(t=>t.index===p.decision.chosen);
  assert(picked&&picked.live.length&&picked.live.length===p.project.scope.length);
  const demands=p.requests.filter(r=>p.project.scope.includes(r.id));
  assert.equal(demands.length,picked.live.length);
  assert.deepEqual(demands.map(r=>r.end).sort(),[...picked.live].sort());
  return demands;
}
function family(p){
  const entries=intentions(p);
  assert.equal(entries.length,1);
  return {demand:entries[0],purpose:entries[0].end};
}
function movement(p,f){
  const requests=intentions(p),demand=requests[0],purpose=demand.end,q=p.project;
  const nominal=q.premise.exact.outcome;
  assert.equal(nominal,q.legs[0].after);
  const planned=f.ways.filter(t=>identify(t.state)===nominal);
  assert.equal(planned.length,1);
  const forecast=planned[0].state;
  const condition=q.basis.find(t=>t.id===demand.id);
  assert(condition);
  const test=purpose!=='agent-marks';
  const site=condition.sites[0];
  const need=requests.map(r=>{
    const b=q.basis.find(t=>t.id===r.id);
    assert(b&&r.rel==='mobility');
    if(r.end==='agent-marks')return 'occuper '+sites(r.information.affected.map(t=>t.site));
    if(r.test==='observe-combined-effect')return 'effet conjoint sur '+r.end.split('/').at(-1)+
      ' avec '+sites(b.sites);
    return (r.end.startsWith('unresolved-trigger/')?'effet de ':'autre effet de ')+b.sites[0];
  }).join(' et ');
  const rivals=f.ways.filter(t=>t!==planned[0]);
  const laws=f.ways.flatMap(t=>t.models);
  assert.equal(laws.length,new Set(laws).size);
  return {kind:'movement',need,test,site,aim:condition.end,from:f.from,forecast,nominal,
    expected:changes(f.from,forecast),rivals:rivals.map(t=>changes(f.from,t.state)),
    other:rivals.map(t=>identify(t.state)),count:laws.length,kept:planned[0].models.length};
}
function align(p,f){
  const {purpose,demand}=family(p);
  assert.equal(purpose,'compatible-readings');
  const {exact,contains}=p.project.premise;
  const ref=f.possible.filter(t=>same(t.sites,exact.changed)&&t.left===exact.pending&&t.order===contains.order);
  assert.equal(ref.length,1);
  const [primary]=ref;
  const format=t=>(t.compatible??[t.extent]).map(x=>extent[x]).join(' ou ')+
    (t.order>0?' +':' −')+' · '+sites(t.sites)+' · reste '+t.left;
  const opening=key(demand.missing);
  return {kind:'alignment',need:'corriger '+f.where,opening,nominal:exact,order:contains.order,
    expected:format(primary),rivals:f.possible.filter(t=>t!==primary).map(format)};
}
export function propose(p){
  assert.deepEqual(p.command,p.project.steps[0]);
  assert.equal(p.forecasts.length,1);
  const [f]=p.forecasts;
  assert(['pooled-contact','conditional-repair'].includes(f.change));
  const claim=f.change==='pooled-contact'?movement(p,f):align(p,f);
  const rivals=p.decision.rows.filter(t=>t.index!==p.decision.chosen).map(t=>
    p.candidates.find(c=>c.index===t.index).first);
  return {...claim,op:op(p.command),steps:p.project.steps.length,plans:p.decision.rows.length,
    alternativeActions:[...new Set(rivals.map(op))].filter(t=>t!==op(p.command))};
}
function motionJudgement(c,t){
  assert.equal(t.relation,'mobility');
  const actual=identify(t.actual),hit=actual===c.nominal;
  const advertised=hit||c.other.includes(actual);
  assert.equal(t.status,advertised?'confirmed':'contradicted');
  assert.equal(t.prior,c.count);
  if(hit)assert.equal(t.left,c.kept);
  const hidden=t.obscured?.some(u=>u.used)??false;
  const overlays=t.overlay?.filter(u=>u.sense==='occluded').length??0;
  const detail=[t.prior+'→'+t.left];
  if(t.discovery){
    const law=JSON.parse(t.discovery.law);
    const text=law.axial&&law.translation?(law.from[0]===1&&law.to[0]===2?'pousse':
      law.from[0]===-1&&law.to[0]===0?'tire':null):null;
    detail.push('a'+t.discovery.actor+' '+(text??'loi révisée'));
  }
  if(t.supports?.length)detail.push('appui '+sites(t.supports.map(u=>u.site)));
  for(const u of t.overlay??[])detail.push((u.sense==='occluded'?'superposé ':'mesuré ')+u.i);
  for(const u of t.obscured??[])detail.push((u.used?'masqué ':'revu ')+u.site);
  if(t.revision==='exposed-condition')detail.push('effet révélé');
  return {observed:changes(c.from,t.actual),detail:detail.join(' · '),
    status:hit?'accord':advertised?'autre effet':'démenti',hidden,overlays,
    altered:!hit&&changes(c.forecast,t.actual),narrowed:t.left<t.prior,
    newLaw:!!t.discovery,created:t.supports?.length??0,actual:t.actual};
}
function agreement(c,t){
  assert.equal(t.relation,'constraint');
  const hit=same(t.changed,c.nominal.changed)&&t.pending===c.nominal.pending&&t.order.includes(c.order);
  const observed=sites(t.changed)+' · reste '+t.pending;
  const detail=[t.extent.map(k=>extent[k]).join(' ou ')];
  if(t.indistinguishable?.length)detail.push('indécidable');
  if(t.revision==='effect-order')detail.push('sens révisé');
  if(t.revision==='effect-scope')detail.push('portée révisée');
  return {observed,detail:detail.join(' · '),status:hit?'accord':t.status==='confirmed'?'autre effet':'démenti',
    narrowed:!!t.revision,tie:!!t.indistinguishable?.length};
}
export function judge(c,review){
  const primary=c.kind==='movement'?'mobility':'constraint';
  const selected=review.reads.filter(t=>t.relation===primary);
  assert.equal(selected.length,1);
  const [t]=selected;
  const parallel=review.reads.filter(u=>u!==t);
  for(const u of parallel)assert.equal(u.status,'unmeasured');
  if(review.credit){
    assert(t.terminal&&t.status==='unmeasured'&&!t.actual&&t.changed===undefined);
    return {observed:'crédit',detail:'sans image',status:'inconnu'};
  }
  assert(!t.terminal);
  const y=c.kind==='movement'?motionJudgement(c,t):agreement(c,t);
  assert.equal(review.outcome,y.status==='accord'?'confirmed':'contradicted');
  if(parallel.length){
    y.secondary=parallel.length;
    y.detail+=' · autre lecture absente';
  }
  return y;
}
