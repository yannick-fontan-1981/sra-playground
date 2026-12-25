import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {paintingPanel,center,panelReading} from '../../src/gsa/press-panel.mjs';
import {arrange,applyLayer,imprint,matches,orbitPath} from '../../src/gsa/directional-layers.mjs';
import {instruction,settled} from '../../src/gsa/layered-press.mjs';
import {act,click,numberOf} from '../../src/gsa/law-program.mjs';
import assert from 'node:assert/strict';

const [code,file]=process.argv.slice(2);
const game=baseline.find(t=>t.code===code),h=dispatcher(game.seed);
const send=c=>h.send({type:'action',actionId:numberOf(c),...(numberOf(c)===6?{data:c.data}:{})});
const trials=[],orders=[];
const view=s=>s&&[s.pose,s.ink,!!s.small,digest(s.raster),digest(s.model)];
const equal=(a,b)=>digest(a)===digest(b);
let restored=0,restarted=0;
try{
  for(let level=1;level<=game.levels;level++){
    const start=()=>h.send({type:'load',code,level});
    const initial=await start();
    const m=paintingPanel(initial.frame),s=m.s;
    const jobs=arrange(m,s,Infinity).jobs;
    const goal=async (r,pose)=>{
      for(const id of orbitPath(panelReading(m,r.frame).pose,pose))r=await send(act(m.axes[id-1]));
      assert.deepEqual(panelReading(m,r.frame).pose,pose);
      return r;
    };
    for(const x of [-1,0,1])for(const y of [-1,0,1])if(x||y){
      const pose=[x,y],open=async()=>goal(await start(),pose);
      const b=await open();
      m.s=panelReading(m,b.frame);
      const probes=[1,2,3,4,5].map(d=>act(d));
      if(m.s.small)probes.push(click(m.point(center(m.s.small))));
      for(const ink of m.palette.values())probes.push(click(ink.at));
      for(const c of probes){
        const op=instruction(m,c),z=applyLayer(m,m.s,op);
        const r=await send(c);
        const credit=r.levelsCompleted>=level;
        const seen=settled(m,{rows:r.frame,film:r.frames,o:{state:r.state}},credit);
        const expected=view({...z,small:m.detail&&!z.pose.every(Boolean)});
        const actual=view(seen);
        const ok=!!actual&&equal(expected,actual)&&credit===matches(m,z);
        trials.push({level,pose,op,expected,actual,credit,ok});
        let a;
        if(!credit&&r.canUndo)a=await h.send({type:'undo'});
        if(a&&equal(a.frame,b.frame)&&a.state===b.state)restored++;
        else{assert(equal((await open()).frame,b.frame));restarted++}
      }
    }
    // Reorder every pair of successive applications, moving the tool
    // to the designated pose. Extra occlusion by a later layer matters.
    for(let i=0;i+1<jobs.length;i++){
      const list=jobs.slice(),first=list[i],second=list[i+1];
      [list[i],list[i+1]]=[second,first];
      const overlap=imprint(m,first.pose,first.apply)
        .filter(q=>imprint(m,second.pose,second.apply).includes(q)).length;
      let r=await start(),v=s,z=s;
      for(const job of list){
        r=await goal(r,job.pose);
        v=panelReading(m,r.frame);
        if(v.ink!==job.ink)r=await send(click(m.palette.get(job.ink).at));
        v=panelReading(m,r.frame);
        z=applyLayer(m,{...z,pose:job.pose,ink:job.ink},job);
        r=await send(job.apply==='face'?act(5):click(m.point(center(v.small))));
        if(r.levelsCompleted>=level)break;
      }
      const credit=r.levelsCompleted>=level;
      const read=settled(m,{rows:r.frame,film:r.frames,o:{state:r.state}},credit);
      orders.push({level,i,first,second,overlap,credit,expected:matches(m,z),
        differences:read&&read.raster.filter((c,i)=>c!==m.goal[i]).length,
        ok:!!read&&equal(read.raster,z.raster)&&credit===matches(m,z)});
    }
  }
}finally{h.close()}
if(file)save(file,{code,trials,orders,restored,restarted,scored:false});
console.log(trials.length,trials.filter(t=>!t.ok).length,restored,restarted);
console.log(orders.length,orders.filter(t=>!t.ok).length,orders.filter(t=>t.credit).length);
