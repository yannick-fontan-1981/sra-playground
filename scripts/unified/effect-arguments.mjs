// Observe the historical stream in order. Separate support for an actual
// historical click from verified utility on a laboratory continuation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {validate,arms} from './bind-arguments.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {EffectArguments,combineRankings} from '../../src/gsa/factors/effect-arguments.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const direct=['direct','commands','effects','positive'];
const styles=[...direct,'mixed','both'];
const unseen=(a,b)=>a.filter(c=>!b.some(t=>opKey(t)===opKey(c)));
export function menusFor(learned,advice,limit){
  const fixed=learned.filter(t=>!t.p),earlier=learned.filter(t=>t.p);
  const out={};
  for(const k of direct)out[k]=[...fixed,...advice[k],...unseen(earlier,advice[k])].slice(0,limit);
  out.mixed=fixed.concat(combineRankings([earlier,advice.effects],limit-fixed.length));
  out.both=fixed.concat(combineRankings([earlier,advice.effects,advice.direct,advice.commands],limit-fixed.length));
  for(const list of Object.values(out)){
    assert(list.length<=limit);
    assert.equal(new Set(list.map(opKey)).size,list.length);
    assert.deepEqual(list.filter(t=>!t.p),fixed);
  }
  return out;
}
function available(parent,prior,i){
  const a=parent.cases.find(t=>t.i===i).items;
  const b=prior.cases.find(t=>t.i===i)?.items.filter(t=>!t.teacher)??[];
  return [...a,...b];
}
export function prepare(parent,prior,events,config){
  const scheduled=new Map(prior.questions.map(q=>[q.i,q]));
  const memory=new EffectArguments(config),questions=[],clicks=[];
  let s=scan(events[0].view);
  for(const [i,t]of events.entries()){
    const q=scheduled.get(i);
    // Candidate generation is run whenever the channel is possible.
    // Selection of the historic observation for scoring comes afterwards.
    const proposals=memory.offer(s,t.menu,{limit:config.slots});
    if(q){
      const menus=menusFor(q.menus.learned,proposals,config.slots);
      const tested=available(parent,prior,i).map(t=>t.c);
      const extra=unseen([...new Map(Object.values(menus).flat().map(c=>[opKey(c),c])).values()],tested);
      questions.push({i,level:q.level,menus,extra});
    }
    const c=command(t);
    if(c.d===6&&c.p){
      const ranks={};
      for(const k of direct)ranks[k]=proposals[k].length?1+proposals[k].findIndex(u=>opKey(u)===opKey(c)):-1;
      clicks.push({i,changed:t.changed,credit:t.credit,ranks});
    }
    const next=events[i+1]&&scan(events[i+1].view);
    memory.observe(s,c,next,t.credit);s=next;
  }
  assert.equal(questions.length,scheduled.size);
  return {questions,clicks};
}
function joined(parent,prior,rows){
  return rows.questions.map(q=>{
    const earlier=prior.questions.find(t=>t.i===q.i);
    const old=available(parent,prior,q.i);
    const extra=rows.cases.find(t=>t.i===q.i)?.items.filter(t=>!t.teacher)??[];
    assert.deepEqual(extra.map(t=>t.c),q.extra);
    const choices=new Map([...old,...extra].map(t=>[opKey(t.c),t]));
    assert.equal(choices.size,old.length+extra.length);
    const menus={};
    for(const [k,v]of Object.entries({...earlier.menus,...q.menus})){
      const selected=v.map(c=>choices.get(opKey(c)));assert(selected.every(Boolean));
      menus[k]={size:selected.length,chosen:selected[0]?.win??false,reachable:selected.some(t=>t.win),
        alternate:selected.some(t=>!t.teacher&&t.win),same:selected.some(t=>t.teacher),
        firstClick:selected.find(t=>t.c.p)?.win??false};
    }
    return {i:q.i,code:rows.code,point:old.some(t=>t.teacher&&t.c.p),
      paid:extra.length,wins:extra.filter(t=>t.win).length,menus,
      union:arms.some(k=>menus[k].reachable),any:styles.some(k=>menus[k].reachable)};
  });
}
export function stats(list,parents,prior){
  const records=list.flatMap(r=>joined(parents.find(t=>r.code===t.code),prior.find(t=>r.code===t.code),r));
  const clicks=list.flatMap(r=>r.clicks);
  const counts=(subset,k)=>{
    const n=f=>subset.filter(f).length;
    const get=f=>n(t=>f(t.menus[k],t.menus.learned,t));
    return {offers:sum(subset,q=>q.menus[k].size),attainable:get(t=>t.reachable),alternate:get(t=>t.alternate),
      included:get(t=>t.same),first:get(t=>t.chosen),firstClick:get(t=>t.firstClick),
      gain:get((t,b)=>t.reachable&&!b.reachable),loss:get((t,b)=>!t.reachable&&b.reachable),
      firstGain:get((t,b)=>t.chosen&&!b.chosen),firstLoss:get((t,b)=>!t.chosen&&b.chosen),
      unseen:get((t,b,q)=>!q.union&&t.reachable)};
  };
  const group=subset=>({n:subset.length,results:Object.fromEntries([...arms,...styles].map(k=>[k,counts(subset,k)]))});
  const clickGroup=items=>({n:items.length,by:Object.fromEntries(direct.map(k=>{
    const n=f=>items.filter(t=>f(t.ranks[k])).length;
    return [k,{offered:n(x=>x>=0),first:n(x=>x===1),within:n(x=>x>0)}];
  }))});
  return {all:group(records),point:group(records.filter(t=>t.point)),
    absent:group(records.filter(t=>!t.menus.learned.reachable)),old:records.filter(r=>r.union).length,
    wider:records.filter(r=>r.union||r.any).length,
    additions:new Set(records.filter(r=>r.any&&!r.union).map(t=>t.code)).size,
    first:clickGroup(clicks),active:clickGroup(clicks.filter(t=>t.changed||t.credit)),
    matched:clickGroup(clicks.filter(t=>direct.every(k=>t.ranks[k]>=0))),
    paid:sum(records,t=>t.paid),extraWin:sum(records,t=>t.wins),
    costs:Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]))};
}
export async function main(input,dir,out,part,n){
  const config=read(evidence+'U485a-protocol.json'),protocol=digest(config),list=[];
  const {rows}=admitted(input);
  const a=part<0?read(evidence+'U452b-substitutions.json.gz'):undefined;
  const b=part<0?read(evidence+'U454b-arguments.json.gz'):undefined;
  if(a){assert.equal(digest(a.list),a.summary.proof);assert.equal(digest(b.list),b.summary.proof)}
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%n!==part)continue;
    const code=row.code,filename=code+'.json.gz',path=join(out,filename);
    const parent=a?a.list.find(t=>t.code===code):read(join(dir,'U452-substitutions',filename));
    const prior=b?b.list.find(t=>t.code===code):read(join(dir,'U454-arguments',filename));
    assert.equal(parent.code,code);assert.equal(prior.code,code);
    const root=digest([parent,prior,row.hash]);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(dir,'U435-events',filename));
      assert.equal(row.hash,data.hash);assert.equal(data.digest,digest(data.examples));
      const {questions,clicks}=prepare(parent,prior,data.examples,config);
      const result=await validate(row,parent,questions);
      save(path,{code,protocol,root,questions,clicks,...result});
    }
    const r=read(path);assert.equal(r.code,code);assert.equal(r.root,root);assert.equal(r.protocol,protocol);
    list.push(r);console.log(j,r.clicks.length,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),parent:b.summary.proof,...stats(list,a.list,b.list)};
    const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
    assert.equal(summary.old,b.summary.groups.all.union);
    for(const k of arms)assert.equal(summary.all.results[k].attainable,b.summary.groups.all.results[k].reachable);
    const {costs}=summary;
    assert.equal(costs.paid,costs.attempted+costs.repeated+reference+
      sum(list,r=>sum(r.cases,t=>sum(t.items,i=>i.history.length))));
    save(evidence+'U485b-addresses.json.gz',{summary,list});
    save(evidence+'U485b-addresses.json',summary);
    console.log(JSON.stringify({all:summary.all,first:summary.first,old:summary.old,wider:summary.wider,costs}));
  }
}
if(import.meta.main){
  const [input,dir,out,i,n]=process.argv.slice(2);
  await main(input,dir,out,Number(i),Number(n));
}
