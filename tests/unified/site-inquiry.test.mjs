import test from 'node:test';
import assert from 'node:assert/strict';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {SiteInquiry,signalPrograms} from '../../src/gsa/site-inquiry.mjs';
import {atContact,measurements,predictedSites,inducePatterns,sameSites} from '../../src/gsa/site-patterns.mjs';

const step=(i,u)=>i*2*u+Math.ceil((u-1)/2);
const adjacent=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
function draw(seed,u=1,ink=2,connected=adjacent){
  const rows=Array.from({length:u*10},()=>Array(u*10).fill(0));
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const tile=connected(seed,[i,j])?ink:1;
    for(let y=0;y<u;y++)for(let x=0;x<u;x++)rows[j*u*2+y][i*u*2+x]=tile;
  }
  return rows;
}
const hit=([i,j],u=1)=>({action_ref:'ACTION6',data:{x:step(i,u),y:step(j,u)}});
function laboratory(transfer=true){
  const k=new Knowledge(),learner=new SiteInquiry(k,{transfer});
  let index=0,scope,rows,unit,ink;
  function open(s,u=1,c=2){
    learner.boundary();
    scope=s;unit=u;ink=c;rows=draw([1,2],unit,ink);
  }
  function click(at,{relation,credit=false}={}){
    const action=hit(at,unit),source='obs/'+index;
    const before={rows,o:{frame_hash:JSON.stringify(rows),observation_ref:source}};
    const trial={action,source,command:'ACTION6:'+action.data.x+','+action.data.y,author:'peer'};
    const q=learner.issue(before,trial,scope);
    rows=draw(at,unit,ink,relation);
    const after={rows,o:{observation_ref:'obs/'+(++index)}};
    const r=learner.settle({before,after,trial,credit});
    return {q,r};
  }
  open('a');
  return {k,learner,click,open};
}

test('membership is inferred from positive and negative offsets, with abstention on disagreement',()=>{
  const field=atContact(draw([1,2]),hit([2,2]));
  const rows=field.positions.map(t=>({facts:measurements(field.at,t,field.unit),
    value:adjacent([2,2],t.map(i=>i/2))}));
  const rules=inducePatterns(rows);
  assert(rules.length>=2);
  assert(sameSites(predictedSites(field,rules),[[2,4],[4,6],[6,4],[4,2]]));
  assert.equal(predictedSites(field,[...rules,[['width',3]]]),undefined);
  assert.deepEqual(inducePatterns(rows.filter(t=>t.value)),[]);
  assert.throws(()=>inducePatterns([{value:null}]));
  assert.throws(()=>measurements([1,2],[2,3],2));
});

test('clicks observed from a peer generate a grounded C11 and an advance two-step prediction under C05',()=>{
  const {click,k}=laboratory();
  const a=click([2,2]),b=click([3,2]),c=click([3,3]),d=click([2,3]);
  assert(!a.q.plan);
  assert.deepEqual(b.q.created.training,[a.r.proof]);
  assert.deepEqual(b.q.questions.map(t=>t.program[1]),['C11']);
  assert.equal(b.r.exact,true);
  assert.deepEqual(c.q.questions.map(t=>t.program[1]),['C11','C05']);
  assert.equal(c.q.plan.then.length,4);
  assert.equal(d.r.pair,true);
  assert.equal(d.q.continuation.from,'obs/2');
  assert.equal(k.meaning(d.r.sequence.id).when.coherence,'C05');
  k.contest(a.r.proof);
  assert.equal(k.status(b.q.plan.concept).state,'open');
  assert(!click([1,3]).q.plan);
});

test('positive tests can transfer across scale and colour, never across a failed local law',()=>{
  for(const enabled of [true,false]){
    const {click,open}=laboratory(enabled);
    click([2,2]);click([3,2]);click([3,3]);
    open('b',2,4);
    const transfer=click([2,2]);
    assert.equal(!!transfer.q.plan?.transfer,enabled);
    if(enabled)assert.equal(transfer.r.exact,true);
    const local=click([3,2],{relation:()=>false});
    assert.equal(local.r.retired,local.q.plan.concept);
    assert.equal(local.r.exact,false);
    assert.equal(local.q.plan.transfer,false);
  }
});

test('a credit is not an empty signal set and a broken chain gives no program',()=>{
  const {click,k,learner}=laboratory();
  const a=click([2,2]),b=click([3,2],{credit:true});
  assert.deepEqual(b.r,{status:'credit'});
  const s=[...learner.local.values()][0];
  const e=s.events[0];
  assert.throws(()=>signalPrograms(k,'a','later','ACTION6:1,1',a.q.root,e,[e,e]));
  assert.throws(()=>signalPrograms(k,'a','later','ACTION6:1,1',a.q.root,{...e,ref:'wrong'}));
  assert.equal(k.status(b.q.created.id).state,'open');
});
