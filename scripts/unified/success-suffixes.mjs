// Re-enter a solved episode exclusively through public commands. Compare
// one edited decision with its continuation. No experiment is a pilot input.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readLedger,balances} from '../../src/gsa/factors/glyph-inventory.mjs';
import {comparisons,inventories} from '../../src/gsa/factors/precedence-table.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';

const select=(a,c,cut=false)=>a.find(t=>t.row.code===c&&t.row.view==='native'&&t.row.policy.includes('without')===cut);
const ask=(t,i)=>t.decisions[i].modeling.question.inference;
const at=([x,y])=>({action:6,point:{x,y}});
const chunks=r=>Object.values(Object.groupBy(r.steps.map((_,i)=>i),i=>r.steps[i].level));
async function experiment(t,run){
  const r=t.row,h=dispatcher(r.seed),b=bench(h,r);
  try{
    const results=[];
    for(const positions of chunks(r))results.push(await run(t,b,positions));
    return {code:r.code,source:r.hash,results,costs:b.costs};
  }finally{h.close()}
}
async function material(t,b,positions){
  const i=positions[0],q=ask(t,i);
  const {g}=readLedger(scan((await b.prefix(i)).frame));
  const selections=[];
  for(const j of positions){
    const {reservation:v}=ask(t,j);
    if(!v)continue;
    const initial=await b.prefix(j);
    const view=s=>balances(scan(s.frame),g);
    const start=view(initial);
    const choose=(obs,c)=>b.call(at(obs.point(obs.positions.get(c))));
    const c=ask(t,j).action.c;
    const selected=view(await b.advance(j));
    const released=view(await choose(selected,c));
    const row={j,selected:selected.state,returned:released?.state};
    let next=initial;
    if(v.alternate){
      const other=view(await choose(same(released?.state,start.state)?released:view(await b.prefix(j)),v.alternate.c));
      row.other=other?.state;
      if(other){
        next=await choose(other,c);
        row.replaced=view(next)?.state;
        row.exact=signature(next)===t.row.steps[j].after;
        if(row.exact){
          for(const k of positions)if(k>j)next=await b.advance(k);
          row.confirmed=next.levelsCompleted>initial.levelsCompleted;
        }
      }
    }
    const missing=await b.prefix(j);
    const skipped=await b.call(t.row.steps[j+1]);
    row.unfunded={same:signature(skipped)===signature(missing),state:view(skipped)?.state,
      goal:skipped.levelsCompleted>missing.levelsCompleted};
    selections.push(row);
  }
  // Remove one entire conversion including its initial loading. Rebind
  // each later request using the visible rows, and stop on a missing input.
  const withdrawals=[];
  for(const cut of q.withdrawals){
    const skip=cut.at-2*cut.from.length;
    let obs=readLedger(scan((await b.prefix(i)).frame));
    const log={at:cut.at};
    for(const [k,j]of positions.entries()){
      if(k>=skip&&k<=cut.at)continue;
      let step=t.row.steps[j];
      const a=ask(t,j).action;
      if(a.op==='take'){
        if(!new Map(obs.state.stock).get(a.c)){log.missing={k,c:a.c,stock:obs.state.stock};break}
        step=at(obs.point(obs.positions.get(a.c)));
      }
      if(a.op==='operate'){
        const n=obs.available.indexOf(g.rules[a.rule].gate);
        if(n<0){log.inactive=k;break}
        step=at(obs.point(g.controls[n].p));
      }
      const next=await b.call(step);
      if(next.levelsCompleted>=stepLevel(t,j)){log.won=true;break}
      obs=balances(scan(next.frame),g);
      if(!obs){log.unreadable=k;break}
    }
    withdrawals.push(log);
  }
  return {selections,withdrawals};
}
const stepLevel=(t,j)=>t.row.steps[j].level;
export function findQueues(frame,q){
  const s=scan(frame);
  for(const l of comparisons(s,{score:()=>({value:1})})){
    if(!same(q.relation,l.rel))continue;
    const d=inventories(s,l);
    if(d&&same(d.read(s,0),q.before))return {l,d};
  }
}
export function plateau(film,measure){
  // Last repeated reading entirely before the last image, which can
  // describe a different scene. Never select a frame by prediction.
  for(let k=film.length-2;k>0;k--){
    const a=measure(film[k]);
    if(a&&same(a,measure(film[k-1])))return {k,a};
  }
}
function variants(v){
  const items=[];
  for(const {k,other,swap}of v.variants){
    items.push({k,kind:'omit',moves:v.moves.toSpliced(k,1)});
    for(const {choice:a}of other)if(a!==v.moves[k])items.push({k,kind:'substitute',a,moves:v.moves.with(k,a)});
    if(swap)items.push({k,kind:'swap',moves:v.moves.with(k,v.moves[k+1]).with(k+1,v.moves[k])});
  }
  return items;
}
async function exchange(t,b,positions){
  const i=positions[0],q=ask(t,i),scene=await b.prefix(i);
  const {l,d}=findQueues(scene.frame,q);
  const value=s=>plateau(s.frames,img=>d.read(scan(img),d.stages.length-1));
  let end;
  for(const j of positions)end=await b.advance(j);
  const base={outcome:value(end),trials:[]};
  if(!q.residuals)return base;
  for(const v of variants(q.residuals)){
    const {moves,...fields}=v;
    let s=await b.prefix(i+v.k),trial={...fields,readings:[]};
    const start=s.levelsCompleted;
    for(let k=v.k;k<moves.length;k++){
      const command=moves[k];
      const before=s;
      s=await b.call(command==='reduce'?{action:5}:at(l.controls[command].point));
      if(s.levelsCompleted>start){trial.credit=k;trial.outcome=value(s);break}
      const reading=ask(t,i+k);
      const stage=v.kind==='omit'?ask(t,i+k+1).stage:reading.next;
      const observed=d.read(scan(s.frame),stage);
      trial.readings.push({k,observed,same:signature(before)===signature(s)});
      if(v.kind==='omit'&&command==='reduce'){trial.blocked=k;break}
      if(s.state==='GAME_OVER'||command==='reduce'&&!observed.left.length){trial.stopped=k;break}
    }
    base.trials.push(trial);
  }
  return base;
}
const active='RECR',inventory='CRAF';
const file=evidence+'U211u-';
if(import.meta.main&&process.argv[2]==='--capture'){
  const data=read(file+'paired.json.gz');
  for(const [t,run,id]of [[select(data,active,true),exchange,'old'],[select(data,active),exchange,'orders'],[select(data,inventory),material,'materials']]){
    const result=await experiment(t,run);
    save(file+id+'.json.gz',result);
    console.log(id,result.costs);
  }
}

