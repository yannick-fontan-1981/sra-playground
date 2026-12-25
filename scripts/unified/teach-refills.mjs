import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,decode} from './distill-records.mjs';
import {readProbes} from './precedence-probes.mjs';
import {command} from './restoration-probes.mjs';
import {digest,read,save,evidence} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {episode,assimilate} from '../../src/gsa/factors/effects.mjs';
import {readings} from '../../src/gsa/factors/induction.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {carriers} from '../../src/gsa/factors/carrier.mjs';
import {opportunities} from '../../src/gsa/factors/supplies.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
export function exposures(dir,m,record){
  const {source:{events}}=readProbes(dir,m);
  const questions=new Map(record.rows.map(t=>[t.ref,t]));
  const rows=[];
  let world=episode(),s,shapes=new Map();
  const scene=x=>readings(scan(decode(x.frame,x.w)),{});
  for(let [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){world=episode();s=undefined;shapes=new Map();continue}
    s??=scene(x);
    const n=scene(events[i+1]),action=command(x);
    const q=questions.get(i);
    const groups=carriers(ground(world,s).bodies,shapes);
    if(q){
      const at=opportunities(s,q,groups);
      rows.push({i,chosen:at(action),alternatives:q.alternatives.map(v=>at(command(events[v.index])))});
    }
    assimilate(world,s,action,n,i,transition(s,action,n,i));
    s=n;
  }
  return {source:record.proof,proof:digest(rows),rows};
}
export function cases(records,data){
  return Object.entries(records).flatMap(([code,samples])=>{
    const source=data[code][0];
    assert.equal(source.proof,samples.source);
    assert.equal(samples.rows.length,source.rows.length);
    assert.equal(samples.proof,digest(samples.rows));
    return samples.rows.map(({i,chosen,alternatives},j)=>{
      const r=source.rows[j];
      assert.equal(i,r.ref);
      assert.equal(alternatives.length,r.alternatives.length);
      const make=(t,k,original)=>{
        assert.deepEqual(Object.keys(k).sort(),['contact','same','single','spent']);
        assert(Object.values(k).every(x=>typeof x==='boolean'));
        assert(k.contact||!k.same&&!k.single&&!k.spent);
        return {...k,original,ok:t.actual!=null,rise:t.actual>r.remaining,expected:r.predicted===t.actual,
          full:t.actual===r.capacity,actual:t.actual};
      };
      const options=[make(r,chosen,true),...alternatives.map((v,j)=>make(r.alternatives[j],v,false))];
      return {code,i,options,robust:r.tests>=2&&r.variety>=2};
    });
  });
}
function confusion(values,label){
  const truth=values.filter(t=>t.rise),yes=values.filter(t=>t[label]);
  return {known:values.length,rises:truth.length,predicted:yes.length,correct:yes.filter(t=>t.rise).length};
}
export function outcomes(samples){
  const usable=samples.flatMap(t=>t.options.filter(x=>x.ok));
  const tests=samples.filter(t=>t.robust).flatMap(t=>t.options.filter(x=>x.ok));
  const matching=samples.filter(t=>t.options.length>1&&t.options.every(k=>k.ok)&&t.options[0].rise&&
    t.options.slice(1).every(x=>x.expected));
  const conditional=samples.filter(t=>t.options.every(k=>k.ok&&(k.rise||k.expected))&&
      t.options.some(x=>x.rise)&&t.options.some(x=>!x.rise));
  const grouped={};
  for(const {code,options} of conditional){
    const g=grouped[code]??={scenes:0,identified:0,without:0,broad:0,spent:0};
    g.scenes++;
    if(options.every(t=>t.same===t.rise))g.identified++;
    if(options.every(t=>t.contact===t.rise))g.broad++;
    if(options.every(t=>t.spent===t.rise))g.spent++;
    if(options.every(t=>!t.same))g.without++;
  }
  const summary={worlds:Object.keys(grouped).length,trials:conditional.length,chosenRecoveries:matching.length,identified:matching.filter(t=>t.options.every(x=>x.same===x.rise)).length};
  for(const [name,set] of Object.entries({all:usable,teacher:usable.filter(t=>t.original),alternative:usable.filter(t=>!t.original),repeated:tests})){
    summary[name]=Object.fromEntries(['same','contact','spent'].map(k=>[k,confusion(set,k)]));
  }
  return {summary,grouped};
}

const source=evidence+'U93-refills.json.gz';
const prior=()=>read(evidence+'U92-quantities.json.gz');
export function compile(records,archive=prior()){
  assert.equal(Object.keys(records).length,mentors.length);
  for(const m of mentors)assert(records[m.code]);
  const groups=cases(records,archive.records);
  return {parent:digest(archive),records,...outcomes(groups)};
}
export function verify(result){
  const {records,...logged}=result;
  const {records:_,...compiled}=compile(records);
  assert.deepEqual(compiled,logged);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,arg]=process.argv.slice(2);
  let result;
  if(dir==='--show')result=read(arg??source);
  else{
    const archive=prior();
    result=compile(dir==='--assemble'?read(arg):Object.fromEntries(mentors.map(m=>
      [m.code,exposures(dir,m,archive.records[m.code][0])])),archive);
  }
  verify(result);
  if(dir!=='--show')save(source,result);
  console.dir(result.summary,{depth:5});
  console.table(result.grouped);
}
