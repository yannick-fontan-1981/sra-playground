// Disjoint from the decision loop. At the opening, select each
// visually grounded actor and test the same directional interventions
// with and without an apparent perimeter. No colour selects an actor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {discriminate,scopeTest} from '../../src/gsa/factors/scope.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';

const memory=['U141','U142'].map(v=>read(evidence+v+'-inferences.json.gz').folds);
const bank=k=>memory.flatMap(fs=>fs.find(t=>t.test.includes(k)).models.inferences);
const agents=(s,t)=>s.agents.join()===t.agents.join()&&s.crates.join()===t.crates.join();
const pick=(x,j)=>{
  const [a,b]=x.scene.cells[x.state.agents[j]].source;
  return {action:6,point:{x:a,y:b}};
};
function plan(g,s,radius,budget=3){
  const queue=[{state:s,path:[]}],known=new Set([identify(s)]),all=[];
  // Seek a genuinely discriminating trial. Approach via mutations on
  // which a passive cursor and a field predict exactly the same state.
  for(const {state,path}of queue){
    for(let d=1;d<=4;d++){
      const v=scopeTest(g,state,d,radius);
      const passive=identify(v.passive),field=identify(v.enclosed);
      const separates=['passive','push','pull','swap'].every(k=>identify(v[k])!==field);
      const distinct=['inside','beyond','diamond'].filter(k=>identify(v[k])!==field).length;
      const score=(separates?6:0)+distinct-path.length;
      if(separates||!path.length)all.push({score,path,d,separates});
      if(path.length<budget&&field===passive&&!known.has(field)){
        known.add(field);queue.push({state:v.enclosed,path:[...path,d]});
      }
    }
  }
  const first=all.filter(t=>!t.path.length);
  if(!first.some(t=>t.separates)){
    const best=all.filter(t=>t.separates).sort((a,b)=>b.score-a.score)[0];
    if(best)first.push(best);
  }
  return first;
}
async function check(r,radius){
  const h=dispatcher(r.seed);
  const {call,prefix,costs}=bench(h,r),rows=[],actors=[];
  const launch=b=>{
    const x=new Relative(bank(r.code));x.setup(scan(b.frame),b.availableActionIds);return x;
  };
  try{
    const first=await prefix(0),initial=launch(first);
    const n=initial.scene?.tones.length??0;
    for(let j=0;j<n;j++){
      if(j&&!first.availableActionIds.includes(6))continue;
      const select=async()=>{
        const b=await prefix(0),x=launch(b);
        if(!j)return {b,x};
        const k=pick(x,j),v=await call(k);
        if(v.levelsCompleted||v.state!=='NOT_FINISHED')return;
        x.observe(scan(b.frame),scan(v.frame),{d:6,p:[k.point.x,k.point.y]},false);
        if(!x.scene||x.state.turn!==j||!agents(x.state,x.scene.base))return;
        return {b:v,x};
      };
      const chosen=await select();
      if(!chosen)continue;
      const {x,b}=chosen,g=x.scene,active=g.tones[x.state.turn];
      const q=x.outlines.get(active);
      const extent=q?.radius??radius;
      actors.push({j,outline:q?.radius,sides:q?.covered,onset:q?.onset,opening:signature(b)});
      // A matched non-marked actor tests the same geometric extension
      // as a negative control, including ordinary contact when present.
      for(const t of plan(g,x.state,extent)){
        const branch=await select();assert.equal(signature(branch.b),signature(b));
        const y=branch.x;
        let last=branch.b;
        const row={j,extent,visible:!!q,path:t.path,d:t.d,screened:t.separates};
        rows.push(row);
        for(const a of t.path){
          const next=await call({action:a});
          if(next.levelsCompleted||next.state!=='NOT_FINISHED'){y.scene=undefined;break}
          y.observe(scan(last.frame),scan(next.frame),{d:a},false);
          last=next;
          if(!y.scene||y.state.turn!==j)break;
        }
        if(!y.scene||y.state.turn!==j)continue;
        const alternatives=scopeTest(y.scene,y.state,t.d,extent);
        row.from=signature(last);
        const outcome=await call({action:t.d});
        row.to=signature(outcome);
        if(outcome.levelsCompleted||outcome.state!=='NOT_FINISHED')continue;
        const z=readOccupants(y.scene,scan(outcome.frame));
        if(!z)continue;
        const current=y.state.agents[j];
        const feedback=y.observe(scan(last.frame),scan(outcome.frame),{d:t.d},false);
        if(feedback?.revealed?.length)row.revealed=feedback.revealed;
        if(feedback?.reconstruction!=null)row.reconstruction=feedback.reconstruction;
        Object.assign(row,discriminate(alternatives,z.state),{
          followed:z.state.agents[j]!==current?z.outline?.radius===extent:undefined
        });
      }
    }
    return {code:r.code,opening:r.opening,n,actors,rows,costs};
  }finally{h.close()}
}
function score(tests,marked){
  const actors=tests.flatMap(t=>t.actors.filter(a=>!!a.outline===marked));
  const cases=tests.flatMap(t=>t.rows.filter(r=>r.visible===marked&&r.matches));
  const yes=tests.filter(t=>t.rows.some(r=>r.visible===marked&&r.evidence>0)).map(t=>t.code);
  return {actors:actors.length,n:cases.length,yes,reconstructed:cases.filter(t=>!t.matches.length&&t.reconstruction).length,positive:cases.filter(t=>t.evidence>0).length,
    negative:cases.filter(t=>t.evidence<0).length,unexplained:cases.filter(t=>!t.matches.length).length,
    following:cases.filter(t=>t.followed).length,detached:cases.filter(t=>t.followed===false).length};
}
export async function audit(){
  const all=read(evidence+'U148c-results.json.gz').arms[3].rows;
  const source=all.find(t=>t.code==='SS05');
  const radius=source.intents[0].inference.perimeter.radius;
  const tests=[];
  for(const r of all.filter(t=>t.code.startsWith('SS')&&t!==source))tests.push(await check(r,radius));
  return {source:source.hash,radius,tests,proof:digest(tests),positive:score(tests,true),negative:score(tests,false)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const x=await audit();
  save(process.argv[2]??evidence+'U148i-fields.json.gz',x);
  console.log(x.positive,x.negative);
}
