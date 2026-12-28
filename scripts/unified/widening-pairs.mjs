// Development laboratory. Two alternative first actions are crossed
// with two subsequent interventions. Preserve the public trajectory and
// proof of restoration for each arm. No unsolved source is accepted.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {readJournal,journal} from './hid-review.mjs';
import {archive,reference} from './teaching-sources.mjs';
import {descriptors,addition} from './teaching-register.mjs';
import {decode,inspect} from './distill-records.mjs';
import {runPath} from './branch-tests.mjs';
import {pixels} from './interventions.mjs';
import {scan,move,locus,taxicab} from '../../src/gsa/factors/scene.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';

const cohort=read(evidence+'U215c-lineage.json.gz').rows;
const names=new Map(cohort.map(r=>[r.code,r]));
const extensions=new Map(descriptors().map(d=>[d.code,d]));
const admitted=code=>names.get(code)??(extensions.has(code)&&addition(extensions.get(code)));
export function decisionsOf(code){
  const row=admitted(code);
  assert(row);
  let events;
  if(row.guided){
    const log=readJournal(journal(code)).events;
    const trials=log.filter(t=>t.type==='assessment');
    events=log.filter(t=>t.type==='revision').map((t,i)=>{
      assert.equal(trials[i].prediction,t.proof);
      return {rule:t.rule,verdict:trials[i].verdict,action:t.action};
    });
  }else{
    events=read(archive+'decisions/'+code+'.json.gz').events.map(({proposal,assessment})=>({
      rule:proposal.role,verdict:assessment.status,action:proposal.action}));
  }
  assert.equal(events.length,row.actions);
  return events.map(t=>({...t,units:row.rules.find(v=>v.name===t.rule).references.filter(r=>!r.correction).map(r=>r.index)}));
}
function trialSource(dir,code){
  const record=decisionsOf(code);
  const {source,trace}=dir==='-'?reference(code):read(join(dir,code+'.json.gz'));
  assert.equal(source.code,code);
  assert.equal(source.levels,admitted(code).levels);assert(trace.events.at(-1).credit);
  if(source.state!=null)assert.equal(source.state,'WIN');
  if(source.won!=null)assert.equal(source.won,source.levels);
  inspect(source,trace);
  assert.equal(source.steps.length,record.length);
  for(const [i,s] of trace.events.entries()){
    assert.deepEqual([s.d,...s.xy??[]],record[i].action);
  }
  return {source,trace,record};
}
export function planTrials({trace,record}){
  const rows=trace.events,selected=new Map();
  const eligible=i=>rows[i]&&rows[i+1]&&!rows[i].credit&&
    [rows[i],rows[i+1]].every(t=>Number.isSafeInteger(t.d)&&t.d>0);
  function include(i,units,reason){
    const p=selected.get(i)??{i,units:[],reasons:[]};
    p.units=[...new Set([...p.units,...units])].sort((a,b)=>a-b);
    if(!p.reasons.includes(reason))p.reasons.push(reason);
    selected.set(i,p);
  }
  const units=new Set(record.flatMap(t=>t.units));
  for(const u of units){
    const choices=record.flatMap((t,i)=>t.units.includes(u)&&t.verdict==='supported'?
      [eligible(i)?i:eligible(i-1)?i-1:-1]:[]).filter(i=>i>=0);
    if(choices.length)include(choices[0],[u],'firstSupported');
    if(choices.length>1)include(choices.at(-1),[u],'lateSupported');
    if(!choices.length){
      const i=record.findIndex((t,i)=>t.units.includes(u)&&(eligible(i)||eligible(i-1)));
      if(i>=0)include(eligible(i)?i:i-1,[u],'uncertain');
    }
  }
  // Exhaust the operational class suspected of changing the recipient,
  // not a list of titles. Same procedure on a point or activation.
  for(const [i,t] of rows.entries()){
    if(!eligible(i)||move(t.d)||!move(rows[i+1].d))continue;
    include(i,record[i].units.concat(record[i+1].units),'recipient');
  }
  return [...selected.values()].sort((a,b)=>a.i-b.i);
}

