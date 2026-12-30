// Compare proposed embodiments of a role under the same stream of
// inputs. Carrier identification, command and reply are kept separate.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {readSample,separate} from './role-availability.mjs';
import {MotionView,trackedOccupant} from '../../src/gsa/factors/motion-view.mjs';
import {scan,key,at,unit,move} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {landmarks,roleMap,displacementTrial,readDisplacement} from '../../src/gsa/factors/role-bearer.mjs';

export const modes=['primary','parts','shape'];
export function bodyStream(examples,emit){
  const detector=new MotionView();
  detector.eligible(examples[0].menu);
  if(!detector.menu)return;
  let marks,prev,measure,serial=0;
  for(let i=0;i<examples.length-1;i++){
    const e=examples[i],d=e.action;
    if(typeof d!=='number'){
      marks=prev=measure=undefined;detector.boundary();detector.eligible(e.menu);continue;
    }
    if(!move(d)){prev=measure=undefined;continue}
    const s=prev??scan(e.view);
    if(!marks){
      const after=scan(examples[i+1].view);
      marks=detector.recover(s,after,{d},undefined,undefined,view=>{
        const t=trackedOccupant(tiles(after,view.d,view.phase),view.tracked.tag);
        if(!t||key(t.p)!==key(at(view.active.p,unit[d])))return;
        return landmarks(view,detector);
      });
      if(marks)serial++;
      prev=after;
      continue;
    }
    const m=measure??roleMap(s,marks);
    const forecast=emit({m,marks,d,i,serial});
    const n=scan(examples[i+1].view);
    const q=roleMap(n,marks);
    forecast(q);
    measure=q;prev=n;
  }
}
export const extendedModes=modes.concat('coherent','continuous');
export function record(examples,variants=modes){
  const readings=[];
  const previous=[];
  bodyStream(examples,({m,marks,d,i,serial})=>{
    const contiguous=readings.at(-1)?.at===i&&readings.at(-1)?.serial===serial;
    const plans=variants.map((mode,j)=>displacementTrial(m,marks,d,mode,contiguous?previous[j]:undefined));
    return q=>{
      const entries=plans.map((x,j)=>{
        previous[j]=undefined;
        if(!x)return;
        const result=readDisplacement(x,q);
        if(result?.step)previous[j]=result.p;
        return {p:x.p,method:x.method,k:x.labels.length,...result&&{delta:result.delta}};
      });
      readings.push({at:i+1,d,serial,entries});
    };
  });
  return readings;
}
const stats=()=>({at:0,abstain:0,unreadable:0,read:0,right:0,still:0,other:0,repeat:0,history:0,
  constant:0,changedSource:0,extra:0,lost:0,afterContrast:0,valid:0,wrong:0,drift:0});
export function verdict(rows,variants=modes){
  const totals=variants.map(stats);
  for(const {records}of rows)for(const sequence of records)for(const [j,t]of totals.entries()){
    const outcomes=new Map(),matched=new Set();
    let prior,serial;
    const close=()=>{t.constant+=Math.max(0,...outcomes.values());outcomes.clear()};
    for(const step of sequence){
      const {d,entries}=step;
      if(step.serial!==serial){prior=undefined;serial=step.serial;matched.clear();close()}
      t.at++;
      const base=entries[0],r=entries[j];
      const comparable=base?.delta&&key(base.delta)===key(unit[d]);
      const correct=r?.delta&&key(r.delta)===key(unit[d]);
      if(correct&&!comparable)t.extra++;
      if(!correct&&comparable)t.lost++;
      if(!r){t.abstain++;continue}
      if(base&&key(base.p)!==key(r.p))t.changedSource++;
      if(!r.delta){t.unreadable++;continue}
      t.read++;
      const effect=key(r.delta);
      if(matched.size>=2){
        t.afterContrast++;
        if(correct)t.valid++;else t.wrong++;
      }
      if(prior!==undefined){t.history++;if(effect===prior)t.repeat++}
      if(correct){t.right++;matched.add(d)}
      else if(effect==='0,0')t.still++;
      else t.other++;
      if(prior===effect&&!correct&&effect!=='0,0')t.drift++;
      outcomes.set(effect,(outcomes.get(effect)??0)+1);
      prior=effect;
    }
    close();
  }
  for(const t of totals){
    assert.equal(t.abstain+t.unreadable+t.read,t.at);
    assert.equal(t.right+t.still+t.other,t.read);
    assert.equal(t.valid+t.wrong,t.afterContrast);
    assert.equal(t.right,totals[0].right+t.extra-t.lost);
  }
  return Object.fromEntries(variants.map((k,i)=>[k,totals[i]]));
}
export function inspect(folder,variants=modes){
  const reference=read('docs/unified/evidence/U615a-availability.json.gz');
  const rows=[];
  for(const code of subset('development')){
    const item=readSample(folder,code);
    const expected=reference.rows.find(t=>t.code===code);
    assert.equal(expected.source,item.digest);
    const examples=separate(item.examples);
    const records=examples.map(a=>record(a,variants));
    for(const [i,x]of records.entries()){
      const check=verdict([{records:[x]}]).primary;
      const observed=expected.results[i];
      assert.equal(check.at,observed.opportunities);
      assert.equal(check.right,observed.predicted);
      assert.equal(check.still,observed.stable);
      assert.equal(check.other,observed.other);
    }
    rows.push({code,source:item.digest,records});
  }
  return {scope:'Previously solved development episodes. Conditional forecasts, not independent actions.',
    rows,totals:verdict(rows,variants)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,output,trial]=process.argv.slice(2);
  assert(!trial||trial==='compound');
  const data=inspect(folder,trial?extendedModes:modes);
  if(output)save(output,data);
  for(const [name,v]of Object.entries(data.totals))console.log(name,JSON.stringify(v));
}
