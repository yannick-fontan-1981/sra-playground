// Worlds are kept anonymous to the reasoner. Only the examiner connects
// an outcome to a situation, and only after the question has been formed.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {exclusions} from './partition.mjs';
import {split} from './separate-probe.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {describeMenu,describeChange} from '../../src/gsa/factors/consequence-questions.mjs';
import {repertoire,answer,capable,proposeQuestions,interpret} from '../../src/gsa/factors/transfer-questions.mjs';

export function abstract({i,origin,results}){
  const s=scan(origin.frame);
  const survey=describeMenu(s,results.map(t=>t.c));
  const effects=results.map(({c,view,credit})=>describeChange(s,c,credit?undefined:scan(view.frame),
    {credit,terminal:view.state==='GAME_OVER',before:origin.availableActionIds,after:view.availableActionIds}));
  return {i,survey,effects};
}
export function capture(path){
  const {summary,all}=read(evidence+'U525b-actions.json.gz');
  assert.equal(digest(all),summary.proof);
  assert.deepEqual(all.map(w=>w.code).sort(),successes);
  const data=all.map(({code,proof,parent})=>{
    const f=read(join(path,code+'.json.gz'));
    assert.equal(f.reference,parent);assert.equal(f.proof,proof);assert.equal(digest(f.observations),proof);
    return {code,items:f.observations.map(abstract)};
  });
  return {data,summary:{parent:summary.proof,proof:digest(data)}};
}
const methods=['prior','backed','vote','similar','permission','combined','other','conditional'];
function blank(){return {n:0,possible:0,unknown:0,unavailable:0,alternative:0,
  counts:Object.fromEntries(methods.map(k=>[k,[0,0,0,0]]))}}
