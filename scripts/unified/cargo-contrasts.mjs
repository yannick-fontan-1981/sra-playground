// Generate separate interventions on the same public level. Search through
// poses and choose a different possible falsifier for each conditional effect.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {depot,weigh} from '../../src/gsa/load-lattice.mjs';
import {advance,loadKey,occupied,deliveryRoute} from '../../src/gsa/rigid-route.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),limit=game.get(code).budgets[0];
const load=()=>host.send({type:'load',code,level:1});
const trials=[];
try{
  const entry=await load(),m=depot(entry.frame);
  Object.assign(m,{pairs:new Map(),rejected:new Set(),forbidden:new Set()});
  const {h}=deliveryRoute(m,m.state,limit);
  const cases=new Map(),start=m.state;
  const record=(label,s,path,d)=>{if(!cases.has(label))cases.set(label,{s,path,d})};
  const frontier=new Map([[loadKey(start),{s:start,path:[]}]]);
  for(const {s,path} of frontier.values()){
    if(path.length>=limit||frontier.size>15000)break;
    if(s.held>=0){
      const t=s.cargo[s.held],carrier=m.inkAt.get(s.p);
      const cover=t.cells.map(q=>m.inkAt.get(q)),correct=cover.filter(v=>h.pairs.get(t.ink)===v).length;
      const pivot=carrier===h.pivot;
      if(carrier==null&&!cover.some(v=>v!=null))record('plain',s,path,5);
      if(carrier===h.pairs.get(t.ink)&&!correct)record('carrier-on-receiver',s,path,5);
      if(cover.includes(h.pivot)&&!pivot)record('load-on-pivot',s,path,5);
      if(pivot&&advance(m,h,s,5)?.kind==='pivot')record('carrier-on-pivot',s,path,5);
      if(correct&&correct<t.cells.length&&!pivot)record('partial',s,path,5);
      if(correct===t.cells.length)record('complete',s,path,5);
    }
    for(let d=1;d<=5;d++){
      const op=advance(m,h,s,d);
      if(!op){
        const q=s.p+m.delta[d-1];
        if(d<=4&&s.held>=0&&m.walk.has(q)&&!occupied(s,-1).has(q))record('far-collision',s,path,d);
        if(d<=4&&s.held<0&&s.cargo.some(t=>t.fixed&&t.cells.includes(q)))record('occupied-after-drop',s,path,d);
        continue;
      }
      const k=loadKey(op.s);
      if(!frontier.has(k))frontier.set(k,{s:op.s,path:[...path,d]});
    }
    if(cases.size===8)break;
  }
  for(const [label,{s,path,d}] of cases){
    let b=await load();
    const go=id=>host.send({type:'action',actionId:id===5?5:m.axes[id-1]});
    for(const step of path)b=await go(step);
    const before=weigh(m,b.frame),from=digest(b.frame);
    assert.equal(before.p,s.p);
    const op=advance(m,h,s,d),expected=op?.s??s;
    b=await go(d);
    const after=weigh(m,b.frame),to=digest(b.frame);
    assert.equal(b.levelsCompleted,entry.levelsCompleted);
    assert.equal(after.p,expected.p);
    const held=[...after.articles].filter(([,color])=>!m.material.has(color)).map(([p])=>p);
    assert.deepEqual(held,expected.cargo[expected.held]?.cells??[]);
    assert.equal(from===to,!op);
    const kind=op?.kind??'refused';
    trials.push({label,path,d,kind,from,to,visible:[...after.articles],held});
    console.log(label,path.length+1,kind);
  }
  for(const label of ['plain','far-collision','partial','complete','carrier-on-pivot','occupied-after-drop'])
    assert(cases.has(label));
  if(file)save(file,{code,initial:digest(entry.frame),autonomous:false,trials});
}finally{host.close()}
