import assert from 'node:assert/strict';
import {read,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {aperture,scene,touch} from '../../src/gsa/drift-panel.mjs';

// The agent has already delivered its decisions. A second dispatcher
// can now omit a support, compare the same continuation, or test an
// in-game retraction against the host's restoration.
const [source,file]=process.argv.slice(2);
const t=read(source).details.find(x=>x.trajectory.view==='native'&&x.trajectory.finished).trajectory;
const {code,seed,steps}=t;
const h=dispatcher(seed);
const go=s=>h.send(typeof s.action==='string'?{type:s.action}:
  {type:'action',actionId:s.action,...(s.point?{data:s.point}:{})});
const load=()=>h.send({type:'load',code,level:1});
const roles=new Map(),trials=[],retractions=[],queries=new Map();
const sample=(key,limit)=>{
  const n=queries.get(key)??0;
  queries.set(key,n+1);
  return n<limit;
};
const sig=v=>v?digest([v.x,v.gravity,[...v.terrain]]):null;
const same=(a,b)=>a.levelsCompleted===b.levelsCompleted&&a.state===b.state&&digest(a.frame)===digest(b.frame);
let undo=0,rebuilt=0;
async function restore(before,probe,end){
  if(probe.canUndo){
    const b=await go({action:'undo'});
    if(same(b,before)){undo++;return}
  }
  let r=await load();
  for(const s of steps.slice(0,end))r=await go(s);
  assert(same(r,before));
  rebuilt++;
}
try{
  let r=await load(),m,open;
  for(const [i,s] of steps.entries()){
    if(open!==s.level){
      open=s.level;
      m=aperture(r.frame,roles);
      assert(m);
    }
    const b=r;
    if(typeof s.action==='string'){r=await go(s);continue}
    const v=scene(m,b.frame);
    assert(v);
    for(const [ink,role]of m.roles)roles.set(ink,role);
    const role=s.point?v.terrain.get(touch(m,v,s.point)):'motion';
    const next=steps[i+1];
    let other;
    if(s.point&&next?.level===open&&typeof next.action==='number'&&
        sample('omit/'+[open,role,next.point?'point':'lateral'],2)){
      other=await go(next);
      await restore(b,other,i);
    }
    r=await go(s);
    if(other&&r.state==='NOT_FINISHED'){
      const after=await go(next);
      const comparison=g=>({state:g.state,signature:sig(g.levelsCompleted===open-1&&scene(m,g.frame,false))});
      const control=comparison(other),prepared=comparison(after);
      trials.push({i,open,role,command:s.action,next:next.action,control,prepared,
        distinct:digest(control)!==digest(prepared)});
      await restore(r,after,i+1);
    }
    if(r.state==='NOT_FINISHED'&&r.levelsCompleted===open-1&&r.availableActionIds.includes(7)&&
        sample('retract/'+[open,role],1)){
      const a=await go({action:7});
      const actual=sig(scene(m,a.frame,false));
      retractions.push({i,open,role,expected:sig(v),actual,matched:actual===sig(v)});
      await restore(r,a,i+1);
    }
  }
  assert.equal(r.state,'WIN');
}finally{h.close()}
const record={code,source,scored:false,trials,retractions,undo,rebuilt};
if(file)save(file,record);
console.log(undo,rebuilt,retractions.length,retractions.filter(t=>!t.matched).length);
for(const [k,a]of Object.entries(Object.groupBy(trials,t=>t.role)))
  console.log(k,a.length,a.filter(t=>t.distinct).length,a.filter(t=>t.control.state==='GAME_OVER').length);