const cmd=t=>({action:t.d,...t.xy&&{point:{x:t.xy[0],y:t.xy[1]}}});
export function substitute(t){
  if(t.d===6){
    const s=scan(decode(t.frame,t.w)),a=locus(s,t.xy);
    const options=s.objects.filter(r=>r!==a&&!same(r.point,t.xy));
    const merit=r=>Number(a?.shape===r.shape)*3+Number(a?.color===r.color)*2+
      Number(a?.scale===r.scale)+Number(a?.area===r.area);
    options.sort((p,q)=>merit(q)-merit(p)||taxicab(p.p,t.xy)-taxicab(q.p,t.xy));
    if(options.length){
      const [x,y]=options[0].point;
      return {action:6,point:{x,y}};
    }
  }
  const moves=t.menu.filter(d=>move(d)&&d!==t.d);
  const other=moves.find(d=>!move(t.d)||(t.d<=2)!==(d<=2))??moves[0]??
    t.menu.find(d=>d!==6&&d!==7&&d!==t.d);
  if(other!=null)return {action:other};
  if(t.d===6)return {action:6,point:{x:(t.xy[0]+Math.ceil(t.w/2))%t.w,y:t.xy[1]}};
}
const readout=s=>({frame:pixels(s),w:s.frame[0]?.length??0,state:s.state,menu:s.availableActionIds});
export async function intervene(dir,code){
  const corpus=trialSource(dir,code);
  const {source,trace}=corpus,planned=planTrials(corpus);
  const byStep=new Map(planned.map(t=>[t.i,t]));
  const run=await runPath(source,corpus.record,async({i,branch,state})=>{
    if(!byStep.has(i))return;
    const x=trace.events[i],y=trace.events[i+1];
    const a=cmd(x),b=cmd(y),r=substitute(x),s=substitute(y);
    const trials=[];
    for(const [u,v] of [[a,b],[a,s],[r,b],[r,s],[null,b]]){
      if(!v||u===undefined)continue;
      const commands=u?[u,v]:[v];
      if(!state.availableActionIds.includes(commands[0].action))continue;
      const test=await branch(commands,readout,(_,k,t)=>t.state!=='NOT_FINISHED'||
        k<commands.length&&!t.availableActionIds.includes(commands[k].action));
      const full=test.history.length===commands.length;
      if(u===a&&v===b){
        assert(full);assert.equal(test.history[0].after,x.ref);assert.equal(test.history[1].after,y.ref);
      }
      trials.push({altered:[u===null?null:u!==a,v!==b],full,...test});
    }
    return {...byStep.get(i),opening:readout(state),trials};
  });
  assert.equal(run.cases.length,planned.length);
  return {code,reference:source.hash,records:digest(corpus.record),...run};
}
export function checkTrials(t){
  assert(names.has(t.code)||extensions.has(t.code));
  if(extensions.has(t.code)){
    assert.equal(t.reference,extensions.get(t.code).source);
    assert.equal(t.records,digest(decisionsOf(t.code)));
  }
  for(const c of t.cases){
    assert(c.trials.length);
    for(const p of c.trials){
      let before=c.base;
      for(const h of p.history){
        assert.equal(before,h.before);before=h.after;
      }
      assert.equal(p.restored,c.base);
    }
  }
  return t;
}
export function statistics(cases){
  const rows=cases.flatMap(t=>t.cases);
  return {games:cases.length,pairs:rows.length,units:sum(cases,t=>new Set(t.cases.flatMap(q=>q.units)).size),
    arms:sum(rows,c=>c.trials.length),complete:rows.filter(c=>c.trials.length===5&&c.trials.every(t=>t.full)).length,
    paid:sum(cases,t=>t.costs.paid),undo:sum(cases,t=>t.costs.undo),reset:sum(cases,t=>t.costs.reset),
    rebuild:sum(cases,t=>t.costs.rebuild)};
}
if(import.meta.main){
  const [op,dir,folder,subset]=process.argv.slice(2);
  const frozen=['--verify','--pack'].includes(op);
  const codes=subset?subset.split(','):[...names.keys(),...frozen?[]:extensions.keys()];
  assert(codes.every(c=>names.has(c)||!frozen&&extensions.has(c)));
  if(op==='--verify'){
    const {cases,proof,stats}=read(evidence+'U240a-interactions.json.gz');
    assert.equal(proof,digest(cases));assert.deepEqual(stats,statistics(cases));
    assert.deepEqual(cases.map(t=>t.code),[...names.keys()]);
    for(const t of cases){
      const z=trialSource('-',t.code);
      assert.equal(t.reference,z.source.hash);assert.equal(t.records,digest(z.record));
      checkTrials(t);
      assert.deepEqual(t.cases.map(({i,units,reasons})=>({i,units,reasons})),planTrials(z));
      for(const r of t.cases){
        assert.equal(r.opening.frame,z.trace.events[r.i].frame);
        assert.equal(r.base,r.i?z.trace.events[r.i-1].ref:z.source.opening);
        const h=r.trials[0].history;
        assert.equal(h[0].after,z.trace.events[r.i].ref);assert.equal(h[1].after,z.trace.events[r.i+1].ref);
      }
    }
    console.log(stats);
  }else if(op==='--plan'){
    const cases=codes.map(code=>({code,cases:planTrials(trialSource(dir,code))}));
    console.log({sources:cases.length,pairs:sum(cases,t=>t.cases.length),
      units:sum(cases,t=>new Set(t.cases.flatMap(c=>c.units)).size)});
  }else{
    const cases=[];
    for(const code of codes){
      const path=join(folder,code+'.json.gz');
      if(!existsSync(path)){
        assert.equal(op,'--collect');
        const row=await intervene(dir,code);
        save(path,{row,proof:digest(row)});
      }
      const {row,proof}=read(path);
      assert.equal(row.code,code);assert.equal(proof,digest(row));
      cases.push(checkTrials(row));
      console.log(code,row.cases.length,row.costs.paid);
    }
    if(op==='--pack'){
      assert.equal(cases.length,cohort.length);
      save(evidence+'U240a-interactions.json.gz',{cases,proof:digest(cases),stats:statistics(cases)});
    }
    console.log(statistics(cases));
  }
}
