// Prospective interventions on observed settings. This diagnostic may
// replay a witnessed prefix, never a future observation or private state.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {source} from './glyph-settings.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {forecast,stateOf,testForecast} from '../../src/gsa/factors/setting-pairs.mjs';

const hash=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const sig=t=>JSON.stringify(t);
const same=(a,b)=>sig(a)===sig(b);
function* edits(rows,mode){
  let from=0;
  for(const [end,t]of rows.entries())if(t.proof.commit){
    const ids=rows.slice(from,end).map((_,j)=>from+j);
    if(mode==='reverse'){
      if(ids.length>1)yield {from,end,apply:ids.slice().reverse()};
    }else for(const i of ids){
      const apply=mode==='omit'?ids.filter(j=>j!==i):ids.flatMap(j=>j===i?[i,i]:[j]);
      yield {from,end,i,apply};
    }
    from=end+1;
  }
}
async function collect(engine,rows){
  const opening=await engine.send({type:'load',code:source.code,level:1});
  let memory,packet=opening;
  const prefixes=[];
  for(const row of rows){
    assert.equal(hash(packet),row.before);
    const scene=ground(scan(packet.frame),memory);
    assert(scene);
    prefixes.push({scene,packet});
    memory=scene.memory;
    packet=await engine.send(row.command);
    assert.equal(hash(packet),row.after);
    if(row.credit)memory={...memory,live:false};
  }
  return prefixes;
}

async function contrast(engine,rows,prefixes,q){
  const {from,end,i,apply}=q;
  const reference=rows[end],control=prefixes[end].scene;
  const stable=prefixes[from];
  let packet=await engine.send({type:'load',code:source.code,level:1});
  for(let j=0;j<from;j++)packet=await engine.send(rows[j].command);
  assert.equal(hash(packet),hash(stable.packet));
  let scene=stable.scene;
  const seen=[];
  for(const j of apply){
    assert(!rows[j].proof.commit);
    packet=await engine.send(rows[j].command);
    seen.push(hash(packet));
    scene=ground(scan(packet.frame),scene?.memory);
  }
  const prediction=scene&&forecast(scene);
  const frozen=structuredClone(prediction);
  const factual=forecast(control);
  assert.deepEqual(factual.after,reference.proof.predicted);
  const before=hash(packet);
  const n=await engine.send(reference.command);
  const credit=n.levelsCompleted>packet.levelsCompleted;
  const z=credit?undefined:ground(scan(n.frame),scene?.memory);
  const actual=z&&stateOf(z);
  const ok=testForecast(frozen,z,credit);
  const originalWorks=testForecast(factual,z,credit);
  const visibleDifference=hash(n)!==reference.after;
  const distinguish=credit!==reference.credit||!credit&&!!actual&&!same(actual,reference.result.actual);
  const sameConfiguration=scene&&same(frozen?.commands,factual.commands);
  const naive=!credit&&!!actual&&!!scene&&same(actual,stateOf(scene));
  return {...q,level:reference.level,field:i==null?'order':rows[i].proof.effect.what,
    proposal:i==null?undefined:rows[i].proof.effect,seen,before,prediction:frozen,after:hash(n),
    actual,credit,ok,originalWorks,naive,visibleDifference,distinguish,sameConfiguration};
}
const count=(xs,key)=>sum(xs,t=>Number(!!t[key]));
function metrics(xs){
  return Object.fromEntries([['n',xs.length],...['prediction','ok','naive','originalWorks','credit',
    'visibleDifference','distinguish','sameConfiguration'].map(k=>[k,count(xs,k)])]);
}
export async function interventions(mode,limit=Infinity){
  const engine=dispatcher(source.seed);
  const file=read(evidence+'U194a-native.json.gz');
  const rows=file.rows[0].readings;
  try{
    const prefixes=await collect(engine,rows);
    const pairs=[];
    for(const q of edits(rows,mode)){
      const r=await contrast(engine,rows,prefixes,q);
      pairs.push(r);
      if(!r.ok)console.log('miss',r.level,r.field,r.i,r.credit,!!r.prediction,!!r.actual);
      if(pairs.length%10===0)console.log('checked',pairs.length);
      if(pairs.length>=limit)break;
    }
    const groups=Object.groupBy(pairs,t=>t.field);
    return {source:digest(rows),mode,seed:source.seed,code:source.code,pairs,total:metrics(pairs),
      classes:Object.fromEntries(Object.entries(groups).map(([k,xs])=>[k,metrics(xs)]))};
  }finally{engine.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&['omit','twice','reverse'].includes(mode));
  const file=evidence+'U194c-'+mode+'.json.gz',data=await interventions(mode);
  if(op==='--write')save(file,data);
  else assert.equal(digest(data),digest(read(file)));
  console.log(JSON.stringify(data.total));
}
