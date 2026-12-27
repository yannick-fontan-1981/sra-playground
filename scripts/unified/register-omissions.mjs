// A counterfactual classroom for persistent instruction lists. Never load
// the demonstration into the decision process. Reconstruct its proposals
// from public pixels and the allowance, then fork *after* the last edit.
// Every trial pays for its own prefix from level one.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {game,evidence,read,save,digest,check,sum} from './harness.mjs';
import {scan,at} from '../../src/gsa/factors/scene.mjs';
import {cards} from '../../src/gsa/factors/actor-registers.mjs';
import {stamp,tick,agreement,success,copy} from '../../src/gsa/factors/instructions.mjs';
import {RegisterStudy} from '../../src/gsa/factors/register-study.mjs';
import {permutations} from '../../src/gsa/factors/programs.mjs';

const view=s=>scan(s.frame);
const first=(r,i)=>r.steps.findIndex(t=>t.level===i);
const live=(s,i)=>s.p[i]>=0;
const signatureOf=q=>success(q)?'credit':!live(q,0)?'loss':stamp(q);
const click=([x,y])=>({action:6,point:{x,y}});
function turns(field,state){
  const moving=state.p.flatMap((p,i)=>i&&p>=0?[i]:[]);
  const answers=new Map();
  let count=0;
  for(const order of permutations(moving)){
    assert(++count<=120);
    const next=tick(field,state,order);
    answers.set(signatureOf(next),next);
  }
  return [...answers.values()];
}
function* competitors(field){
  // Seven alternatives to the correspondence between the four control
  // markings and the measured axes. The physical board remains identical.
  for(const swap of [false,true])for(const a of [1,-1])for(const b of [1,-1]){
    const symbols=new Map(field.symbols);
    for(const [ink,t]of symbols)if(t.role==='step'){
      const [x,y]=t.d;
      const d=swap?[a*y,b*x]:[a*x,b*y];
      symbols.set(ink,{...t,d,to:field.positions.map(p=>field.site(at(p,d)))});
    }
    yield {name:(!swap&&a===1&&b===1)?'measured':(swap?'swap':'sign')+[a,b].join(','),
      model:{...field,symbols}};
  }
  yield {name:'silent',model:{...field,silent:true}};
  yield {name:'solid',model:{...field,risks:new Set()}};
  for(const role of ['shorten','repel']){
    const symbols=new Map([...field.symbols].map(([c,t])=>[c,t.role===role?{...t,role:'inert'}:t]));
    yield {name:role+'Inert',model:{...field,symbols}};
  }
}
function score(predictions,field,now,level,opening){
  const credit=now.levelsCompleted===level;
  const loss=!credit&&(now.state==='GAME_OVER'||opening===signature(now));
  const scene=credit||loss?undefined:view(now);
  const accept=s=>credit?success(s):!live(s,0)?loss:!success(s)&&agreement(field,s,scene??view(now));
  const results=[];
  let following;
  for(const {name,states}of predictions){
    const valid=states.filter(accept);
    if(name==='measured'&&valid.length===1)following=valid[0];
    results.push({name,forecast:states.map(signatureOf),fit:valid.length});
  }
  return {results,credit,loss,following};
}

async function omit(t,b,i,position,horizon,addition){
  const {level,field,opening}=t;
  const prior=await b.prefix(i);
  const state=copy(t.state);
  const active=state.word.slice(0,state.h[0]);
  const strip=cards(view(prior),field);
  assert.deepEqual(strip.map(t=>t.c),active);
  const removed=active.splice(position,1);
  state.word=active;state.h[0]--;
  let now=await b.call(click(strip[position].p));
  const changed=signature(now)!==signature(prior);
  const edit=agreement(field,state,view(now));
  const editFrame=signature(now),turnsSeen=[];
  let here=state,reason='horizon',extra;
  if(addition&&changed&&edit){
    here=copy(state);
    here.word=[...active,addition.c];here.h[0]++;
    assert(now.availableActionIds.includes(6));
    now=await b.call(click(addition.p));
    extra={ink:addition.c,p:addition.p,ok:agreement(field,here,view(now)),frame:signature(now)};
  }
  if(!changed||!edit||addition&&!extra?.ok)reason='failed edit';
  else for(let call=1;call<=horizon;call++){
    if(!now.availableActionIds.includes(5)){reason='unavailable';break}
    const predictions=[...competitors(field)].map(({name,model})=>({name,states:turns(model,here)}));
    const from=signature(now);
    now=await b.call({action:5});
    const {results,credit,loss,following}=score(predictions,field,now,level,opening);
    turnsSeen.push({call,from,observed:signature(now),credit,loss,results});
    if(!following){reason='unresolved';break}
    if(credit){reason='credit';break}
    if(!live(following,0)){reason='loss';break}
    here=following;
  }
  return {level,i,position,point:strip[position].p,removed:removed[0],active,horizon,
    ...extra&&{extra},changed,edit,editFrame,turns:turnsSeen,reason};
}

