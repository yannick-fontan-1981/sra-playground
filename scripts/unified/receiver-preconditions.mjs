// Measure candidate preconditions immediately before entering the
// proposed site, before seeing the result of that final input.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,digest,game,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {successes} from './admitted-games.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {collect,image} from './arrival-views.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench} from './interventions.mjs';
import {one,frozenQuestions} from './test-receiver-routes.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {candidates} from '../../src/gsa/factors/instruments.mjs';
import {extend} from '../../src/gsa/factors/variables.mjs';
import {stateOfComparison} from './check-receiver-conditions.mjs';

const hist=()=>({records:0,final:0,arrived:0,stalled:0,sameCommand:0,sameScene:0,
  small:{},broad:{}});
const item=(t,k)=>t[k]=(t[k]??0)+1;
function compare(s,m,t){
  const pairs=candidates(s);
  return {small:stateOfComparison(pairs,m,t),broad:stateOfComparison(extend(s,pairs,new Map()),m,t)};
}
export async function inspectEnds(packet,inputs,cache){
  matchSet(inputs.map(x=>x.source),successes);
  const prior=read(evidence+'U402e-execution.json');
  assert.equal(digest(packet.rows),packet.hash);assert.equal(packet.hash,prior.source);
  const records=[];
  for(const {source,trace}of inputs){
    const queries=prior.cases.filter(t=>t.code===source.code);
    if(!queries.length)continue;
    let offset=0,h;
    const entries=new Map();
    for(const seq of episodes(source,trace)){
      entries.set(digest(seq.map(({w,frame,menu,d})=>({w,frame,menu,d}))),offset);
      offset+=seq.length;
    }
    try{
      for(const q of queries){
        const {idx,key}=q,record=packet.rows[idx],history=record.observation;
        const file=cache&&join(cache,key+'.json');
        if(file&&existsSync(file)){
          const {row,proof}=read(file);
          assert.equal(digest(row),proof);assert.equal(row.key,key);
          records.push(row);continue;
        }
        const {step,grid,trials}=frozenQuestions(packet,idx);
        const index=entries.get(digest(history))+step;
        const residual=game.get(source.code).budgets[source.steps[index].level-1]-step;
        assert.equal(key,digest({hash:source.hash,idx,step,grid,trials,offset:index,available:residual}));
        h??=dispatcher(source.seed);
        const tool=bench(h,source),outcomes=[];
        const final=image(history.at(-1));
        for(const [j,t]of trials.entries()){
          let measure;
          const outcome=await one(tool,t,grid,index,residual,(b,d,n)=>{
            if(n+1!==t.path.length)return;
            const current=scan(b.frame),m=tiles(current,grid.stride,grid.phase),site=m.cells[t.site];
            measure={miss:compare(current,m,site),sameScene:digest(current.rows)===digest(final.rows),
              sameCommand:d===history.at(-1).d};
          });
          const a=q.outcomes[j];
          assert.equal(a.path,digest(t.path));
          for(const k of Object.keys(outcome))assert.equal(a[k],outcome[k]);
          const m=tiles(final,grid.stride,grid.phase),site=m.cells[t.site];
          outcomes.push({path:a.path,status:outcome.stop,correct:site===m.hit(record.reference.finish),
            ...measure,success:compare(final,m,site)});
        }
        const row={key,idx,code:source.code,costs:tool.costs,outcomes};
        records.push(row);
        if(file)save(file,{row,proof:digest(row)});
        console.log('compared',idx,outcomes.length);
      }
    }finally{h?.close()}
  }
  assert.equal(records.length,prior.cases.length);
  const groups={reached:hist(),refused:hist(),unrelated:hist()};
  for(const t of records.flatMap(q=>q.outcomes)){
    const g=groups[t.correct?(t.status==='arrival'?'reached':'refused'):'unrelated'];
    g.records++;if(!t.miss)continue;
    g.final++;g.arrived+=+(t.status==='arrival');g.stalled+=+(t.status==='stationary');
    g.sameCommand+=+t.sameCommand;g.sameScene+=+t.sameScene;
    for(const k of ['small','broad'])item(g[k],t.miss[k]+'-'+t.success[k]);
  }
  return {scope:'Third physical replay of each U402e route. Compare the observation immediately preceding the final input with the historical pre-credit image at the same spatial site. Record unavailable when a failed prefix prevented this measurement. Matching appearance is one of several candidate conditions. No labelled example is inserted into a pilot.',
    source:digest(prior),paid:records.reduce((v,r)=>v+r.costs.paid,0),groups,records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=approved();
  const report=await inspectEnds(process.argv[3]?read(process.argv[3]):collect(data),data,process.argv[4]);
  save(process.argv[2],report);console.log(JSON.stringify(report.groups));
}