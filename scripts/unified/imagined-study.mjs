// Conditional prediction under a supplied command sequence, frozen
// at departure. This measures simulation, not discovery of that sequence.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {read,evidence,save,digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {SituatedEffects} from '../../src/gsa/factors/situated-effects.mjs';
import {anticipatePath} from '../../src/gsa/factors/imagined-steps.mjs';

const command=t=>({d:t.d,p:t.xy});
const fresh=()=>({eligible:0,issued:0,measured:0,unavailable:0,steps:0,exact:0,
  chain:0,endpoint:0,partial:0,total:0,transported:0,transfers:0,correct:0});
const match=(predicted,t)=>predicted.length===t.h&&predicted.every((row,y)=>row.length===t.w&&
  row.every((v,x)=>v===parseInt(t.frame[y*t.w+x],16)));
export function assess(table,path,events,i,after){
  let precise=true,transferred=false,whole=true;
  for(let h=1;h<=8;h++){
    const previous=events[i+h-1];
    if(!previous||typeof previous.d==='string')break;
    const r=table[h],z=path[h-1],t=events[i+h];
    r.eligible++;
    if(z)r.issued++;
    if(!t||previous.credit||after[i+h-1].after.state==='GAME_OVER'){
      if(z)r.unavailable++;
      break;
    }
    if(!z)continue;
    r.measured++;
    const right=z.changes.filter(([x,y,v])=>x<t.w&&y<t.h&&v===parseInt(t.frame[y*t.w+x],16)).length;
    const good=right===z.changes.length;
    const full=match(z.state.s.rows,t);
    precise=precise&&good;whole=whole&&full;
    transferred=transferred||z.transferred;
    r.steps+=z.changes.length;r.correct+=right;
    r.exact+=Number(good);r.partial+=Number(!good&&right>0);
    r.chain+=Number(precise);r.endpoint+=Number(full);r.total+=Number(whole);
    r.transported+=Number(precise&&transferred);r.transfers+=Number(transferred);
  }
}

export function qualify(inputs){
  const table=()=>Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,fresh()]));
  const fixed=table(),expanded=table(),stamps=[];
  for(const {source,trace,audit}of inputs){
    inspect(source,trace);stamps.push(trace.proof);
    const model=new SituatedEffects();
    let frame;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){model.boundary();frame=undefined;continue}
      const s=frame??scan(decode(t.frame,t.w));
      const commands=[];
      for(const event of trace.events.slice(i,i+8)){
        if(typeof event.d==='string')break;
        commands.push(command(event));
      }
      model.start(s);
      const active=anticipatePath(s,model,commands),control=anticipatePath(s,model,commands,{transfer:false});
      // No consequences are read until both rollouts are frozen.
      const c=commands[0],trial=model.predict(s,c);
      assess(fixed,control,trace.events,i,audit.rows);
      assess(expanded,active,trace.events,i,audit.rows);
      const next=trace.events[i+1],failed=audit.rows[i].after.state==='GAME_OVER';
      frame=!t.credit&&next&&!failed?scan(decode(next.frame,next.w)):undefined;
      model.observe(s,frame,c,t.credit,failed,trial);
    }
  }
  return {scope:'Condition on the commands of previously admitted successes. No goal, teacher observation or action decision in the simulator.',
    input:digest(stamps),fixed,expanded};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=qualify(approved()),file=evidence+'U368a-rollout.json';
  const prior=read(evidence+'U367a-situated.json');
  assert.equal(r.input,prior.input);
  assert.equal(r.expanded[1].exact,prior.totals.precise);
  assert.equal(r.fixed[1].exact,prior.totals.oldLocal);
  for(const [h,t]of Object.entries(r.expanded))
    console.log(h,t.eligible,t.issued,t.measured,t.exact,t.chain,t.endpoint,t.total,r.fixed[h].chain);
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