export function inspectSuffixes(data,old,orders,materials){
  const base=select(data,active,true),after=select(data,active),source=select(data,inventory);
  for(const [a,t]of [[old,base],[orders,after],[materials,source]]){
    assert.equal(a.source,t.row.hash);assert.equal(t.row.hash,digest(t.row.steps));
    assert.equal(digest(t.decisions),t.row.audit);
    assert.equal(a.code,t.row.code);
    assert.equal(a.results.length,t.row.levels);
  }
  const queues={before:[],after:[],solutions:0,states:0,edges:0,identical:0,caution:0,
    removed:0,substituted:0,swapped:0,valid:0,losses:0,rejoined:0,winningSwaps:0,equivalent:0};
  const controls=chunks(base.row);
  const rows=chunks(after.row);
  for(const [i,positions]of rows.entries()){
    const q=ask(after,positions[0]).residuals,play=orders.results[i];
    const prior=old.results[i].outcome.a,now=play.outcome.a;
    assert.equal(prior.left.length,q.previous);assert.equal(now.left.length,q.value);
    assert.equal(prior.right.length+now.right.length,0);
    assert.deepEqual(prior,ask(base,controls[i].at(-1)).expected);
    assert.deepEqual(now,ask(after,positions.at(-1)).expected);
    assert.equal(q.cost,positions.length);assert.equal(q.cost,controls[i].length);
    queues.before.push(prior.left.length);queues.after.push(now.left.length);
    queues.solutions+=Number(q.successes);queues.edges+=q.edges;queues.states+=q.states;
    queues.caution+=q.caution;queues.identical+=q.equivalent;
    const planned=variants(q);
    assert.equal(play.trials.length,planned.length);
    for(const [j,u]of play.trials.entries()){
      const v=q.variants.find(t=>t.k===u.k);
      assert.equal(u.kind,planned[j].kind);assert.equal(u.k,planned[j].k);assert.equal(u.a,planned[j].a);
      if(u.kind==='omit'){
        assert.equal(u.blocked,v.omit);assert(u.readings.at(-1).same);
        assert.equal(u.readings.at(-1).k,u.blocked);
        queues.removed++;continue;
      }
      const other=v.other.find(t=>t.choice===u.a);
      const swap=u.kind==='swap';
      const rule=swap?v.swap:other.difference;
      if(swap)queues.swapped++;else{
        queues.substituted++;
        if(other.equivalent)queues.equivalent++;
      }
      if(rule.blocked!=null)assert.equal(u.stopped,rule.blocked-1);
      else assert(rule.outcome);
      const credit=u.credit!=null;
      assert.equal(credit,!!rule.outcome?.won);
      if(credit){
        queues.valid++;if(swap)queues.winningSwaps++;
        assert.equal(u.outcome.a.left.length,rule.outcome.value);
        assert.equal(u.outcome.a.right.length,0);
      }else queues.losses++;
      const sameAgain=u.readings.find(r=>same(r.observed,ask(after,positions[r.k]).expected));
      // Terminal nodes coalesce by value. Restrict physical convergence
      // of inventories to two independently observed nonterminal states.
      assert.equal(sameAgain&&sameAgain.k+1,rule.again<positions.length?rule.again:undefined);
      if(sameAgain)queues.rejoined++;
    }
  }
  const stock={selections:0,released:0,substituted:0,unfunded:0,withdrawals:0,confirmed:0};
  for(const [i,positions]of chunks(source.row).entries()){
    const {selections,withdrawals}=materials.results[i];
    assert.deepEqual(selections.map(r=>r.j),positions.filter(j=>ask(source,j).action.op==='take'));
    for(const r of selections){
      const {state,expected,reservation:v}=ask(source,r.j);
      assert.deepEqual(r.selected,expected);
      assert(v.returns);assert.deepEqual(r.returned,state);
      stock.selections++;stock.released++;
      assert.equal(v.trials.trials[0].stopped,1);
      assert(r.unfunded.same&&!r.unfunded.goal);assert.deepEqual(r.unfunded.state,state);
      stock.unfunded++;
      if(!v.available){assert(!r.other);continue}
      assert(v.alternate.rejoined&&v.alternate.difference);
      assert.deepEqual(r.other,v.alternate.first);assert.deepEqual(r.replaced,expected);
      assert.equal(v.trials.trials[1].changes.complete,'same');
      assert(r.exact&&r.confirmed);stock.substituted++;stock.confirmed++;
    }
    const cuts=ask(source,positions[0]).withdrawals;
    assert.deepEqual(withdrawals.map(t=>t.at),cuts.map(t=>t.at));
    for(const [j,r]of withdrawals.entries()){
      const v=cuts[j],{k,c,stock:observed}=r.missing;
      assert(!v.covered&&v.missing.some(([key])=>key===c));
      assert.equal(new Map(observed).get(c),0);
      const consumer=positions.findIndex((id,i)=>i>k&&['operate','deliver'].includes(ask(source,id).action.op));
      assert.equal(consumer,v.failedAt);stock.withdrawals++;
    }
  }
  return {stock,queues,cost:old.costs.paid+orders.costs.paid+materials.costs.paid,
    sources:[old,orders,materials].map(r=>digest(r))};
}
export function suffixes(){
  return inspectSuffixes(...['paired','old','orders','materials'].map(k=>read(file+k+'.json.gz')));
}
if(import.meta.main&&process.argv[2]!=='--capture'){
  assert.equal(process.argv[2],'--check');
  console.log(suffixes());
}
