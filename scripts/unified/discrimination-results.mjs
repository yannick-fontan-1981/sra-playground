// Compare the forecasts on exactly the same observed actions. This
// verifies the record of the prediction, separately from the native
// replay and from the effect of a policy change on the resulting path.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {collect} from './factored-results.mjs';
import {save,read,digest,sum} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {discriminationFor} from './teach-discrimination.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {readings,measurable} from '../../src/gsa/factors/conditions.mjs';
import {conditioned,revise,distinctions} from '../../src/gsa/factors/discrimination.mjs';
import {family} from '../../src/gsa/factors/interaction.mjs';

const pool=new Set(mentors.map(t=>t.code));
const blank=()=>({n:0,changed:0,prior:0,loss:0,better:0,worse:0,priorMiss:0,miss:0,censored:0});
function attach(count,rules,row,truth){
  const [,before,after,values]=row;
  if(values)assert(values.length===distinctions.length&&values.every(v=>Number.isInteger(v)&&Math.abs(v)<=32767));
  assert.equal(after,revise(before,conditioned(rules,values)));
  if(truth==null){count.censored++;return}
  assert.equal(typeof truth,'boolean');
  const x=(before-Number(truth))**2,y=(after-Number(truth))**2;
  count.n++;count.changed+=+(before!==after);
  count.prior+=x;count.loss+=y;
  count.better+=+(x>y);count.worse+=+(x<y);
  count.priorMiss+=+((before>.5)!==truth);
  count.miss+=+((after>.5)!==truth);
}
function verifyChoice(q,actual,options){
  const r=q.preference;
  if(!r)return;
  assert(options.comparable&&!options.keepFrequency);
  const {initial,source,target,gain,loss}=r;
  assert.equal(family(initial.d),family(actual.d));
  if(!options.anyPurpose)assert.equal(r.relation,q.relation);
  for(const x of [source,target]){
    assert(readings.includes(x.feature));
    assert.equal(x.increase,.6*(x.target-x.source)*x.experience*x.quality);
  }
  assert.equal(gain,target.increase-source.increase);
  assert(gain>loss&&loss>=0);
  assert.equal(q.margin,gain-loss);
}
export function verify(row,list,options){
  const {code,won,hash}=row;
  const counts=blank(),choices=[],by={};
  const rules=options.discrimination?discriminationFor(code):undefined;
  assert.equal(row.steps.length,list.length);
  for(const [i,t]of list.entries()){
    const q=t.modeling?.question,plan=q?.distinctions,results=t.modelReceipt?.effects?.distinctions;
    const x=row.steps[i],c={d:x.action,...x.point&&{p:[x.point.x,x.point.y]}};
    if(!rules||typeof x.action!=='number'){
      assert(!plan&&!results&&!q?.preference);continue;
    }
    const expected=readings.filter(name=>measurable(name,c));
    assert.deepEqual(plan.map(t=>t[0]),expected);
    const credit=(row.steps[i+1]?.level??row.won+1)>x.level;
    if(credit)assert(!results);else assert.equal(results.length,plan.length);
    for(const [j,b]of plan.entries()){
      attach(counts,rules,b,results?.[j]);
      attach(by[b[0]]??=blank(),rules,b,results?.[j]);
    }
    if(q.preference){
      verifyChoice(q,c,options);
      choices.push({i,relation:q.relation,initial:q.preference.initial,actual:c,credit});
    }
  }
  if(rules){
    assert.equal(counts.n,row.learning.forecasts.n);
    assert(Math.abs(counts.loss-row.learning.forecasts.loss)<1e-7);
  }
  return {code,won,hash,counts,by,choices};
}
function merge(rows){
  const total=Object.fromEntries(Object.keys(blank()).map(k=>[k,sum(rows,t=>t.counts[k])]));
  const worlds=rows.filter(t=>t.counts.n);
  const average=k=>worlds.length?sum(worlds,t=>t.counts[k]/t.counts.n)/worlds.length:null;
  return {...total,worlds:worlds.length,macroPrior:average('prior'),macro:average('loss'),
    improve:worlds.filter(t=>t.counts.prior>t.counts.loss).length,decline:worlds.filter(t=>t.counts.prior<t.counts.loss).length,
    choices:sum(rows,t=>t.choices.length),using:rows.filter(t=>t.choices.length).length};
}
function totals(rows){
  return {all:merge(rows),demonstrations:merge(rows.filter(t=>pool.has(t.code))),other:merge(rows.filter(t=>!pool.has(t.code)))};
}
function inspect(folder){
  const {manifest,proof,rows:raw}=collect(folder);
  const options=configuration(manifest.policy.replace(/^counted-/,'')),rows=[];
  for(const row of raw){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(verify(row,list,options));
  }
  return {manifest,proof,rows,summary:totals(rows),hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):folders.map(inspect);
  for(const arm of arms){
    assert.equal(arm.hash,digest(arm.rows));
    assert.deepEqual(totals(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.summary.all);
  }
  if(!show)save(file,arms);
}
