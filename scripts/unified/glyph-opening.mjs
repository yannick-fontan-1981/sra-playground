// Hold the alphabet fixed. Change only the presence of boundaries,
// then withdraw only the early estimate of independent observations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical} from './glyph-compact.mjs';
import {contributed} from './glyph-novel.mjs';
import {inspect} from './panel.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';

const base='counted-factoredreadiness';
const design=[{start:null,view:'native'},...['native',...projections].map(view=>({start:0,view}))]
  .flatMap(s=>[base+'withoutdiscrimrank',base].map(policy=>({...s,policy})));
function assess(t){
  const v=contributed(t),r=t.packet.receipt;
  const q=r.unified.decisions[0].modeling.question.inference;
  const estimate=q.opening;
  if(estimate){
    assert.equal(v.policy,base);
    assert.equal(v.start,0);
    assert.equal(q.phase,'contrast');
    assert.equal(q.used.length,1);
    assert(q.used.every(x=>!x.observations&&!x.effect));
    assert.equal(estimate.ranks[q.selection],Math.max(...estimate.ranks));
  }
  return {...v,selection:q.selection,estimate,route:r.steps.map(s=>s.action)};
}
export function results(arms){
  const {source,fingerprint,node,code,memoryDigest}=arms[0].packet.receipt;
  assert.equal(arms.length,design.length);
  const rows=arms.map((t,i)=>{
    const {policy,start,view}=design[i];
    for(const [k,v]of Object.entries({source,fingerprint,node,code,memoryDigest,policy,view}))
      assert.equal(t.packet.receipt[k],v);
    assert.equal(t.start,start);
    return assess(t);
  });
  const pairs=rows.flatMap((v,i)=>{
    if(v.policy!==base)return [];
    const q=rows[i-1];
    assert.equal(q.view,v.view);
    assert.equal(arms[i].record[0].seen,arms[i-1].record[0].seen);
    return [{view:v.view,start:v.start,ranks:v.estimate?.ranks,
      different:q.selection!==v.selection,physical:q.physical===v.physical,
      steps:v.steps-q.steps,levels:v.levels-q.levels,forecasts:v.forecasts-q.forecasts,
      errors:(v.forecasts-v.correct)-(q.forecasts-q.correct)}];
  });
  const summary=[false,true].map(active=>{
    const group=rows.filter(t=>(t.policy===base)===active&&t.start===0);
    const claims=group.flatMap(t=>t.hypotheses);
    return {active,n:group.length,won:group.filter(t=>t.levels===arms[0].packet.receipt.levels).length,
      steps:sum(group,t=>t.steps),forecasts:sum(group,t=>t.forecasts),correct:sum(group,t=>t.correct),
      confirmed:claims.filter(t=>t.judged&&t.matched).length,predicted:claims.length,
      estimates:group.filter(t=>t.estimate).length};
  });
  return {source,fingerprint,node,code,memoryDigest,digest:digest(arms),summary,pairs,rows,
    steps:sum(rows,t=>t.steps),cpuUs:sum(rows,t=>t.cpuUs)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir,code,from='0',stride='1']=process.argv.slice(2);
  assert(['--run','--pack','--check','--replay'].includes(mode));
  const archive=evidence+'U188b-trials.json.gz',out=evidence+'U188b-observations.json.gz';
  const path=i=>join(dir,'run-'+i+'.json.gz');
  if(mode==='--run'){
    assert(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+from;i<design.length;i+=+stride){
      const {start,policy,view}=design[i];
      const t=await trial(code,policy,start,view);
      const r=assess(t);
      save(path(i),t);
      console.log(i,r.policy,r.view,start,r.levels,r.steps,r.forecasts,r.correct,r.hypotheses.length,
        r.hypotheses.filter(t=>t.judged&&t.matched).length);
    }
  }else{
    const arms=mode==='--pack'?design.map((_,i)=>read(path(i))):read(archive);
    const value=results(arms);
    if(mode==='--pack'){save(archive,arms);save(out,value)}
    else{
      assert.equal(digest(value),digest(read(out)));
      if(mode==='--replay')for(const t of arms){
        const {record,proof,start,packet}=t;
        assert.deepEqual(await physical(inspect(packet),record,start,packet.receipt.unified.decisions),proof);
      }
    }
    console.log(value.summary,value.steps,value.cpuUs);
  }
}
