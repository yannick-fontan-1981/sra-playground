// Retrospective tests on the existing solved subset. Physical alternatives
// exceeding the original budget are never credited to the scored pilot.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {project} from '../hid/strategy-views.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,evidence,check,game,digest,matchSet,sum} from './harness.mjs';
import {inspect} from './panel.mjs';
import {validate} from './replay.mjs';
import {successes} from './success-contrasts.mjs';

const control='counted-factoredcontracts',candidate='counted-factoredexclusions';
const arms=[control,candidate],views=['native','transpose','combined'];
const pair=['CAVA','PORT'];
const file=evidence+'U211b-passages.json.gz',report=evidence+'U211b-passages.json';
function pack(dir){
  const trials=[];
  for(const view of views)for(const policy of arms){
    const base=join(dir,view,policy);
    const {manifest,rows}=read(join(base,'panel.json.gz'));
    const {runs}=read(join(base,'checked.json.gz'));
    matchSet(rows,pair);
    for(const row of rows){
      assert(successes.includes(row.code));
      const packet=read(join(base,row.code+'.json.gz'));
      assert.deepEqual(inspect(packet,manifest),row);
      const {receipt:r}=packet;
      trials.push({row,proof:runs.find(t=>t.code===row.code),memory:r.memoryDigest,
        decisions:r.unified.decisions});
    }
  }
  return trials;
}
export function alternatives(row,decisions){
  assert.equal(row.audit,digest(decisions));
  const out=[];
  for(const [i,d]of decisions.entries()){
    const q=d.modeling?.question,level=row.steps[i].level;
    const used=i-row.steps.findIndex(t=>t.level===level);
    const left=game.get(row.code).budgets[level-1]-used;
    for(const t of q?.spatial?.exclusions??[]){
      assert(t.sites?.length||t.status==='undetermined');
      assert.equal(t.reference,q.steps.length);
      if(t.via){
        assert.equal(t.status,'avoidable');
        assert.equal(t.via.length-t.reference,t.different);
        if(t.first!=null)assert.equal(t.via.length<=left,t.within);
        if(q.spatial.via==='point')assert(t.via.every(p=>!t.sites.some(z=>digest(z)===digest(p))));
      }else{
        assert(t.status==='undetermined'||t.status==='required in model'&&t.first>0);
      }
      out.push({i,level,left,...t});
    }
  }
  return out;
}
function chosen(tests){
  // Fix selection before asking the game. Different claims can lead to
  // exactly the same physical continuation and must not earn two trials.
  const first=new Set(),unique=new Map();
  for(const t of tests){
    if(!t.via||!t.first)continue;
    const type=t.level+'/'+t.role;
    if(first.has(type))continue;
    first.add(type);
    const key=digest([t.i,t.via]);
    if(!unique.has(key))unique.set(key,{level:t.level,i:t.i,left:t.left,via:t.via,roles:[]});
    unique.get(key).roles.push(t.role);
  }
  return [...unique.values()];
}
async function attempt(row,tests){
  const trials=chosen(tests);
  if(!trials.length)return [];
  const h=dispatcher(row.seed);
  const b=bench(row.view==='native'?h:project(h,row.view),row);
  try{
    const answers=[];
    for(const t of trials){
      let w=await b.prefix(t.i);
      const start=signature(w),observed=[];
      for(const step of t.via){
        const k=Array.isArray(step)?{action:6,point:{x:step[0],y:step[1]}}:{action:step};
        if(w.state!=='NOT_FINISHED'||!w.availableActionIds.includes(k.action))break;
        w=await b.call(k);
        observed.push(signature(w));
        if(w.levelsCompleted>=t.level)break;
      }
      const credit=w.levelsCompleted>=t.level;
      answers.push({...t,start,observed,state:w.state,credit,within:observed.length<=t.left,
        exact:credit&&observed.length===t.via.length});
    }
    return answers;
  }finally{h.close()}
}
export async function evaluate(trials,replay=false){
  assert.equal(trials.length,views.length*arms.length*pair.length);
  const rows=[];
  for(const code of pair)for(const view of views){
    const found=trials.filter(t=>t.row.code===code&&t.row.view===view);
    assert.equal(found.length,2);
    const [a,b]=arms.map(p=>found.find(t=>t.row.policy===p));
    assert.equal(a.memory,b.memory);
    assert.equal(a.row.opening,b.row.opening);
    for(const t of [a,b]){
      check(t.row);
      assert.equal(t.proof.hash,t.row.hash);
      assert.equal(t.proof.count,t.row.steps.length);
      assert.equal(t.proof.won,t.row.won);
    }
    assert.equal(alternatives(a.row,a.decisions).length,0);
    const tests=alternatives(b.row,b.decisions);
    assert(tests.length);
    if(!b.evidence)b.evidence=await attempt(b.row,tests);
    else if(replay)assert.deepEqual(await attempt(b.row,tests),b.evidence);
    const expected=chosen(tests);
    assert.equal(expected.length,b.evidence.length);
    for(const [i,trial]of b.evidence.entries()){
      const {observed,start,credit,state,within,exact,...request}=trial;
      assert.deepEqual(request,expected[i]);
      assert.equal(start,trial.i?b.row.steps[trial.i-1].after:b.row.opening);
      assert.equal(exact,credit&&observed.length===trial.via.length);
      assert.equal(within,observed.length<=trial.left);
    }
    const counts=Object.fromEntries(Object.entries(Object.groupBy(tests,t=>t.status)).map(([k,x])=>[k,x.length]));
    rows.push({code,view,source:b.row.source,baseline:a.row.source,samePath:a.row.hash===b.row.hash,
      before:a.row.won,after:b.row.won,moves:b.row.steps.length,cpuUs:[a.row.cpuUs,b.row.cpuUs],
      counts,exclusions:tests.length,physical:b.evidence.map(({level,i,left,via,roles,observed,exact,within,credit})=>
        ({level,decision:i+1,left,length:via.length,roles,executed:observed.length,exact,within,credit}))});
  }
  if(replay){
    const proof=await validate(trials.map(t=>t.row));
    assert.deepEqual(proof.runs,trials.map(t=>t.proof));
  }
  return {rows,proof:digest(trials),total:sum(rows,t=>t.exclusions)};
}
if(import.meta.main){
  const [op='--check',dir]=process.argv.slice(2);
  assert(['--write','--replay','--check'].includes(op));
  const trials=op==='--write'?pack(dir):read(file);
  const result=await evaluate(trials,op==='--replay');
  if(op==='--write'){save(file,trials);save(report,result)}
  else assert.deepEqual(result,read(report));
  console.log(result.rows.map(t=>[t.code,t.view,t.after,t.samePath,t.exclusions,t.physical.length,
    t.physical.filter(r=>r.exact).length,t.physical.filter(r=>r.exact&&!r.within).length]));
}
