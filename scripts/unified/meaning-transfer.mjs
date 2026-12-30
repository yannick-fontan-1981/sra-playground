// Matched comparisons of the perceptual intervention in U593. Every
// accepted run is a public, already admitted development example.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,digest,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';

const root='docs/unified/evidence/';
const design=read(root+'U593a-protocol.json');
const action=t=>[t.action,t.point?.x??null,t.point?.y??null];
const fields=['won','paid','undo','reset','changed','samples','cpuUs'];
const methods=['base','joint','local','wait','retained','retainedLocal','retainedWait'];
const primary=['first','second'];

function onset(a,b){
  const get=(v,i)=>i?v.steps[i-1].after:v.opening;
  assert.equal(a.opening,b.opening);
  for(let i=0;i<Math.min(a.steps.length,b.steps.length);i++){
    const x=a.steps[i],y=b.steps[i];
    assert.equal(x.level,y.level);
    if(action(x).join()!==action(y).join())
      return {i,level:x.level,before:get(a,i),left:action(x),right:action(y),outcomes:[x.after,y.after]};
    assert.equal(x.after,y.after);
  }
  assert.equal(a.steps.length,b.steps.length);
  return null;
}

function admit(dir,code,key,salt){
  assert(successes.includes(code)&&methods.includes(key)&&design.variants.includes(salt));
  const p=join(dir,salt,key,code);
  if(!existsSync(p+'-verified.json.gz'))return;
  const record=read(p+'-verified.json.gz');
  const {manifest,summary:q}=record;
  const {receipt:v,sha256,pixels}=read(p+'.json.gz');
  assert.equal(digest(v),sha256);assert.equal(sha256,record.receipt);
  for(const [k,x]of Object.entries(manifest))assert.deepEqual(v[k],x);
  assert.equal(manifest.presentation,'split-squares');
  assert.equal(manifest.salt,salt);assert.equal(manifest.view,'native');
  assert.equal(manifest.policy,'counted-factored'+design.policies[key]);
  assert.equal(v.summary.authority,0);assert.equal(v.summary.code,'anonymous');
  assert.equal(v.summary.mode,'gsa-only');
  assert.equal(v.summary.actions,q.paid);assert.equal(v.summary.levels,q.won);
  assert.equal(v.code,code);assert.equal(q.code,code);assert.equal(q.policy,v.policy);
  assert.equal(q.memory,v.memoryDigest);assert.equal(q.before,v.opening);
  assert.equal(q.seed,v.seed);assert.deepEqual(q.budgets,v.budgets);
  assert.equal(q.physical,digest(v.steps.map(action)));
  assert.equal(q.trace,digest(v.steps));assert.equal(q.seen,digest(pixels));
  assert.equal(q.samples,pixels.length);
  assert.equal(q.changed,pixels.filter(t=>t[1]!==t[2]).length);
  assert.equal(q.roles.active,q.choices.length);
  assert.equal(q.paid,v.steps.length);assert.equal(q.paid,v.unified.decisions.length);
  assert.equal(q.undo,v.steps.filter(s=>s.action==='undo').length);
  assert.equal(q.reset,v.steps.filter(s=>s.action==='reset').length);
  assert.equal(q.choices.length,v.unified.decisions.filter(t=>t.modeling?.question?.access?.assignment).length);
  assert.equal(q.finished,q.won===q.levels);
  assert.equal(q.reached.length,q.won);
  const ledger=[];
  for(const t of q.choices){
    const s=v.steps[t.i],r=v.unified.decisions[t.i].modeling.question.access.assignment;
    assert.equal(t.level,s.level);
    assert.equal(t.proposal,'6@'+[s.point.x,s.point.y]);
    assert.deepEqual(t,{i:t.i,level:t.level,...r});
    const before=t.i?v.steps[t.i-1].after:v.opening;
    ledger.push({i:t.i,level:t.level,before,after:s.after,played:action(s),...r});
  }
  const {source,fingerprint,node,examiner}=manifest;
  return {meta:{source,fingerprint,node,examiner},record:{key,...q,choices:ledger,receipt:sha256},steps:v.steps,opening:v.opening};
}

