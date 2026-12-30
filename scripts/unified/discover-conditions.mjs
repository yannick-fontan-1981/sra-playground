// The examiner supplies the pair to diagnose, not its direction. Source
// exclusion applies to the choice and orientation of the new variables.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {pairedConditions} from '../../src/gsa/factors/paired-conditions.mjs';
import {contrasts,applyContrast} from '../../src/gsa/factors/separate-settings.mjs';

const methods={cover:{},orient:{method:'orient'},local:{group:'local',method:'orient'},
  context:{group:'context',method:'orient'},material:{group:'material',method:'orient'},
  relation:{group:'relation',method:'orient'},permuted:{method:'orient'}};
const capacities=[1,4,24,Infinity];
const shuffled=(code,i)=>parseInt(digest([code,i,'U561']).slice(0,2),16)%2===1;
export function situations(root,d){
  const rows=new Map();
  for(const [phase,worlds]of Object.entries(d.records))for(const w of worlds){
    const data=read(join(root,'U435-events',w.code+'.json.gz'));
    assert.equal(data.digest,digest(data.examples));
    const rowsAt=rows.get(w.code)??[];
    let memo;
    for(const r of w.entries){
      if(!r.different||r.d===r.source)continue;
      const motion=r.responses.find(t=>t.d===r.d);
      const moves=v=>v.some(x=>x!==0);
      if(moves(motion.before)===moves(motion.after))continue;
      const {i}=r,step=data.examples[i];
      assert.equal(step.action,r.source);
      if(memo?.i!==i)memo={i,x:scan(step.view),y:scan(data.examples[i+1].view)};
      const {x,y}=memo,t=x.all[r.id],s=y.kinds.get(t.kind)[0],point=step.point&&[step.point.x,step.point.y];
      const fields=pairedConditions(x,y,t,r.d,undefined,point);
      const inverse=pairedConditions(y,x,s,r.d,undefined,point);
      assert.deepEqual(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,-v])),inverse);
      const positive=moves(motion.after);
      rowsAt.push({i,phase,role:r.id,d:r.d,novel:!r.seen,fields,positive,
        alias:r.stage==='measured'&&r.sameReadout,flip:shuffled(w.code,i)});
    }
    if(rowsAt.length)rows.set(w.code,rowsAt);
  }
  return [...rows].map(([code,examples])=>({code,examples}));
}
function decide(tree,fields){
  const output=applyContrast(tree,fields);
  const reverse=applyContrast(tree,Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,-v])));
  assert.equal(output.rank,reverse.rank);
  assert(output.answer===-reverse.answer);
  return output;
}
export function cross(rows,identities){
  const {sets}=exclusions(identities);
  const groups=[],records=[];
  for(const held of new Set(sets.values())){
    const test=rows.filter(w=>held.has(w.code)),train=rows.filter(w=>!held.has(w.code));
    if(!test.length)continue;
    assert(test.every(w=>train.every(t=>!sets.get(w.code).has(t.code))));
    const trees={};
    for(const [name,params]of Object.entries(methods)){
      trees[name]=contrasts(train.map(w=>w.examples.map(t=>({
        fields:t.fields,positive:name==='permuted'?t.positive!==t.flip:t.positive}))),params);
    }
    groups.push({test:test.map(w=>w.code),sources:train.map(w=>w.code),trees});
    for(const {code,examples}of test){
      records.push({code,items:examples.map(t=>({...t,output:Object.fromEntries(Object.entries(trees)
        .map(([k,m])=>[k,decide(m,t.fields)]))}))});
    }
  }
  assert.equal(records.length,rows.length);
  return {groups,records};
}
function performance(a,name,limit){
  let right=0,wrong=0,unknown=0,separated=0,activation=0,denial=0;
  const worlds=new Map();
  for(const t of a){
    const out=t.output[name];
    const measured=out.rank!=null&&out.rank<=limit;
    if(measured)separated++;
    const score=measured?out.answer*(t.positive?1:-1):0;
    if(score>0)right++;
    else if(score<0)wrong++;
    else unknown++;
    const hits=.5*(1+score);
    if(t.positive)activation+=hits;else denial+=hits;
    worlds.set(t.code,(worlds.get(t.code)??0)+hits-.5);
  }
  const changes=[...worlds.values()],hit=right+.5*unknown,net=hit-.5*a.length;
  assert.equal(net,sum(changes));
  return {separated,right,wrong,unknown,hit,activation,denial,net,better:changes.filter(x=>x>0).length,
    worse:changes.filter(x=>x<0).length,withoutBest:net-Math.max(0,...changes)};
}
export function evaluate(records,keep){
  const a=records.flatMap(w=>w.items.filter(keep).map(t=>({...t,code:w.code})));
  const methodsUsed={};
  for(const name in methods)methodsUsed[name]=Object.fromEntries(capacities.map(n=>
    [Number.isFinite(n)?n:'all',performance(a,name,n)]));
  return {n:a.length,worlds:new Set(a.map(t=>t.code)).size,
    activation:a.filter(t=>t.positive).length,separable:a.filter(t=>Object.keys(t.fields).length).length,
    pairs:new Set(a.map(t=>[t.code,t.i,t.d].join('/'))).size,methods:methodsUsed};
}
export function main(root){
  const d=read(evidence+'U556b-direction.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.records),d.summary.proof);
  const data=cross(situations(root,d),identities);
  const samples={all:()=>true,first:t=>t.novel,alias:t=>t.alias,motion:t=>t.phase==='U553',
    signal:t=>t.phase==='U554',same:t=>t.phase==='U554'&&t.alias};
  const summary={parent:d.summary.proof,protocol:digest(read(evidence+'U561a-protocol.json')),
    proof:digest(data),exclusions:digest(identities)};
  for(const [k,keep]of Object.entries(samples)){
    const t=summary[k]=evaluate(data.records,keep);
    console.log(k,t.n,t.activation,t.separable);
    for(const key of ['cover','orient','local','context','material','relation','permuted']){
      const ms=t.methods[key];
      console.log(key,Object.values(ms).map(s=>s.separated+'/'+s.hit).join(' '),ms.all.withoutBest);
    }
  }
  if(process.argv.includes('--save')){
    save(evidence+'U561b-separation.json',summary);
    save(evidence+'U561b-separation.json.gz',{summary,...data});
  }
}
if(import.meta.main)main(process.argv[2]);
