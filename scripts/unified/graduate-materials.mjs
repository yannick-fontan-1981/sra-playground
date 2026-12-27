// Does a printed operator require an active signal, particular arguments,
// or their exact order? Change one feature per intervention. This runs
// only in the replay harness and never supplies a hint to the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readLedger,balances} from '../../src/gsa/factors/glyph-inventory.mjs';

const equal=(a,b)=>digest(a)===digest(b);
const ordered=a=>a.slice().sort((a,b)=>a-b);
const cmd=([x,y])=>({action:6,point:{x,y}});
const click=({action,point})=>({action,point});
function queries(r,i,g,s){
  const list=[];
  const sample=balances(s,g);
  assert(sample);
  for(let k=i;k<r.steps.length&&r.steps[k].level===r.steps[i].level;k++){
    const {action:{op,rule},mark}=r.intents[k].inference;
    if(op!=='operate')continue;
    const {from,gate}=g.rules[rule];
    assert.deepEqual(from,mark.from);
    assert.equal(gate,mark.address);
    const prefix=r.steps.slice(i,k+1).map(click);
    const ask=(kind,sequence)=>list.push({i,k,rule,kind,sequence});
    if(k===i){
      for(const t of g.controls){
        const u=cmd(sample.point(t.p));
        if(!equal(u,prefix[0]))ask('otherControl',[u]);
      }
    }
    if(k===i+2){
      assert.equal(r.intents[i].inference.action.op,'take');
      for(const [c,n]of sample.state.stock)if(n>0&&c!==from.at(-1))
        ask('replace',[cmd(sample.point(sample.positions.get(c))),...prefix.slice(1)]);
    }
    // Change the entry positions only. Keep the same withdrawals, their
    // order and the exact command used to trigger the transformation.
    if(from.length>1&&new Set(from).size>1&&k===i+2*from.length-1){
      for(let j=0;j<from.length;j++){
        const q=r.intents[i+2*j].inference.action;
        assert.equal(q.op,'place');assert.equal(q.rule,rule);assert.equal(q.seat,j);
      }
      for(let j=1;j<from.length;j++)if(from[0]!==from[j]){
        const sequence=prefix.slice();
        [sequence[0],sequence[2*j]]=[sequence[2*j],sequence[0]];
        assert.notDeepEqual(sequence,prefix);
        ask('exchange',sequence);
      }
    }
    break;
  }
  return list;
}
function encode(s){
  return {frame:pixels(s),width:s.frame[0].length,menu:s.availableActionIds,
    level:s.level,completed:s.levelsCompleted,state:s.state};
}
function load(t){
  return {frame:decode(t.frame,t.width),level:t.level,levelsCompleted:t.completed,
    availableActionIds:t.menu,state:t.state};
}
export async function capture(r){
  const h=dispatcher(r.seed),b=bench(h,r),rows=[],images={};
  function store(s){const key=signature(s);images[key]=encode(s);return key}
  try{
    let state=await b.prefix(0),g;
    for(let i=0;i<r.steps.length;i++){
      const scene=scan(state.frame);
      if(!i||r.steps[i].level!==r.steps[i-1].level)g=readLedger(scene).g;
      const before=store(state);
      assert.equal(before,b.expected(i));
      for(const test of queries(r,i,g,scene)){
        const path=[],restored=[];
        for(const command of test.sequence){
          state=await b.call(command);
          path.push(store(state));
          if(state.levelsCompleted!==r.steps[i].level-1)break;
        }
        // Compare every intermediate return, including an unchanged click.
        // If the implementation skipped an undo point, rebuild from a
        // public prefix rather than infer anything about the undo stack.
        const stops=[before,...path.slice(0,-1)];
        for(const key of stops.reverse()){
          if(state.levelsCompleted!==r.steps[i].level-1||!state.canUndo)break;
          state=await b.call({action:'undo'});b.costs.attempted++;
          restored.push(signature(state));
          if(signature(state)!==key)break;
          b.costs.undo++;
        }
        if(signature(state)!==before){
          const first=r.steps.findIndex(t=>t.level===r.steps[i].level);
          if(state.levelsCompleted===r.steps[i].level-1){
            state=await b.call({action:'reset'});b.costs.attempted++;
            restored.push('reset');
            if(signature(state)===b.expected(first)){
              b.costs.reset++;
              for(let j=first;j<i;j++){
                state=await b.advance(j);
                b.costs.repeated++;
              }
            }
          }
          if(signature(state)!==before){
            state=await b.prefix(i);b.costs.rebuild++;
            restored.push('prefix');
          }
        }
        assert.equal(signature(state),before);
        rows.push({...test,before,path,restored,back:signature(state)});
      }
      state=await b.advance(i);
      store(state);
    }
    assert.equal(state.state,'WIN');
    return {source:r.hash,images,rows,costs:b.costs};
  }finally{h.close()}
}
function inspect(g,original,before,after,kind,trigger){
  if(!before||!after)return {valid:false};
  const {state:b,available}=before,{state:a}=after;
  const {action:{rule},state,expected,mark,binding}=original;
  const {slots}=g.rules[rule];
  const input=b.loads[slots];
  const index=g.controls.findIndex(t=>equal(cmd(before.point(t.p)),trigger));
  assert(index>=0);
  assert.equal(index!==binding.position,kind==='otherControl');
  const matched=available[index]===mark.address;
  const ref=state.loads[slots];
  if(kind==='exchange'){
    assert.notDeepEqual(input,ref);
    assert.deepEqual(ordered(input),ordered(ref));
    const z=structuredClone(b);
    z.loads[slots]=ref;
    assert.deepEqual(z,state);
  }
  if(kind==='otherControl')assert.deepEqual(state,b);
  if(kind==='replace'){
    assert.deepEqual(input.slice(0,-1),ref.slice(0,-1));
    assert.notEqual(input.at(-1),ref.at(-1));
  }
  const equalLoad=equal(a.loads,b.loads);
  const loaded=input.every(t=>t!=null);
  const consumed=loaded&&a.loads[slots].every(t=>t==null);
  const supply=new Map(b.stock);
  const diff=a.stock.flatMap(([c,n])=>n===supply.get(c)?[]:[[c,n-supply.get(c)]]);
  const produced=diff.flatMap(([c,n])=>Array(Math.max(0,n)).fill(c));
  const rules=g.rules.filter(m=>loaded&&m.gate===mark.address&&equal(ordered(input),ordered(m.from)));
  const compatible=rules.some(m=>equal(ordered(m.to),ordered(produced)));
  return {valid:true,from:ref,input,output:mark.to,matched,alternatives:rules.length,
    loaded,retained:b.hand!=null,diff,produced,consumed,equalLoad,compatible,unchanged:equal(a,b),agrees:equal(a,expected)};
}
export function results(r,experiment){
  const {images,rows,costs}=experiment;
  assert.equal(experiment.source,r.hash);
  const scenes=new Map();
  for(const [k,v]of Object.entries(images)){
    const s=load(v);
    assert.equal(signature(s),k);
    scenes.set(k,scan(s.frame));
  }
  let j=0,g;
  const effects=[];
  for(const [i,t]of r.steps.entries()){
    const before=i?r.steps[i-1].after:r.opening,s=scenes.get(before);
    assert(s&&scenes.get(t.after));
    if(!i||r.steps[i-1].level!==t.level)g=readLedger(s).g;
    const observed=balances(s,g);
    assert.deepEqual(observed.state,r.intents[i].inference.state);
    for(const test of queries(r,i,g,s)){
      const {path,restored,back,...logged}=rows[j++];
      assert(restored.length||path.at(-1)===before);
      assert.deepEqual(logged,{...test,before});
      const {kind,k,rule}=test;
      assert.equal(back,before);
      assert.equal(path.length,test.sequence.length);
      assert(path.every(id=>scenes.has(id)));
      const start=path.at(-2)??before,end=path.at(-1),f=r.intents[k].inference;
      assert.equal(rule,f.action.rule);
      const note=inspect(g,f,balances(scenes.get(start),g),balances(scenes.get(end),g),kind,test.sequence.at(-1));
      const sameScreen=end===r.steps[k].after;
      const target=images[r.steps[k].after].frame;
      const changed=[...images[end].frame].filter((x,k)=>x!==target[k]).length;
      effects.push({at:k+1,level:t.level,kind,fromGesture:i+1,sameScreen,changed,...note});
    }
  }
  assert.equal(j,rows.length);
  const count=(xs,p)=>xs.filter(p).length;
  const groups=Object.entries(Object.groupBy(effects,t=>t.kind)).map(([kind,a])=>({
    kind,n:a.length,readable:count(a,t=>t.valid),sameScreen:count(a,t=>t.sameScreen),
    sameResult:count(a,t=>t.agrees),unchanged:count(a,t=>t.unchanged),
    loaded:count(a,t=>t.loaded),activated:count(a,t=>t.matched),consumed:count(a,t=>t.consumed),
    licensed:count(a,t=>t.alternatives>0),compatible:count(a,t=>t.compatible&&t.consumed)
  }));
  return {source:r.hash,groups,measured:sum(rows,t=>t.path.length),...costs,effects};
}

export function inputs(tag){
  const entries=loadRegister().filter(t=>t.tag===tag);
  const records=verifiedSources(entries);
  return records.filter(r=>r.intents.length&&r.intents.every(t=>t.inference?.law==='materialFlow'));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,tag]=process.argv.slice(2);
  assert(['--run','--check','--replay'].includes(mode));
  const cases=inputs(tag);
  assert(cases.length);
  for(const r of cases){
    const f=evidence+tag+'-'+r.code+'-orders.json.gz';
    const experiment=mode==='--check'?read(f).experiment:await capture(r);
    const summary=results(r,experiment);
    if(mode==='--run')save(f,{experiment,summary});
    else assert.equal(digest(read(f)),digest({experiment,summary}));
    const {effects,...totals}=summary;
    console.log(r.code,totals);
  }
}
