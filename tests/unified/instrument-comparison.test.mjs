import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

function matrix(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],['e6b5336f094a5f1dbce4b301de8177f47e13105c']);
  const pairs=verifyComparison(x);
  assert(pairs('linkedContact','rawContact').differences.every(t=>t.equal&&t.review));
  const same=(a,b)=>x.arms[a].records.every((r,i)=>x.arms[b].records[i].hash===r.hash);
  const r=(k,n,view='native')=>x.arms[k].records.find(r=>r.code===n&&r.view===view);
  const steps=(...args)=>x.sequences[r(...args).hash];
  const trace=(...args)=>x.observations[r(...args).trace];
  return {x,pairs,same,r,steps,trace};
}

test('U682 both the distribution of effects and the visibility of the receiver enter the controlled outcome',()=>{
  const {x,pairs,same,r,steps,trace}=matrix('U682b'),{arms}=x;
  assert.equal(Object.values(arms).reduce((n,v)=>n+v.metrics.actions,0),49289);
  const score=k=>arms[k].metrics.won;
  assert.equal(score('linkedContact')-score('visibleAgain')-score('resituate')+score('stock'),1);
  assert.deepEqual(['stock','visibleAgain','resituate','linkedContact','singleContact','alwaysOpen'].map(score),
    [56,56,57,58,52,57]);
  assert.deepEqual(['stock','linkedContact','plainRoute'].map(k=>arms[k].metrics.actions),[2733,2771,2773]);
  const diff=pairs('stock','linkedContact').differences.filter(t=>!t.equal);
  assert.deepEqual(diff.map(t=>[t.code,t.delta]),[['SS07',1],['SS10',1]]);
  for(const key of ['watchContact','firstOnly','visibleAgain'])assert(same('stock',key));
  for(const key of ['quietContact','shortContact','noSupportContact','provisionalOpen'])
    assert(same('linkedContact',key));
  const inspect=(k,n,at)=>r(k,n).projections.find(t=>t.at===at);
  for(const [n,at,horizon,cost,ordinary]of [['SS07',101,26,147,1014],['SS10',244,16,1108,10572]]){
    const {instrument,product,trials}=inspect('linkedContact',n,at);
    assert.deepEqual(instrument.laws,[2,1]);
    assert.equal(product.length,horizon);
    assert.equal(trials[0].expanded,cost);
    assert.equal(inspect('plainRoute',n,at).trials[0].expanded,ordinary);
    assert(!inspect('stock',n,at).trials.some(t=>t.laws.join(',')==='2,1'));
  }
  const partial=inspect('linkedContact','SS08',154);
  assert.equal(partial.product.intent,'expose');
  assert(partial.trials.every(t=>t.cut));
  const b=steps('stock','SS07'),p=steps('linkedContact','SS07');
  assert.deepEqual(b,p.slice(0,101));assert.equal(p[101].action,4);
  const q=steps('linkedContact','SS10'),a=steps('stock','SS10');
  assert.deepEqual(a.slice(0,243),q.slice(0,243));
  assert.deepEqual([a[243].action,q[243].action],[1,3]);
  assert.equal(q.filter(t=>t.level===5).length,16);
  const s=trace('linkedContact','SS07');
  const mask=i=>s.find(t=>t.i===i).after.receipt;
  assert.deepEqual([mask(111).receivers[0].status,mask(112).receivers[0].status],['deferred','supported']);
  assert.equal(mask(111).receivers[0].visible,null);
  assert.equal(mask(112).receivers[0].changed,false);
  assert.equal(mask(112).left,1);
  assert.equal(r('resituate','SS07').won,2);
  assert.equal(r('unprotectedContact','SS06').won,4);
  assert.equal(r('singleContact','SS09').won,2);
  assert.equal(r('alwaysOpen','SS05').won,7);
});

test('U682 transfer views separate one conditional interaction from independent improvements',()=>{
  const {x,same}=matrix('U682d'),{arms}=x;
  assert.equal(Object.values(arms).reduce((n,v)=>n+v.metrics.actions,0),297332);
  const won=k=>arms[k].metrics.won;
  assert.deepEqual(['stock','visibleAgain','resituate','linkedContact','joinedContact'].map(won),
    [509,509,512,522,527]);
  assert(same('visibleAgain','stock'));
  assert(same('watchContact','stock'));
  assert(same('provisionalOpen','linkedContact'));
  const changes=k=>arms[k].records.flatMap((r,i)=>{
    const delta=r.won-arms.stock.records[i].won;
    assert(delta>=0);
    return delta?[[r.code,r.view,delta]]:[];
  });
  const joint=changes('linkedContact');
  assert.equal(joint.filter(([c,,d])=>c==='SS07'&&d===1).length,10);
  assert.deepEqual(joint.filter(([c])=>c==='SS10').map(([,v])=>v).sort(),['mirror','palette','shift']);
  assert.equal(won('linkedContact')-won('visibleAgain')-won('resituate')+won('stock'),10);
  assert.deepEqual(changes('firstOnly').map(t=>t.join('/')).sort(),['SS06/clockwise/5','SS06/combined/5']);
  const historic=read('docs/unified/evidence/U679d-projects.json.gz').arms.transferable;
  const byKey=new Map(historic.records.map(t=>[t.code+'/'+t.view,t.won]));
  for(const [i,r]of arms.joinedContact.records.entries()){
    const previous=byKey.get(r.code+'/'+r.view);
    assert.equal(r.won-arms.linkedContact.records[i].won-previous+arms.stock.records[i].won,0);
  }
});
