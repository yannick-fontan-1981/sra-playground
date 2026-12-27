// A prospective stress test. The common observer chooses the first eligible
// public prefix, without consulting the next gesture or the level budget.
// Predict a time and an outcome, then intervene with two simple policies.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {file,matrix} from './public-lessons.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Allowance,anticipate,readStrip,points} from '../../src/gsa/factors/allowance.mjs';

export const planFile=evidence+'U175b-expiry.json.gz',resultsFile=evidence+'U175b-outcomes.json.gz';
const index=()=>read(evidence+'U175a-measurements.json.gz');
const packet=({action,point})=>({action,...point&&{point}});
const reverse=[0,2,1,4,3];
function interventions(history){
  const last=packet(history.at(-1));
  const modes=[[last]],other=reverse[last.action]?
    {action:reverse[last.action]}:history.map(packet).findLast(t=>digest(t)!==digest(last));
  if(other)modes.push([other,last]);
  return modes;
}
export function propose(r,prior){
  const plans=[];
  for(const {start,count,level}of r.lessons){
    const tracker=new Allowance(),prefix=r.steps.slice(start,start+count);
    let s=scan(matrix(prefix[0].grid));
    for(let i=1;i<count;i++){
      const n={w:s.w,h:s.h,rows:matrix(prefix[i].grid)};
      tracker.observe(s,n);
      s=n;
      const t=tracker.best;
      if(!t||!t.ticks||t.hits<3&&t.g.length>4)continue;
      const local=anticipate(t),donors=anticipate(t,1,prior);
      if(local.remaining>60||local.remaining<1)continue;
      const history=prefix.slice(0,i);
      const fixed=Math.ceil((t.g.length-t.value)/t.g.unit);
      plans.push({level,start,index:start+i,g:t.g,origin:t.value,ticks:t.ticks,hits:t.hits,
        length:local.remaining+2,local,donors:donors.remaining,fixed,
        prediction:'restart',modes:interventions(history)});
      break;
    }
  }
  return plans;
}
export function design(directory){
  const {rows,splits}=index(),trials=[];
  for(const row of rows){
    const r=read(file(directory,row.code));
    assert.equal(digest(r),row.digest);
    const plans=propose(r,splits[row.split].prior);
    if(plans.length)trials.push({code:r.code,source:row.digest,plans});
  }
  return {commitment:digest(trials),trials};
}

function outside(g,w){
  const excluded=new Set();
  for(let i=0;i<g.length;i++)for(const [x,y]of points(g,i))excluded.add(y*w+x);
  return (current,prior)=>{
    let delta=0;
    for(let y=0;y<current.length;y++)for(let x=0;x<w;x++)
      if(!excluded.has(y*w+x)&&current[y][x]!==prior[y][x])delta++;
    return delta;
  };
}
export async function stress(b,r,plan,cycle,view){
  const {level,start,index,g,origin,length}=plan,changes=[];
  const opening=matrix(r.steps[start].grid),delta=outside(g,opening[0].length);
  const initial=signature(view);
  assert.equal(initial,b.expected(index));
  assert.equal(readStrip(g,view.frame),origin);
  let cause='limit',paid=0,before=origin;
  for(let j=0;j<length;j++){
    const k=cycle[j%cycle.length];
    if(!view.availableActionIds.includes(k.action)){cause='unavailable';break}
    const last=view;
    view=await b.call(k);paid++;
    const after=signature(view),due=view.levelsCompleted>=level?'credit':view.state!=='NOT_FINISHED'?'over':null;
    if(due){changes.push({after,status:due});cause=due;break}
    const value=readStrip(g,view.frame)??null;
    const board=delta(view.frame,opening),step=delta(view.frame,last.frame);
    changes.push({after,value,board,step});
    // Exact board return. If other pixels changed, retain only a replenishment
    // observation. Even a close match might be a different position.
    if(value===0&&before>0){cause=board===0?'restart':'full';break}
    if(value==null){cause='illegible';break}
    before=value;
  }
  // First try public undo. For a long or destructive probe, reset to the
  // opening and replay the tested prefix. Verify every state and rebuild
  // from the first level if necessary. Recovery is included in the cost.
  let restored='none';
  if(paid===1&&cause!=='credit'&&view.canUndo){
    view=await b.call({action:'undo'});b.costs.attempted++;
    if(signature(view)===initial){restored='undo';b.costs.undo++}
  }
  if(paid&&restored==='none'){
    if(cause!=='credit'){
      view=await b.call({action:'reset'});b.costs.attempted++;
      if(signature(view)===b.expected(start)){
        restored='reset';b.costs.reset++;
        for(let j=start;j<index;j++){
          view=await b.advance(j);
          b.costs.repeated++;
        }
      }
    }
    if(restored==='none'){
      b.costs.rebuild++;
      restored='prefix';view=await b.prefix(index);
    }
  }
  assert.equal(signature(view),initial);
  return {changes,cause,restored};
}
export async function experiment(t,directory){
  const r=read(file(directory,t.code));
  assert.equal(t.source,digest(r));
  const h=dispatcher(r.seed),b=bench(h,r),outcomes=[];
  try{
    for(const [p,plan]of t.plans.entries()){
      const view=await b.prefix(plan.index);
      for(const [j,cycle]of plan.modes.entries()){
        const outcome=await stress(b,r,plan,cycle,view);
        outcomes.push({p,j,...outcome});
      }
    }
    return {code:r.code,plan:digest(t),outcomes,costs:b.costs};
  }finally{h.close()}
}
export function inventory(data){
  const z=data.trials.flatMap(t=>t.plans),n=sum(z,x=>x.modes.length);
  return {titles:data.trials.length,episodes:z.length,branches:n,maxActions:sum(z,x=>x.modes.length*x.length),
    commitment:data.commitment};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,directory,out,only]=process.argv.slice(2);
  if(mode==='--design'||mode==='--verify'){
    const data=design(directory);
    if(mode==='--design')save(planFile,data);
    else assert.deepEqual(data,read(planFile));
    console.log(inventory(data));
  }else{
    assert.equal(mode,'--run');
    const data=read(planFile);
    assert.equal(data.commitment,digest(data.trials));
    for(const t of data.trials){
      if(only&&!only.split(',').includes(t.code))continue;
      const result=await experiment(t,directory);
      save(file(out,t.code),result);
      console.log(t.code,result.outcomes.length,result.costs.paid);
    }
  }
}
