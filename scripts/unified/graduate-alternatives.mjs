// Force a different occurrence, then return control to the live
// hypothesis. Its rollback must retain antecedents, exclude the
// rejected occurrence, and finish without a stored action suffix.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,digest,save} from './harness.mjs';
import {sources} from './graduate-bench.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {figuresOn} from '../../src/gsa/factors/glyphs.mjs';
import {Courses} from '../../src/gsa/factors/courses.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
export async function verify(ref){
  const h=dispatcher(ref.seed),b=bench(h,ref);
  const cases=[];
  try{
    for(const [i,t]of ref.steps.entries()){
      if(!i||ref.steps[i-1].level!==t.level)continue;
      const opening=await b.prefix(i);
      const s=scan(opening.frame);
      const moved=new Set();
      for(;;){
        const team=new Courses({relative:true,glyphs:true});
        const learner=team.symbols;
        let previous=await b.prefix(0);
        let q;
        const at=(state,ref)=>{
          const s=scan(state.frame);s.observation=ref;
          const test=learner.propose(s,state.availableActionIds,Infinity);
          assert(test);return test;
        };
        for(let j=0;j<i;j++){
          q=at(previous,j);
          const n=await b.call(click(q.command.p));b.costs.repeated++;
          const credit=n.levelsCompleted>previous.levelsCompleted;
          assert.equal(signature(n),ref.steps[j].after);
          assert(learner.observe(q,credit?undefined:scan(n.frame),credit,j+1));
          if(credit)learner.boundary();
          previous=n;
        }
        assert.equal(signature(previous),signature(opening));
        q=at(previous,i);
        const {items}=figuresOn(s,learner.active.scale.area);
        const alt=items.find(t=>String(t.p)!==String(q.command.p)&&!moved.has(String(t.p)));
        if(!alt)break;
        moved.add(String(alt.p));
        const diverted=await b.call(click(alt.p)),command={d:6,p:alt.p};
        assert(!diverted.levelsCompleted||diverted.levelsCompleted===previous.levelsCompleted);
        const event=q.share(command,scan(diverted.frame),false,i+1);
        assert(event&&!event.advanced);
        const response=learner.recovery({o:{observation_ref:i+1},canUndo:diverted.canUndo,left:Infinity},
          {hash:signature(previous)});
        assert.equal(response?.host,'undo');
        const restored=await b.call({action:response.host});b.costs.attempted++;
        const check=signature(restored)===response.before.hash;
        assert(check);
        b.costs.undo++;
        team.revoke(false,response.restoreSight);
        previous=restored;
        let won=false;
        const path=[];
        for(let j=i;j<ref.steps.length;j++){
          const r=at(previous,j+2);
          if(j===i)assert.notDeepEqual(r.command.p,alt.p);
          path.push(r.command.p);
          const next=await b.call(click(r.command.p));
          const credit=next.levelsCompleted>previous.levelsCompleted;
          assert(learner.observe(r,credit?undefined:scan(next.frame),credit,j+3));
          if(credit){won=true;break}
          previous=next;
        }
        assert(won);
        cases.push({level:t.level,i,choice:q.command.p,other:alt.p,event,check,path,won});
      }
      if(ref.steps[i+1]?.level!==t.level)console.log(t.level,cases.length,b.costs.paid);
    }
    return {source:ref.hash,cost:b.costs,cases,proof:digest(cases)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const ref=sources.find(t=>t.code===process.argv[2]);
  const result=await verify(ref);
  console.log(result.cost);
  save(evidence+'U155b-'+ref.code+'-recovery.json.gz',result);
}
