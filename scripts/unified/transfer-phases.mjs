// Repetitive controls outside the games. A single actuator advances
// several indicators and a clock. The experiment varies what is visible
// and what is required at handoff. The executor never uses a period
// inferred by the solver to compute the result.
import assert from 'node:assert/strict';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {recurrence,trim} from '../../src/gsa/factors/cyclic-controls.mjs';
import {stream} from './transfer-networks.mjs';
import {save,read,digest,evidence} from './harness.mjs';

export function learnChannel(observations){
  const steps=new Map();
  for(let i=1;i<observations.length;i++){
    const x=observations[i-1],y=observations[i];
    if(steps.has(x)&&steps.get(x)!==y)return;
    steps.set(x,y);
  }
  return recurrence(observations[0],x=>steps.has(x)?{next:steps.get(x)}:undefined);
}
function channel(draw){
  const transient=draw(4),size=transient+2+draw(9),marks=indices(size).map(i=>draw(1000)*size+i);
  return {value:0,advance(){this.value=this.value+1===size?transient:this.value+1},
    read(){return marks[this.value]}};
}

export function panel(n=1250,seed=33415){
  const rows=[];
  for(let i=0;i<n;i++){
    const draw=stream(seed+i);
    const count=20+draw(210),budget=8+draw(58);
    const channels=indices(3+draw(3)).map(()=>channel(draw));
    const trace=[];
    for(let j=0;j<=count;j++){
      trace.push(channels.map(t=>t.read()));
      for(const c of channels)c.advance();
    }
    const prefix=16;
    const models=channels.map((_,k)=>learnChannel(trace.slice(0,prefix+1).map(s=>s[k])));
    const intents=[[0],[0,1],models.map((_,k)=>k)];
    for(const [k,required]of intents.entries()){
      const grade=t=>{
        const {retain}=trim(t,count);
        const correct=required.every(j=>trace[retain][j]===trace[count][j]);
        return {retain,correct,served:correct&&retain<=budget};
      };
      const first=grade([models[0]]),all=grade(models);
      const selected=grade(required.map(j=>models[j]));
      assert(selected.correct&&all.correct&&selected.retain<=all.retain);
      rows.push({i,mode:k,count,budget,first,all,selected});
    }
  }
  const summary={seed,n,calibration:n*16,cases:rows.length,unchanged:rows.filter(t=>t.count<=t.budget).length,proof:digest(rows)};
  for(const k of ['first','all','selected']){
    summary[k]={served:rows.filter(t=>t[k].served).length,
      includingTraining:rows.filter(t=>t[k].correct&&t[k].retain+16<=t.budget).length,incorrect:rows.filter(t=>!t[k].correct).length,
      cost:rows.reduce((s,t)=>s+t[k].retain,0)};
  }
  return {summary,rows};
}
if(import.meta.main){
  const {summary,rows}=panel(),path=evidence+'U211z-phases.json';
  if(process.argv[2]==='--write'){save(path,summary);save(path+'.gz',rows)}
  else {assert.deepEqual(summary,read(path));assert.equal(digest(read(path+'.gz')),summary.proof)}
  console.log(JSON.stringify(summary));
}