async function source(row,b){
  let s=await b.prefix(0);
  const study=new RegisterStudy(),prepared=[];
  for(const [i,action]of row.steps.entries()){
    const k=action.level,j=i-first(row,k);
    if(j===0)study.boundary();
    const before=view(s),left=game.get(row.code).budgets[k-1]-j;
    const trial=study.propose(before,s.availableActionIds,left);
    assert.equal(trial.command.d,action.action);
    if(action.point)assert.deepEqual(click(trial.command.p).point,action.point);
    if(trial.command.d===5&&prepared.at(-1)?.level!==k){
      const state=copy(study.current),field=trial.field;
      assert(agreement(field,state,before));
      assert.equal(trial.proof.programs.length,1);
      assert.equal(trial.proof.remaining,trial.proof.programs[0].calls);
      prepared.push({level:k,i,state,field,opening:b.expected(i-j),horizon:Math.min(left-1,trial.proof.remaining)});
    }
    s=await b.advance(i);
    const receipt=study.observe(before,view(s),trial.command,s.levelsCompleted===k,trial);
    assert(receipt.ok);
    assert.deepEqual(receipt,row.intents[i].response);
  }
  return prepared;
}
export function summarize(rows){
  const probes=rows.flatMap(d=>d.turns);
  const labels=probes[0].results.map(r=>r.name);
  const models={};
  for(const [k,name]of labels.entries()){
    const list=probes.map(p=>p.results[k]);
    assert(list.every(t=>t.name===name));
    const count=f=>list.filter(f).length;
    models[name]={certain:count(t=>t.forecast.length===1&&t.fit===1),
      alternatives:count(t=>t.forecast.length>1&&t.fit>0),miss:count(t=>!t.fit),
      orders:count(t=>t.forecast.length>1)};
  }
  const rates=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.level)).map(([level,z])=>
    [level,{variants:z.length,turns:sum(z,x=>x.turns.length),won:z.filter(t=>t.reason==='credit').length}]));
  return {variants:rows.length,edits:rows.filter(t=>t.edit&&t.extra?.ok!==false).length,
    turns:probes.length,credits:probes.filter(t=>t.credit).length,losses:probes.filter(t=>t.loss).length,
    unresolved:rows.filter(t=>t.reason==='unresolved').length,rates,models};
}
export async function contrast(row,replace=false){
  check(row);
  assert(row.view==='native'&&row.finished);
  const h=dispatcher(row.seed);
  try{
    const b=bench(h,row),prepared=await source(row,b);
    const rows=[];
    for(const t of prepared){
      const seen=new Set([t.state.word.join('.')]);
      for(let i=0;i<t.state.h[0];i++){
        const prefix=t.state.word.filter((v,j)=>j!==i);
        for(const add of replace?t.field.source.labels:[undefined]){
          const after=(add?[...prefix,add.c]:prefix).join('.');
          if(seen.has(after))continue;
          seen.add(after);
          const left=game.get(row.code).budgets[t.level-1]-(t.i-first(row,t.level))-1-Number(!!add);
          assert(left>0);
          rows.push(await omit(t,b,t.i,i,Math.min(left,t.horizon),add));
        }
      }
    }
    return {code:row.code,source:row.source,hash:row.hash,cost:b.costs,summary:summarize(rows),rows};
  }finally{h.close()}
}
// Repeated releases can converge to the same public state. Collapse
// identical inputs once, keeping all rival fits if they differ between
// occurrences. This is intentionally favourable to rival orientations.
export function pool(experiments){
  const all=new Map(),summaries=[];
  for(const e of experiments){
    assert.equal(e.hash,experiments[0].hash);
    assert.deepEqual(e.summary,summarize(e.rows));
    summaries.push(e.summary);
    for(const row of e.rows)for(const step of row.turns){
      const k=row.level+'/'+step.from;
      const old=all.get(k);
      if(old){
        assert.equal(old.observed,step.observed);
        assert.equal(old.loss,step.loss);
        assert.equal(old.credit,step.credit);
      }
      const entry=old??{observed:step.observed,level:row.level,loss:step.loss,credit:step.credit,
        supported:new Set(),forecast:new Set()};
      for(const q of step.results)if(q.fit)entry.supported.add(q.name);
      const measured=step.results.find(t=>t.name==='measured');
      if(measured.fit&&measured.forecast.length===1)entry.forecast.add(measured.forecast[0]);
      all.set(k,entry);
    }
  }
  const cases=[...all.values()],names=Object.keys(summaries[0].models);
  const count=f=>cases.filter(f).length;
  const alternatives=names.filter(t=>t.startsWith('swap')||t.startsWith('sign'));
  assert.equal(alternatives.length,7);
  const supported=Object.fromEntries(names.map(k=>[k,count(t=>t.supported.has(k))]));
  return {hash:experiments[0].hash,paid:sum(experiments,t=>t.cost.paid),
    repeated:sum(experiments,t=>t.cost.repeated),programs:sum(summaries,t=>t.variants),
    releases:sum(summaries,t=>t.turns),unique:all.size,credits:count(t=>t.credit),losses:count(t=>t.loss),
    single:count(t=>t.forecast.size===1),supported,
    bestRival:Math.max(...alternatives.map(k=>supported[k])),
    discriminating:count(t=>t.supported.has('measured')&&!alternatives.some(k=>t.supported.has(k)))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,option]=process.argv.slice(2);
  if(option==='--pool'){
    assert(['--write','--check'].includes(op));
    const result=pool(['omissions','replacements'].map(name=>read(evidence+'U203g-'+name+'.json.gz')));
    const path=evidence+'U203g-distinct.json';
    if(op==='--write')save(path,result);
    else assert.deepEqual(read(path),result);
    console.log(result);
  }else{
    const replace=option==='--replace';
    assert(!option||replace);
    assert(['--write','--check','--replay'].includes(op));
    const [base]=read(evidence+'U203g-results.json.gz').arms[0].rows;
    const file=evidence+(replace?'U203g-replacements':'U203g-omissions')+'.json.gz';
    const result=op==='--check'?read(file):await contrast(base,replace);
    assert.equal(result.hash,base.hash);
    assert.deepEqual(summarize(result.rows),result.summary);
    if(op==='--write')save(file,result);
    else assert.equal(digest(read(file)),digest(result));
    console.log(result.cost,result.summary);
  }
}
