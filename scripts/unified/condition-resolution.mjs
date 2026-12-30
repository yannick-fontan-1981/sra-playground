// Quantify the cost of confusing two observations. The optimum uses the
// labels *after* the study, never as a source of autonomous decisions.
import assert from 'node:assert/strict';
import {digest,read,evidence,sum,save} from './harness.mjs';

const priorTerms=['constant','channel','repeat','role','first','chain','sweep'];
const select=(x,pattern)=>x.filter(v=>pattern.test(v));
const word=JSON.stringify;
const rounded=n=>Math.round(n*1e6)/1e6;
export const views={
  constant:()=>true,
  repeat:r=>r.repeat,
  channel:r=>r.c.p?'point':r.c.d===5?'press':'motion',
  role:r=>select(r.prior.first,/^prior\//),
  first:r=>r.prior.first,
  chain:r=>r.prior.chain,
  sweep:r=>r.prior.sweep,
  changed:r=>r.changed,
  afterRole:r=>select(r.response.first,/^role\//),
  afterFirst:r=>r.response.first,
  afterChain:r=>r.response.chain,
  afterSweep:r=>r.response.sweep,
  both:r=>[r.prior.sweep,r.response.sweep],
  frame:r=>r.frame,
  public:r=>r.after,
  frames:r=>r.film
};
export function capacity(items,observe){
  const groups=new Map();
  for(const item of items){
    const id=word(observe(item));
    assert.notEqual(id,undefined);
    if(!groups.has(id))groups.set(id,{yes:0,no:0});
    groups.get(id)[item.win?'yes':'no']++;
  }
  const rivals=[...groups.values()],chance=r=>r.yes/(r.yes+r.no);
  const reached=rivals.some(t=>t.yes);
  const upper=Math.max(0,...rivals.map(chance));
  const guaranteed=rivals.some(t=>t.yes&&!t.no);
  const conflict=sum(rivals,t=>t.yes*t.no);
  const pairs=sum(rivals,t=>(t.yes+t.no)*(t.yes+t.no-1)/2);
  return {groups:rivals.length,pairs,conflict,upper,guaranteed,reached};
}
export function inspect(task,conditions){
  const items=[],complete=[];
  assert.equal(conditions.rows.length,task.items.length);
  for(const [j,r]of task.items.entries()){
    const q=conditions.rows[j];
    const first=r.history[0];
    assert.equal(r.win,q.win);assert.equal(r.offered,q.offered);
    if(r.offered)complete.push({...q,c:r.c});
    if(!q.response)continue;
    const {after,film,effect}=first;
    items.push({...q,c:r.c,changed:after!==task.base,after,film,frame:effect.image,history:r.history});
  }
  const sameResponse={pairs:0,differentEnd:0,differentCredit:0,distinctFilm:0};
  for(const [j,x]of items.entries())for(const y of items.slice(0,j)){
    if(x.frame!==y.frame)continue;
    sameResponse.pairs++;
    sameResponse.differentEnd+=Number(x.history.at(-1).after!==y.history.at(-1).after);
    sameResponse.differentCredit+=Number(x.win!==y.win);
    sameResponse.distinctFilm+=Number(x.film!==y.film);
  }
  const offered=items.filter(r=>r.offered);
  const stats=Object.fromEntries(Object.entries(views).map(([k,fn])=>[k,capacity(offered,fn)]));
  const prior=Object.fromEntries(priorTerms.map(k=>[k,capacity(complete,views[k])]));
  return {i:task.i,total:complete.length,prior,depth:task.plan.length,sameResponse,offers:offered.length,stats};
}
export function summarize(rows){
  const sameResponse=Object.fromEntries(Object.keys(rows[0].sameResponse).map(k=>[k,sum(rows,t=>t.sameResponse[k])]));
  const measure=(key,source="stats")=>{
    const xs=rows.map(t=>({...t[source][key],g:t.code}));
    const collision=xs.filter(t=>t.conflict>0);
    const n=f=>rounded(sum(xs,f));
    return {groups:n(t=>t.groups),indistinct:n(t=>t.pairs),conflicting:n(t=>t.conflict),
      affected:collision.length,universes:new Set(collision.map(t=>t.g)).size,
      guaranteed:n(t=>+t.guaranteed),attainable:n(t=>+t.reached),upper:n(t=>t.upper)};
  };
  const stats=Object.fromEntries(Object.keys(views).map(k=>[k,measure(k)]));
  return {tasks:rows.length,games:new Set(rows.map(t=>t.code)).size,
    offers:sum(rows,t=>t.offers),sameResponse,stats,
    total:sum(rows,t=>t.total),prior:Object.fromEntries(priorTerms.map(k=>[k,measure(k,'prior')]))};
}
export function study(){
  const protocol=digest(read(evidence+'U457a-protocol.json'));
  const paid=read(evidence+'U452b-substitutions.json.gz');
  const descriptions=read(evidence+'U453b-conditions.json.gz');
  assert.equal(digest(paid.list),paid.summary.proof);
  assert.equal(descriptions.summary.source,paid.summary.proof);
  assert.equal(digest(descriptions.list),descriptions.summary.proof);
  const rows=paid.list.flatMap(g=>{
    const h=descriptions.list.find(t=>t.code===g.code);
    assert.equal(h.root,digest(g));
    return g.cases.map(t=>({code:g.code,...inspect(t,h.cases.find(q=>q.i===t.i))}));
  });
  const summary={protocol,source:descriptions.summary.proof,proof:digest(rows),all:summarize(rows),
    multiple:summarize(rows.filter(r=>r.depth>=2))};
  return {rows,summary};
}
if(import.meta.main){
  const {rows,summary}=study();
  save(evidence+'U457b-resolution.json.gz',{rows,summary});
  save(evidence+'U457b-resolution.json',summary);
  const t=summary.all;
  console.log(t.tasks,t.games,t.offers,JSON.stringify(t.sameResponse));
  for(const [k,v]of Object.entries(t.stats))
    console.log(k,v.groups,v.indistinct,v.conflicting,v.affected,v.universes,v.guaranteed,v.upper);
}