function add(t,r,truth,alternative){
  t.n++;t.possible+=+(truth!==1);t.unknown+=+r.unknown;t.unavailable+=+r.changedPermission;t.alternative+=+alternative;
  for(const k of methods){
    const a=r[k];assert(a);
    t.counts[k][a&truth?(a===1?1:0):a===1?3:2]++;
  }
}
const names=['first','information','pair','decision'];
function empty(half){
  const variants=half?names:['first'];
  const table=()=>Object.fromEntries(variants.map(k=>[k,blank()]));
  return {n:0,immediate:0,valid:0,trials:0,empty:0,reordered:0,all:table(),unknown:table(),
    conditions:{},absence:{},cases:0};
}
export function examine(sampler,actual,splits,report){
  for(const {probes,moves}of splits){
    const {questions,expected}=proposeQuestions(sampler,{probes,moves});
    report.cases++;if(!questions.length)report.empty++;
    // The examiner computes the truth separately. The readout sees a
    // single selected answer and never the score for the other actions.
    for(const q of questions){
      const truth=capable(moves.map(j=>actual[j]),q.need);
      report.n++;
      if(q.immediate){report.immediate++;report.valid+=+!!(q.immediate&truth);continue}
      report.trials++;report.reordered+=+(q.indices.information!==q.indices.decision);
      const cache=new Map();
      for(const name of Object.keys(report.all)){
        const j=q.indices[name];
        if(!cache.has(j)){
          const r=interpret(q,expected[j],answer(actual[probes[j]]));
          assert.equal(q.prior,r.prior);cache.set(j,r);
        }
        const r=cache.get(j),other=!!q.substitute;
        add(report.all[name],r,truth,other);
        if(r.unknown)add(report.unknown[name],r,truth,other);
        if(name===('decision'in report.all?'decision':'first')){
          add(report.conditions[q.need]??=blank(),r,truth,other);
          if(truth===1)add(report.absence[q.need]??=blank(),r,truth,other);
        }
      }
    }
  }
}
export function evaluate(data,identities,limits=[6,12,24]){
  const {sets}=exclusions(identities),records=[];
  for(const excluded of new Set(sets.values())){
    const test=data.filter(w=>excluded.has(w.code)),train=data.filter(w=>!excluded.has(w.code));
    const bank=train.map(w=>w.items.map(({survey,effects})=>({survey,effects})));
    const compare=repertoire(bank);
    const donors=train.map(t=>t.code);
    for(const {code,items}of test){
      assert(!donors.includes(code));
      const byLimit=Object.fromEntries(limits.map(k=>[k,{single:empty(false),half:empty(true)}]));
      const counts=[];
      for(const {survey,effects}of items){
        const n=survey.choices.length;
        if(n<2){counts.push(null);continue}
        const answers=compare(survey,Math.max(...limits)).map(r=>r.effects);
        counts.push(answers.length);
        if(answers.length<2)continue;
        const single=split(n,false),half=split(n,true);
        for(const k of limits){
          const rows=answers.slice(0,k);
          examine(rows,effects,single,byLimit[k].single);
          examine(rows,effects,half,byLimit[k].half);
        }
      }
      records.push({code,donors,byLimit,counts});
    }
  }
  assert.equal(records.length,data.length);
  return records;
}
function total(t,m){return t.counts[m][0]+t.counts[m][1]}
function pool(groups){
  const x=blank();
  for(const g of groups){
    for(const k in x)if(k!=='counts')x[k]+=g[k];
    for(const m of methods)for(let i=0;i<4;i++)x.counts[m][i]+=g.counts[m][i];
  }
  for(const m of methods)assert.equal(sum(x.counts[m]),x.n);
  return x;
}
function compare(g,f,d,h,b){
  const delta=g.map(r=>total(f(r),d)-total(h(r),b));
  const net=sum(delta);
  const relative=g.filter(r=>f(r).n).map(r=>(total(f(r),d)-total(h(r),b))/f(r).n);
  return {better:delta.filter(v=>v>0).length,worse:delta.filter(v=>v<0).length,net,
    withoutBest:net-Math.max(...delta,0),average:relative.length?sum(relative)/relative.length:null};
}
function summarize(g){
  const out=empty('decision'in g[0].all);
  for(const k in out)if(typeof out[k]==='number')out[k]=sum(g,t=>t[k]);
  for(const field of ['all','unknown'])for(const k in out[field]){
    const pick=r=>r[field][k],p=pool(g.map(pick));
    const change=(a,b)=>compare(g,pick,a,pick,b);
    const comparisons={overPrior:change('combined','prior'),overSimilar:change('combined','similar'),
      overSubstitute:change('combined','other'),selective:change('conditional','backed')};
    if(field==='all')comparisons.overFirst=compare(g,pick,'combined',r=>r.all.first,'combined');
    out[field][k]={...p,comparisons};
  }
  for(const key of ['conditions','absence']){
    const names=[...new Set(g.flatMap(t=>Object.keys(t[key])))].sort();
    for(const n of names)out[key][n]=pool(g.map(t=>t[key][n]).filter(Boolean));
  }
  const ref=out.all.decision??out.all.first;
  assert.equal(ref.n,out.trials);assert.equal(out.trials+out.immediate,out.n);
  assert.equal(sum(Object.values(out.conditions),t=>t.n),ref.n);
  assert.equal(sum(Object.values(out.absence),t=>t.n),ref.n-ref.possible);
  return out;
}
export function main(path){
  const p=read(evidence+'U526a-protocol.json'),file=evidence+'U526b-repertoire.json.gz';
  const archive=process.argv.includes('--reuse')?read(file):capture(path);
  assert.equal(digest(archive.data),archive.summary.proof);
  if(process.argv.includes('--save'))save(file,archive);
  const {identities}=read(evidence+'U28-bank.json.gz');
  const records=evaluate(archive.data,identities);
  const sizes=records.flatMap(r=>r.counts);
  const summary={protocol:digest(p),parent:archive.summary.proof,proof:digest(records),exclusions:digest(identities),
    counts:['correct action','correct absence','wrong action','wrong absence'],worlds:records.length,
    starts:sizes.length,multiple:sizes.filter(t=>t!==null).length,enough:sizes.filter(t=>t>=2).length,
    covered:records.filter(t=>t.counts.some(n=>n>=2)).length,settings:{}};
  for(const k in records[0].byLimit){
    const by=summary.settings[k]={};
    for(const kind of ['single','half']){
      const r=by[kind]=summarize(records.map(t=>t.byLimit[k][kind]));
      for(const [q,a]of Object.entries(r.all)){
        console.log(k,kind,q,r.n,r.immediate,r.valid,a.n,a.possible,a.unknown,...methods.map(m=>total(a,m)));
      }
    }
  }
  if(process.argv.includes('--save')){
    save(evidence+'U526c-decisions.json.gz',{records,summary});save(evidence+'U526c-decisions.json',summary);
  }
}
if(import.meta.main)main(process.argv[2]);
