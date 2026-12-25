// Exercise the public interface of the existing finite world. This is
// an abstract experiment. The simulator's hidden state never enters the
// predicted worlds, including during reset and undo.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {compileWorld} from '../../src/gsa/possible-world.mjs';
import {deliberate,adjudicate,recover} from '../../src/gsa/factors/inquiry.mjs';
import {examples} from './transfer-clauses.mjs';
import {complete,rank} from '../../src/gsa/factors/arguments.mjs';

const names=xs=>[...xs].sort();
const visible=(w,s)=>[w.complete(s),w.see(s)];
const key=s=>JSON.stringify(names(s));
function apply(w,s,a){
  try{return w.next(s,a).value}
  catch(x){if(!/Simultaneous conflict/.test(x.message))throw x}
}
export function blackBox(spec){
  const w=compileWorld(spec);
  const stack=[];
  let s=w.start;
  return {see:()=>visible(w,s),command:a=>{
    if(a==='undo'){assert(stack.length);s=stack.pop()}
    else if(a==='reset'){stack.length=0;s=w.start}
    else {stack.push(s);s=w.next(s,a).value}
    return visible(w,s);
  }};
}
function shortest(m,remaining,max=512){
  const queue=[{s:m.state,path:[]}],seen=new Set([key(m.state)]);
  const actions=names(m.w.actions.keys());
  for(let i=0;i<queue.length&&i<max;i++){
    const {s,path}=queue[i];
    if(path.length>=remaining)continue;
    for(const a of actions){
      const next=m.advance(s,a);
      if(!next||seen.has(key(next)))continue;
      const extended=[...path,a];
      if(m.complete(next))return extended;
      seen.add(key(next));queue.push({s:next,path:extended});
    }
  }
}
export function mask(spec,i,side){
  const column=side==='post'?2:1;
  return {...spec,laws:spec.laws.map((r,j)=>i!==j?r:r.map((z,k)=>k===column?'':z))};
}
// Only the explicit alphabet, the unmasked fragment and the model
// learned on other worlds are visible here. Neither the true literals
// nor their number are used to propose a repair.
export function proposals(sketch,i,side,candidates,program,limit){
  const column=side==='post'?2:1;
  assert.equal(sketch.laws[i][column],'');
  const ranked=rank(program.tree,candidates);
  const best=complete(ranked,program.threshold);
  const list=[[]],seen=new Set(['']);
  const offer=xs=>{
    const k=names(xs).join(' ');
    if(seen.has(k)||xs.some(t=>xs.includes('!'+t))||list.length>=limit)return;
    list.push(xs);seen.add(k);
  };
  if(!best.conflict)offer(best.guesses);
  // Leave all ties open inside the candidate set. Do not select a
  // literal by its name or original position when a tie straddles a cut.
  const thresholds=[...new Set(ranked.map(t=>t.p))].sort((a,b)=>b-a);
  for(const t of thresholds){
    const group=ranked.filter(r=>r.p===t).map(r=>r.literal);
    const stronger=ranked.filter(r=>r.p>t).map(r=>r.literal);
    const alternatives=group.flatMap(x=>[[x],[...stronger,x]]);
    if(list.length+new Set(alternatives.map(x=>names(x).join(' '))).size<=limit)
      for(const set of alternatives)offer(set);
    offer([...stronger,...group]);
  }
  return instantiate(sketch,i,side,list);
}
function instantiate(sketch,i,side,list){
  const column=side==='post'?2:1;
  return list.map((terms,id)=>{
    const laws=sketch.laws.map((r,j)=>i!==j?r:r.map((z,k)=>k===column?terms.join(' '):z));
    const w=compileWorld({...sketch,laws});
    return {id,terms,w,state:w.start,advance:(s,a)=>apply(w,s,a),complete:w.complete,
      visible:s=>visible(w,s)};
  });
}
// Permute the proposed groundings, preserving sign, set size, which
// alternatives overlap, the empty alternative and the branching budget.
// No random number is needed by the decision procedure.
export function permute(lists,atoms,seed){
  const keys=[...atoms],permutation=[...keys];
  for(let i=keys.length-1;i>0;i--){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const j=Math.floor((i+1)*seed/4294967296);
    [permutation[i],permutation[j]]=[permutation[j],permutation[i]];
  }
  const renamed=new Map(keys.map((a,i)=>[a,permutation[i]]));
  return lists.map(l=>l.map(t=>t.startsWith('!')?'!'+renamed.get(t.slice(1)):renamed.get(t)));
}
function rankPaths(models,left){
  const paths=models.map(m=>shortest(m,left)).filter(Boolean);
  return deliberate(models,paths,{remaining:left})[0];
}
export function experiment(world,proposed,{restoration=true,budget=16}={}){
  let models=proposed,screen=world.see(),discarded=0;
  const history=[],turns=[];
  const end=reason=>({success:screen[0],reason,discarded,turns,remaining:models.map(t=>t.id)});
  let informative=false;
  while(turns.length<budget&&models.length){
    const left=budget-turns.length;
    const choice=rankPaths(models,left);
    if(!choice){
      if(!restoration)return end('no plan');
      const alive=new Set(models.map(m=>m.id));
      const survivors=entry=>entry.models.filter(m=>alive.has(m.id));
      const action=recover(history,{undo:true,reset:true,left,informative,
        viable:(e,r)=>rankPaths(survivors(e),r)});
      if(!action)return end('no informative restoration');
      for(let k=0;k<action.cost;k++){
        screen=world.command(action.action);
        turns.push({action:action.action,answer:screen});
        if(action.action==='reset')history.length=0;
        else history.pop();
      }
      assert.deepEqual(screen,action.entry.screen);
      models=survivors(action.entry);
      informative=false;
      continue;
    }
    const action=choice.path[0],before=screen;
    const forecasts=choice.reports.map((t,i)=>[models[i].id,t.readings[0]??null]);
    screen=world.command(action);
    const {kept,lost}=adjudicate(choice.reports,screen);
    turns.push({action,forecast:forecasts,answer:screen,planned:choice.path,
      rejected:lost.map(i=>models[i].id)});
    history.push({screen:before,models});
    informative||=!!lost.length;
    discarded+=lost.length;
    models=kept.map(i=>({...models[i],state:models[i].advance(models[i].state,action)}));
    if(screen[0])return end('objective');
  }
  return end(models.length?'budget':'all contradicted');
}
function summary(rows){
  return {cases:rows.length,success:sum(rows,r=>+r.success),gestures:sum(rows,r=>r.turns.length),
    rejected:sum(rows,r=>r.discarded),unknown:rows.filter(t=>t.reason==='all contradicted').length,
    undo:sum(rows,t=>t.turns.filter(v=>v.action==='undo').length),
    reset:sum(rows,t=>t.turns.filter(v=>v.action==='reset').length)};
}
export function run(data){
  const report=[];
  for(const side of ['pre','post'])for(const group of data.tasks[side].withoutObjective.bundles)
    for(const r of group.reports){
      const original=read('docs/unified/distillation/models/'+r.code+'.json');
      assert.equal(r.source,digest(original));
      const {entities,initial,hidden,objective,laws,coherences}=original;
      const spec={entities,initial,hidden,objective,laws,coherences};
      const input=examples(spec,side,false);
      for(const row of r.rows){
        const {i}=row;
        const list=proposals(mask(spec,i,side),i,side,input[i].input,group.program,12);
        const attempted=experiment(blackBox(spec),list);
        const forward=experiment(blackBox(spec),list,{restoration:false});
        const until=experiment(blackBox(spec),list.slice(0,1));
        const terms=list.map(t=>t.terms);
        const sketch=mask(spec,i,side),atoms=[...new Set(input[i].input.map(t=>t.literal.replace(/^!/,'')))];
        const controls=Array.from({length:12},(_,j)=>{
          const changed=permute(terms,atoms,Math.imul(j+1,2654435761));
          assert.deepEqual(changed.map(v=>v.length),terms.map(v=>v.length));
          const run=experiment(blackBox(spec),instantiate(sketch,i,side,changed));
          return {success:run.success,gestures:run.turns.length,proof:digest(run.turns)};
        });
        report.push({code:r.code,i,side,proposals:terms,attempted,forward,until,controls});
      }
    }
  const results={};
  for(const [side,rows] of Object.entries(Object.groupBy(report,t=>t.side))){
    results[side]={};
    for(const k of ['until','forward','attempted'])results[side][k]=summary(rows.map(t=>t[k]));
    results[side].permuted=rows[0].controls.map((_,j)=>({
      successes:sum(rows,t=>+t.controls[j].success),gestures:sum(rows,t=>t.controls[j].gestures)
    }));
    results[side].gain=rows.filter(t=>t.attempted.success&&!t.until.success).length;
    results[side].loss=rows.filter(t=>!t.attempted.success&&t.until.success).length;
    results[side].restoredGain=rows.filter(t=>t.attempted.success&&!t.forward.success).length;
  }
  return {data:digest(data),results,report};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=run(read(evidence+'U65-clauses.json.gz'));
  save(evidence+'U65-interventions.json.gz',result);
  console.log(result.results);
}
