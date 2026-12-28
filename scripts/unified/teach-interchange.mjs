// Offline, closed teaching trajectories. Never put the demonstration,
// a future command, a code or a counterfactual screen into the agent.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,digest,evidence,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {laboratory} from './branch-tests.mjs';
import {dispatcher} from '../hid/native.mjs';
import {decode} from './distill-records.mjs';
import {family} from '../../src/gsa/factors/interaction.mjs';
import {opposite} from '../../src/gsa/factors/geometry.mjs';

const ordinary=t=>Number.isInteger(t?.action)&&t.action>=1&&t.action<=6;
const command=({action,point})=>({action,...point&&{point}});
const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
export function ballot(steps){
  const plans=[],seen=new Set();
  for(let i=0;i+1<steps.length;i++){
    const a=steps[i],b=steps[i+1];
    if(a.level!==b.level||!ordinary(a)||!ordinary(b))continue;
    const repeat=same(a,b);
    const kind=[a,b].map(t=>family(t.action)).join('/');
    const pair=kind==='point/point';
    const mode=repeat?'repeat':kind==='direction/direction'&&opposite(a.action)===b.action?'inverse':'swap';
    // Every adjacent point pair. Other operations have very long
    // homogeneous runs. Sample the first of each *kind* per level
    // before looking at the response. Never cross a restoration.
    const id=[a.level,kind,mode].join('/');
    if(!pair&&seen.has(id))continue;
    seen.add(id);
    const commands=(repeat?[a]:[b,a]).map(command);
    const width=commands.length;
    for(const t of steps.slice(i+2,i+4)){
      if(!ordinary(t)||t.level!==a.level)break;
      commands.push(command(t));
    }
    plans.push({i,kind,mode,width,commands});
  }
  return plans;
}
function record(s){
  return {pixels:pixels(s),w:s.frame[0].length,h:s.frame.length,state:s.state,
    level:s.level,won:s.levelsCompleted,menu:s.availableActionIds};
}
export async function intervene(c,source=reference(c).source,log=()=>{}){
  assert(successes.includes(c)&&source.code===c);
  assert.equal(source.hash,digest(source.steps));
  const native=dispatcher(source.seed),b=bench(native,source);
  const cases=[],plans=new Map(ballot(source.steps).map(t=>[t.i,t]));
  try{
    let state=await b.prefix(0);
    for(const [i]of source.steps.entries()){
      const plan=plans.get(i);
      if(plan){
        const {commands}=plan;
        const before=b.expected(i);
        let result;
        if(!state.availableActionIds.includes(commands[0].action)){
          result={blocked:true};
        }else{
          const branch=laboratory(b,source,i,state);
          result=await branch(commands,record,(effect,j)=>effect.state==='GAME_OVER'||
            j<commands.length&&!effect.menu.includes(commands[j].action));
        }
        cases.push({i,before,...result});
        log(i,cases.length,plans.size,b.costs.paid);
      }
      state=await b.advance(i);
    }
    assert.equal(state.state,'WIN');
    return {code:c,source:source.hash,costs:b.costs,cases,proof:digest(cases)};
  }finally{native.close()}
}
export const archive=evidence+'U218a-interchange.json.gz';
const file=(folder,c)=>join(folder,c+'.json.gz');
export function validate(group,source=reference){
  matchSet(group,successes);
  for(const t of group){
    const {source:r,audit}=source(t.code);
    assert.equal(t.source,r.hash);
    assert.equal(t.proof,digest(t.cases));
    const tests=ballot(r.steps);
    assert.deepEqual(t.cases.map(t=>t.i),tests.map(t=>t.i));
    let newSteps=0;
    for(const [j,row]of t.cases.entries()){
      const {i,before,history,restored,rollbacks,blocked}=row;
      const a=audit.rows[i],plan=tests[j];
      let hash=before,menu=a.before.menu;
      assert.equal(hash,a.before.hash);
      if(blocked){
        assert(!menu.includes(plan.commands[0].action));continue;
      }
      assert.equal(before,restored);
      assert(rollbacks.length&&history.length&&history.length<=plan.commands.length);
      for(const [k,o]of history.entries()){
        assert.equal(o.before,hash);
        assert.deepEqual(o.cmd,plan.commands[k]);
        assert(menu.includes(o.cmd.action));
        const u=o.effect;
        assert.equal(u.pixels.length,u.w*u.h);
        hash=signature({frame:decode(u.pixels,u.w),state:u.state,level:u.level,
          levelsCompleted:u.won,availableActionIds:u.menu});
        assert.equal(hash,o.after);
        menu=u.menu;
        newSteps++;
        assert.equal(o.credited,u.won>=r.steps[i].level);
        if(o.credited||u.state==='GAME_OVER')assert.equal(k,history.length-1);
      }
      if(history.length<plan.commands.length){
        const last=history.at(-1);
        assert(last.credited||last.effect.state==='GAME_OVER'||!menu.includes(plan.commands[history.length].action));
      }
      if(plan.mode==='repeat')assert.equal(history[0].after,r.steps[i].after);
    }
    const {paid,attempted,repeated}=t.costs;
    assert.equal(paid,r.steps.length+newSteps+attempted+repeated);
  }
}
if(import.meta.main){
  const [op,folder,offset='0',stride='1',cache]=process.argv.slice(2);
  if(op==='--run'){
    // Popular long prefixes are distributed first. This ordering has
    // no effect on sampling or on a game's evidence.
    const material=c=>cache?read(file(cache,c)):reference(c);
    const jobs=successes.map(code=>{
      const {steps}=material(code).source;
      const work=ballot(steps).reduce((n,q)=>n+q.i+q.commands.length,steps.length);
      return {code,work};
    }).sort((a,b)=>b.work-a.work);
    for(const [j,{code}]of jobs.entries()){
      if(j%Number(stride)!==Number(offset))continue;
      const loc=file(folder,code);
      if(!existsSync(loc)){
        const row=await intervene(code,material(code).source,(i,a,b,paid)=>{
          if(a===1||a%10===0)console.log(code,i,a,b,paid);
        });
        save(loc,row);
      }
      const t=read(loc);
      assert.equal(t.proof,digest(t.cases));
      console.log(t.code,'complete',t.cases.length,t.costs.paid);
    }
  }else{
    const data=op==='--pack'?successes.map(c=>read(file(folder,c))):read(archive);
    validate(data);
    if(op==='--pack')save(archive,data);
    const counts=Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,t=>t.costs[k])]));
    console.log({games:data.length,pairs:sum(data,t=>t.cases.length),counts});
  }
}
