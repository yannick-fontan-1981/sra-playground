// Compare only through the public learner protocol. The renderer, law,
// command budget and verifier live outside the reader.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {read,save} from './indicator-transfer.mjs';
import {fingerprint} from './indicator-study.mjs';
import {episode,openings,distance} from './history-world.mjs';

export const parameters=Object.freeze({layers:true,inferHistory:true,coverHistory:true,reuseExclusion:true});
export const rules=Object.freeze(['2','12','21','22','112','121','122','211','212','221','222']);
const pure=t=>JSON.parse(JSON.stringify(t));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();

export function exercise(m,rule,budget,options={},details=false){
  const world=episode(m,rule,budget);
  const simulator=episode(m,rule,budget);
  let note,clock,gain,memory,peak=0,cuts=0,lack,removed=0;
  const ledger=new PublicLearner(createAddressReader({...parameters,...options,
    trace(t){note=t},charge(k,v){clock[k]=(clock[k]??0)+v}}));
  const commands=[],log=[],stamps=[],spent={},terms=new Set();
  let view=world.show(),shadow=simulator.show();
  function time(fn){
    const start=performance.now(),v=fn();
    clock.total+=performance.now()-start;
    return v;
  }
  while(!view.credit&&view.remaining>0){
    assert.deepEqual(view,shadow);
    note=undefined;clock={total:0};
    const offer=time(()=>ledger.consider(view));
    const prepared=offer&&time(()=>ledger.commit(offer.command,{selected:true}));
    const effect=note?.forecast;
    const before=pure({at:commands.length+1,visible:fingerprint(view.frame),menu:view.menu,
      remaining:view.remaining,guess:note?.given,places:note?.field,plan:note?.path,
      obligation:note?.assessment,application:note?.interaction,
      forecast:effect&&{target:effect.target,p:effect.p,origin:effect.origin,
        alternatives:effect.alternatives,claims:effect.claims.map(({id,h})=>({
          id,from:h.origin,to:h.destination,pixels:h.changes.length}))},
      command:offer?.command,lack:note?.lack,cost:prepared?.cost??note?.cost});
    const seal=fingerprint(before);
    let cost=note.cost,after;
    if(!offer){
      lack=note.lack;
      ledger.stop();
    }else{
      const {command}=offer;
      assert.equal(command.d,6);
      assert.deepEqual(note.interaction,prepared.interaction);
      assert.deepEqual(command,prepared.command);
      commands.push(command);
      view=world.send(command);
      shadow=simulator.send(command);
      assert.deepEqual(view,shadow);
      const reply=time(()=>ledger.receive(view));
      cost=reply.cost;
      const {history}=reply;
      if(history?.removed)removed++;
      if(history?.effect&&!gain)gain=commands.length;
      if(reply.evidence){assert(view.credit);memory=reply.evidence}
      after=pure({visible:view.credit?null:fingerprint(view.frame),credit:view.credit,reply});
    }
    assert.equal(seal,fingerprint(before));
    log.push({before,seal,after});
    const u=clock.total-(clock.sensors??0);
    stamps.push([clock.total,u,u-(clock.search??0)].map(x=>Math.round(x*1000)));
    peak=Math.max(peak,cost.branches);cuts+=cost.cuts;
    for(const {used}of cost.calls)for(const term of used??[])terms.add(term);
    for(const [k,n]of Object.entries(cost.spent)){
      spent[k]=(spent[k]??0)+n;
      assert.equal(spent[k]+cost.left[k],initialEffort()[k]);
    }
    if(!offer)break;
  }
  assert(peak<=32&&commands.length<=budget);
  assert.equal(ledger.counts.committed,ledger.counts.observed);
  const roles=log.filter(t=>t.before.command).map(t=>t.before.application?.role??0).join('');
  return pure({budget,credit:view.credit,commands,roles,peak,cuts,spent,terms:[...terms],
    removed,first:gain,lack,memory,stamps,witness:fingerprint(log),...details&&{log}});
}

export const sources={
  current:{inferHistory:false},trial:{coverHistory:false},use:{},direct:{direct:true},
  unbounded:{allowStale:true,coverHistory:false},unboundedRanked:{allowStale:true},
  clearMap:{reuseExclusion:false},clearPlan:{noReuse:true},
  noContext:{withdraw:['reasoning.induction.context']}
};
const fixed=(views,memory)=>({
  cold:{},use:{historyEvidence:memory},
  direct:{direct:true,historyEvidence:views.direct.memory},
  fixed:{holdHistory:true,historyEvidence:memory},
  noContext:{historyEvidence:memory,withdraw:['reasoning.induction.context']},
  noCoverage:{historyEvidence:memory,coverHistory:false},
  current:{inferHistory:false}
});