export function compareViews(directory,pair=true){
  const cases=pair?design.paired:design.controls;
  const variants=pair?primary:['first','narrow'],arms=pair?methods:['base','retained'];
  const trials=[],contrasts=[],renamed=[],blocked=[];
  let stamp;
  for(const code of cases){
    const runs=new Map();
    let preset;
    for(const salt of variants){
      const open=new Map(),received=new Map();
      for(const arm of arms){
        const run=admit(directory,code,arm,salt);
        if(!run){
          if(pair)throw Error('missing receipt '+code+' '+arm+' '+salt);
          blocked.push({code,arm,salt});continue;
        }
        const {meta,record:r}=run;
        stamp??=meta;assert.deepEqual(stamp,meta);
        const initial={seed:r.seed,budgets:r.budgets,memory:r.memory,before:r.before};
        preset??=initial;assert.deepEqual(preset,initial);
        for(const o of r.openings){
          if(!open.has(o.level))open.set(o.level,o);
          assert.deepEqual(o,open.get(o.level));
        }
        if(pair)assert(r.openings.every(o=>o.labels>=2&&o.displayed!==o.before));
        trials.push(r);received.set(arm,run);
      }
      runs.set(salt,received);
      if(!received.has('retained'))continue;
      const active=received.get('retained');
      for(const [key,prior]of received){
        if(key==='retained')continue;
        const first=onset(prior,active);
        const same=prior.record.trace===active.record.trace;
        assert.equal(same,!first);
        contrasts.push({code,salt,key,first,same,won:active.record.won-prior.record.won,paid:active.record.paid-prior.record.paid});
      }
    }
    if(pair)for(const key of arms){
      const a=runs.get(variants[0]).get(key),b=runs.get(variants[1]).get(key);
      const x=a.record,y=b.record;
      let changed=0,equal=0;
      for(const p of x.openings){
        const other=y.openings.find(q=>q.level===p.level);
        if(!other)continue;
        if(p.before===other.before&&p.displayed!==other.displayed)changed++;
        if(p.before===other.before)equal++;
      }
      const same=x.trace===y.trace;
      assert.equal(same,x.physical===y.physical);
      renamed.push({code,key,same,equal,changed,won:y.won-x.won,paid:y.paid-x.paid});
    }
  }
  const artifact={pair,scope:'Transformed admissions only. Nomination and physical controls unchanged. No new independent game.',
    protocol:digest(design),stamp,trials,contrasts,renamed,blocked};
  return {...artifact,results:effects(artifact)};
}
export function effects(data){
  const totals=[],interactions=[];
  for(const salt of data.pair?primary:['first','narrow']){
    const get=k=>data.trials.filter(t=>t.key===k&&t.salt===salt);
    const common=get('base').filter(t=>get('retained').some(r=>r.code===t.code)).map(t=>t.code);
    for(const key of data.pair?methods:['base','retained']){
      const inputs=get(key).filter(t=>common.includes(t.code));
      assert.deepEqual(inputs.map(t=>t.code),common);
      const rows=Object.fromEntries(fields.map(k=>[k,inputs.reduce((z,t)=>z+t[k],0)]));
      const sum=f=>inputs.reduce((z,t)=>z+f(t),0);
      totals.push({salt,key,paired:common.length,finished:sum(t=>+t.finished),...rows,levels:sum(t=>t.levels),
        actions:sum(t=>t.choices.length),retained:sum(t=>t.readings?.retained??0),
        rejected:sum(t=>t.roles.capped+t.roles.capacity+(t.readings?.capped??0)+(t.readings?.drained??0)+(t.readings?.bounded??0))});
    }
    if(data.pair)for(const code of common){
      const n=k=>get(k).find(t=>t.code===code);
      for(const [factor,base,a,b]of [['exclusive','local','joint','retainedLocal'],['initiative','wait','joint','retainedWait']]){
        const effects={};
        for(const field of ['won','paid','undo','reset']){
          const values=[base,a,b,'retained'].map(k=>n(k)[field]);
          const [v,w,x,y]=values;
          effects[field]={values,factor:w-v,memory:x-v,both:y-v,interaction:y-w-x+v};
        }
        interactions.push({salt,code,factor,...effects});
      }
    }
  }
  return {totals,interactions,checked:data.trials.reduce((z,t)=>z+t.paid,0),images:data.trials.reduce((z,t)=>z+t.samples,0)};
}
export function verify(data){
  const {pair,results,contrasts,renamed,blocked,stamp,trials}=data;
  assert.equal(data.protocol,digest(design));
  assert.match(stamp.source,/^[a-f0-9]{40}$/);
  for(const key of ['fingerprint','examiner'])assert.match(stamp[key],/^[a-f0-9]{64}$/);
  const cases=pair?design.paired:design.controls;
  const variants=pair?primary:['first','narrow'],arms=pair?methods:['base','retained'];
  const expected=new Set(cases.flatMap(c=>variants.flatMap(s=>arms.map(a=>[c,s,a].join('/')))));
  if(pair)assert.equal(blocked.length,0);
  const settings=new Map(),openings=new Map();
  for(const t of trials){
    assert(expected.delete([t.code,t.salt,t.key].join('/')));
    const initial=[t.seed,t.budgets,t.memory,t.before];
    if(!settings.has(t.code))settings.set(t.code,initial);
    assert.deepEqual(initial,settings.get(t.code));
    for(const o of t.openings){
      const id=[t.code,t.salt,o.level].join('/');
      if(!openings.has(id))openings.set(id,o);
      assert.deepEqual(o,openings.get(id));
    }
    assert.equal(t.choices.length,t.roles.active);
    assert.equal(t.won,t.reached.length);assert.equal(t.finished,t.won===t.levels);
    assert(t.choices.every(c=>c.i<t.paid&&c.proposal==='6@'+c.played.slice(1).join(',')&&c.cost<=c.remaining));
  }
  for(const t of blocked)assert(expected.delete([t.code,t.salt,t.arm].join('/')));
  assert.equal(expected.size,0);
  const find=(code,salt,key)=>trials.find(t=>t.code===code&&t.salt===salt&&t.key===key);
  const actual=trials.filter(t=>t.key!=='retained'&&find(t.code,t.salt,'retained'));
  assert.equal(contrasts.length,actual.length);
  for(const [i,x]of contrasts.entries()){
    const a=actual[i],b=find(x.code,x.salt,'retained');
    assert.equal(a,find(x.code,x.salt,x.key));
    assert.equal(x.won,b.won-a.won);assert.equal(x.paid,b.paid-a.paid);
    assert.equal(x.same,a.trace===b.trace);assert.equal(x.same,!x.first);
    if(x.first)assert.notDeepEqual(x.first.left,x.first.right);
  }
  if(pair){
    assert.equal(renamed.length,cases.length*arms.length);
    for(const t of renamed){
      const a=find(t.code,'first',t.key),b=find(t.code,'second',t.key);
      assert.equal(t.same,a.trace===b.trace);assert.equal(t.won,b.won-a.won);assert.equal(t.paid,b.paid-a.paid);
      const equal=a.openings.filter(x=>b.openings.some(y=>x.level===y.level&&x.before===y.before));
      const changed=equal.filter(x=>b.openings.some(y=>x.level===y.level&&x.displayed!==y.displayed));
      assert.equal(t.changed,changed.length);assert.equal(t.equal,equal.length);
    }
  }
  assert.deepEqual(results,effects(data));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const pair=process.argv[2]==='paired';
  assert(pair||process.argv[2]==='controls');
  const path=root+(pair?'U593j-paired':'U593k-controls')+'.json.gz';
  const data=process.argv[3]?compareViews(process.argv[3],pair):read(path);
  verify(data);
  if(process.argv[3])save(path,data);
  for(const t of data.results.totals)
    console.log(t.salt,t.key,t.paired,t.finished,t.won,t.paid,t.undo,t.reset,t.actions,t.retained,t.rejected);
  console.log('replayed',data.results.checked,'images',data.results.images,'blocked',data.blocked.length);
}
