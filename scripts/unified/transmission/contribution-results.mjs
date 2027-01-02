// Retrospective examiner. Never import any of these results into a subject.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './contributions.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './supply-results.mjs';
import {describe,identical} from './audit.mjs';

const source='89a2a9c9746b6b16a89edd7f5c6bfa3ee01a5f3b';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U879b-'+k+'.json.gz');
const previous='docs/unified/evidence/U876b-general.json.gz';
const a=e=>e.proof.acquisition,read=e=>e.review?.reads.find(v=>v.relation==='registration')?.actual;
const same=(r,s,keys)=>{for(const k of keys)assert.deepEqual(r[k],s[k],k)};
const at=(r,s)=>contrastOf(r,s).first?.at;
const all=Object.keys(contrast);

function classification(row,code){
  const ref=row('baseline'),cut=row('category'),matched=row('classify');
  const x=a(ref.events[0]),y=a(cut.events[0]),z=a(matched.events[0]);
  assert.equal(at(ref,cut),1);
  same(x,y,['sense','features','need','eligible','consultation','inference']);
  assert.equal(y.stop,'classification-withheld');
  assert.deepEqual(y.classHeld,x.planned.targets??x.planned.selected.label);
  assert.deepEqual(x.inference,z.inference);
  assert(z.judgments.length>0);
  assert(z.judgments.some(t=>t.matching.labels.length>1));
  const alt=['literal','near','decline'];
  for(const arm of alt){
    const t=a(row(arm).events[0]);
    assert.equal(at(ref,row(arm)),1);
    same(t,z,['sense','features','need','consultation']);
    assert.equal(t.judgments.length,z.judgments.length);
    for(const [i,q]of t.judgments.entries()){
      same(q,z.judgments[i],['matching','prediction','charged']);
      assert.equal(q.answer,arm==='near'&&q.matching.labels.length===1?q.matching.labels[0]:null);
    }
  }
  const failed=['category',...alt];
  for(const k of failed){
    assert.equal(row(k).won,0);
    assert.equal(row(k).steps.length,2);
  }
  assert.equal(ref.won,6);
  for(const k of all.filter(k=>![...failed,'classify'].includes(k)))assert.equal(row(k).hash,ref.hash,k);
  if(code==='CATL'){
    assert.equal(matched.hash,ref.hash);
    assert.equal(y.classHeld,15);
    return;
  }
  assert.equal(at(ref,matched),53);
  assert.equal(matched.won,5);
  const u=ref.events[52],v=matched.events[52];
  same(a(u),a(v),['inference','search','fallback']);
  assert.equal(a(u).inference.answers.length,10);
  assert.deepEqual(a(u).planned.targets,a(v).planned.targets);
  assert.equal(a(v).planned.targets.length,25);
  assert.equal(a(u).contrast.considered,16);
  assert(!a(v).contrast);
  assert.equal(u.proof.cost.branches,32);
  assert.equal(v.proof.cost.branches,32);
  assert.equal(a(matched.events.at(-1)).stop,'verification-reserve');
}

function ranking(row){
  const r=row('order');
  const slots=r.events.flatMap((e,i)=>a(e)?.search?.stats?.ranking?[i]:[]);
  assert.deepEqual(slots,[25,40,74]);
  const alternatives=['initial','weak','loss'];
  for(const i of slots){
    const t=a(r.events[i]).search;
    for(const k of alternatives){
      const other=a(row(k).events[i]).search;
      same(t,other,['limits','proposal','fields','forecast']);
      same(t.stats.ranking,other.stats.ranking,['charged','first','lowest','best']);
      assert.deepEqual(t.stats.ranking[k==='weak'?'lowest':k==='initial'?'first':'best'],other.stats.ranking.ordered);
    }
  }
  for(const k of all.filter(k=>![...alternatives,'pooled'].includes(k)))assert.equal(row(k).hash,r.hash);
  assert.equal(r.won,6);
  for(const [k,n,g]of [['initial',84,6],['weak',81,5],['loss',81,5],['pooled',41,6]]){
    assert.equal(at(r,row(k)),n);assert.equal(row(k).won,g);
  }
  const target=k=>a(row(k).events[74]).search;
  assert.equal(target('order').stats.worlds,52);
  for(const [k,m]of [['initial',34],['weak',17],['order',48],['loss',48]]){
    const t=target(k).coupled;
    assert.equal(t.resolved,m);
    assert.equal(t.resolved-t.advantage,10);
    assert.equal(new Set(t.pairs).size,t.distinct);
  }
  assert.deepEqual(r.events[80].proof.command,{d:6,p:[16,54]});
  assert.equal(a(row('weak').events[80]).stop,'no-investigation-left');
  assert.equal(row('loss').hash,row('weak').hash);
}

function multiplicity(row){
  const ref=row('seen'),cut=row('late'),unit=row('unit'),plain=row('unguided'),both=row('unitplain');
  const x=a(ref.events[0]),y=a(cut.events[0]);
  same(x,y,['sense','features','need','eligible','consultation','search']);
  assert.equal(y.stop,'multiplicity-withheld');
  assert.equal(cut.won,0);
  assert.equal(at(ref,cut),1);
  assert.deepEqual(x.search.stats.tallies,[0,1,0]);
  for(const k of all.filter(k=>!['unit','unitplain','flipunit','late','plain','unguided'].includes(k)))
    assert.equal(row(k).hash,ref.hash,k);
  assert.equal(row('flipunit').hash,unit.hash);
  assert.equal(row('plain').hash,plain.hash);
  for(const [t,k,n]of [[unit,1,4],[both,2,4],[plain,6,1]]){assert.equal(t.won,k);assert.equal(at(ref,t),n)}
  assert.equal(ref.won,6);
  assert.equal(ref.won-plain.won-unit.won+both.won,1);
  const u=ref.events[3],v=unit.events[3],b=both.events[3];
  same(a(u),a(v),['sense','features','need','eligible','consultation']);
  assert.deepEqual(a(v).search,a(b).search);
  assert.equal(a(v).search.trials.find(t=>t.law==='prefix').worlds,0);
  assert.equal(a(u).search.trials.find(t=>t.law==='prefix').worlds,1);
  assert.equal(a(v).search.stats.law,'single');
  assert.equal(a(u).search.stats.law,'prefix');
  assert.deepEqual(a(u).search.stats.tallies,[3,0,0]);
  const change=read(u);
  assert.deepEqual(change.changed,[0,3,6,7]);
  assert.deepEqual(change.readings,[3,1,0,1,1,2]);
  assert.deepEqual(a(u).planned.projected,change.readings);
  assert.deepEqual(change.readings.map((_,k)=>a(u).search.stats.projection[0].filter(t=>t===k).length),change.readings);
  assert.deepEqual(read(v).changed,[0,3]);
  assert.deepEqual(read(b).changed,[0]);
  assert.equal(a(unit.events[4]).stop,'no-agreement');
  const cost=r=>describe([r]).spent;
  assert.equal(cost(plain).edges-cost(ref).edges,9260);
  assert.equal(cost(plain).probes-cost(ref).probes,3);
}

function targeted({groups}){
  const before=reference(previous);
  for(const code of focus){
    const row=k=>by(groups,k,code);
    identical(before.get(code),row('baseline'));
    identical(row('baseline'),row('recheck'));
    if(code==='THER')multiplicity(row);
    else if(code==='MIND')ranking(row);
    else classification(row,code);
  }
}
export function general(summary){
  earlier(summary);
  for(const k of Object.keys(paired)){
    const before=reference(previous,k);
    for(const current of summary.groups.get(k))identical(current,before.get(current.code));
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