const withoutTime=({stamps,log,...v})=>v;
function equivalent(a,b){
  for(const k of ['credit','commands','memory','removed','roles'])assert.deepEqual(a[k],b[k]);
}
export function audit(bundle){
  const {a,b,examples,targets}=bundle;
  assert.deepEqual(examples.map(t=>t.origin),rules);
  assert.deepEqual([a,b],openings());
  assert.equal(targets.length,3*rules.length);
  for(const {arms}of examples){
    assert.deepEqual(Object.keys(arms).sort(),Object.keys(sources).sort());
    equivalent(arms.use,arms.direct);
  }
  const all=[];
  for(const {rule,window,budget,arms,transfer}of targets){
    assert.equal(budget,allowance(b,rule,window));
    assert.equal(transfer.length,rules.length);
    assert.deepEqual(transfer.map(t=>t.origin),rules);
    equivalent(arms.use,arms.direct);
    const main=transfer.find(t=>t.origin===rule);
    equivalent(main.test,arms.use);
    assert(arms.use.commands.length<=budget);
    for(const v of Object.values(arms).concat(transfer.map(t=>t.test)))
      if(v.credit)assert(v.commands.length>=distance(b)*rule.length);
    all.push(...Object.values(arms),...transfer.filter(t=>t!==main).map(t=>t.test));
  }
  all.push(...examples.flatMap(t=>Object.values(t.arms)));
  assert(all.every(t=>t.peak<=32));
  const wins=list=>list.filter(t=>t.credit).length;
  const scores=rows=>Object.fromEntries(Object.keys(rows[0].arms)
    .map(k=>[k,wins(rows.map(t=>t.arms[k]))]));
  const results=windows.map(window=>{
    const group=targets.filter(t=>t.window===window);
    assert.deepEqual(group.map(t=>t.rule),rules);
    const cross=group.flatMap(t=>t.transfer.filter(s=>s.origin!==t.rule).map(s=>s.test));
    return {window,scores:scores(group),cross:[wins(cross),cross.length]};
  });
  return {acquired:scores(examples),results,runs:all.length,commands:all.reduce((m,t)=>m+t.commands.length,0)};
}
const windows=['minimal','shared','ample'];
const allowance=(m,rule,window)=>window==='minimal'?distance(m)*rule.length:
  window==='shared'?distance(m)*3:distance(m)*3+12;
export function produce(){
  const [a,b]=openings();
  const examples=rules.map(origin=>{
    const arms={};
    for(const [k,options]of Object.entries(sources))arms[k]=exercise(a,origin,36,options);
    return {origin,arms};
  });
  const targets=[];
  for(const window of windows)for(const rule of rules){
    const views=examples.find(t=>t.origin===rule).arms;
    const arms={},budget=allowance(b,rule,window);
    for(const [k,options]of Object.entries(fixed(views,views.use.memory)))
      arms[k]=exercise(b,rule,budget,options);
    const transfer=examples.map(({origin,arms:sample})=>{
      const evidence=sample.use.memory;
      const test=origin===rule?arms.use:exercise(b,rule,budget,{historyEvidence:evidence});
      return {origin,test};
    });
    targets.push({window,rule,budget,arms,transfer});
  }
  return {a,b,examples,targets};
}

export function inspect(bundle,rule,window,arm,origin=rule){
  const {a,b,examples,targets}=bundle;
  const donor=examples.find(t=>t.origin===origin).arms;
  if(window==='learn'){
    const detail=exercise(a,origin,36,sources[arm],true);
    assert.deepEqual(withoutTime(detail),withoutTime(donor[arm]));return detail;
  }
  const row=targets.find(t=>t.rule===rule&&t.window===window);
  const archived=origin===rule?row.arms[arm]:row.transfer.find(t=>t.origin===origin).test;
  if(origin!==rule)assert.equal(arm,'use');
  const detail=exercise(b,rule,row.budget,fixed(donor,donor.use.memory)[arm],true);
  assert.deepEqual(withoutTime(detail),withoutTime(archived));return detail;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,file,...keys]=process.argv.slice(2);
  if(op==='run'){
    assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
    const bundle={sha:git('rev-parse','HEAD'),...produce()};
    console.log(JSON.stringify(audit(bundle)));save(file,bundle);
  }else if(op==='check'){
    console.log(JSON.stringify(audit(read(file))));
  }else{
    assert.equal(op,'trace');
    console.log(JSON.stringify(inspect(read(file),...keys)));
  }
}
