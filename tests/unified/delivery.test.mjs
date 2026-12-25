import test from 'node:test';
import assert from 'node:assert/strict';
import {frame,account,validateDelivery,destination,variables} from '../../src/gsa/factors/delivery.mjs';
import {flow,contours} from '../../src/gsa/factors/carriage.mjs';
import {assignments,ordering} from '../../src/gsa/factors/populations.mjs';
import {transfer,complete,compose,identity} from '../../src/gsa/factors/allocation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transferFor} from '../../scripts/unified/teach-delivery.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

const blank=()=>Array.from({length:42},()=>Array(42).fill(0));
function square(r,[x,y],value,half=1,rim=false){
  for(let i=-half;i<=half;i++)for(let j=-half;j<=half;j++){
    if(!rim||Math.max(Math.abs(i),Math.abs(j))===half)r[y+j][x+i]=value;
  }
  return r;
}
const a=[8,28],b=[21,18];
function setup(){
  const x=square(square(blank(),a,4),b,5,0);
  const y=square(structuredClone(x),a,6,2,true);
  const z=square(blank(),b,4);
  return {x,y,z,q:frame(scan(x),a,scan(y)),c:{d:6,p:b}};
}
test('a flow is an exact translated loss and gain, including disconnected pieces',()=>{
  const x=blank(),z=blank();
  for(const [i,j] of [[3,5],[4,6],[6,7]]){x[j][i]=8;z[j-2][i+1]=8}
  const moved=()=>flow(x,z).filter(t=>t.tone===8);
  assert.deepEqual(moved()[0].vector,[1,-2]);
  z[4][5]=0;z[4][8]=8;
  assert.equal(moved().length,0);
});
test('an applied pigment can move, be replicated or have been there without a selection',()=>{
  const {q,c,x,y,z}=setup();
  const shifted=account(q,c,scan(z),x);
  assert.equal(shifted.packets[0].count,9);
  assert(shifted.delivery&&shifted.controlled&&shifted.release);
  assert.equal(shifted.copies.length,0);
  // A single changing dot is below the observable material threshold.
  assert.equal(account(q,c,scan(square(structuredClone(y),b,4)),x).copies.length,0);
  const area=square(structuredClone(x),b,5),prompt=square(structuredClone(y),b,5);
  const copied=account(frame(scan(area),a,scan(prompt)),c,scan(square(structuredClone(prompt),b,4)),area);
  assert(copied.delivery&&copied.residence);
  assert.equal(copied.packets.length,0);
  assert.equal(account(q,c,scan(z),z).delivery,false);
  assert.equal(account(q,c,scan(x),x).delivery,false);
  assert.equal(account(q,c,scan([[1]]) ),undefined);
  assert.equal(contours(x,y,b).length,0);
});
test('the relation and material evidence survive reorientation and relabelling',()=>{
  const {q,c,x,y,z}=setup();
  const rotate=rows=>rows[0].map((_,i)=>rows.map(line=>(line[i]+5)%13).reverse());
  const turn=([x,y])=>[41-y,x];
  const changed=frame(scan(rotate(x)),turn(a),scan(rotate(y)));
  const other={d:6,p:turn(b)};
  assert.equal(destination(q,c),destination(changed,other));
  assert.equal(account(changed,other,scan(rotate(z)),rotate(x)).packets[0].count,9);
  assert.equal(new Set(variables).size,variables.length);
});

function stocks(labels=[8,2,9],repeat=false){
  const x=blank();
  for(const i of [0,1,2]){
    const p=7+10*i;
    square(x,[p,32],[2,9,8][i]);
    square(x,[p,6],labels[i],2,true);
    square(x,[p,18],5,0);
    if(repeat)square(x,[p,23],5,0);
  }
  const y=square(structuredClone(x),[7,32],6,2,true);
  return frame(scan(x),[7,32],scan(y));
}
test('two relations bind a series, ambiguity is represented and a broken correspondence is discarded',()=>{
  const proposals=assignments(stocks());
  assert.equal(proposals.length,1);
  assert.deepEqual(proposals[0].items.map(t=>t.where),[[4],[5],[3]]);
  assert.equal(assignments(stocks([8,8,2])).length,0);
  assert(assignments(stocks(undefined,true)).length>1);
});
test('one transition system handles temporary placements and constrained one-to-one deliveries',()=>{
  const separate=assignments(stocks())[0];
  const common={items:[{where:[1]},{where:[1]}],capacity:[2,2,2],
    places:[[0,1],[],[]],precedence:[[],[0]]};
  for(const m of [common,separate]){
    const p=compose(m,m.places,5,0);
    assert(p);
    assert.equal(p.cost,5);
    assert.equal(compose(m,m.places,4,0),undefined);
    let state=m.places;
    for(const [i,j] of p.moves)state=transfer(m,state,i,j);
    assert(complete(m,state));
    assert(!complete(m,m.places));
    assert.notEqual(identity(state),identity(m.places));
  }
  assert.equal(transfer(common,[[0],[1],[]],0,1),undefined);
  assert.equal(transfer(separate,separate.places,0,3),undefined);
});
test('ordering requires a visible extremity and consistent, adjoining inequalities',()=>{
  const sample=[1,2,4].map((mass,i)=>({depth:i*2,mass,thickness:2}));
  assert.equal(ordering(sample,sample[0]).increasing,1);
  assert.equal(ordering(sample,sample[2]).increasing,-1);
  assert(!ordering(sample,sample[1]));
  sample[1].mass=7;
  assert(!ordering(sample,sample[0]));
  sample[1].mass=2;sample[1].depth++;
  assert(!ordering(sample,sample[0]));
});
test('material instruction is a set of anonymous relation trees with no exposure to equivalent games',async()=>{
  const bank=read(evidence+'U28-bank.json.gz'),d=read(evidence+'U75-delivery.json.gz');
  const raw=read(evidence+'U73-precedence.json.gz');
  assert.equal(d.partition,digest(bank.identities));
  assert.equal(d.mentors,raw.mentors);
  for(const [c,r] of Object.entries(d.records))assert.equal(r.proof,raw.records[c].proof);
  for(const [i,f] of d.folds.entries()){
    assert.deepEqual(f.test,bank.cohorts[i].test);
    assert.deepEqual(f.donors,bank.cohorts[i].train.filter(c=>c in raw.records));
    assert.equal(digest(f.models),f.hash);assert.equal(digest(f.control),f.comparison);
    for(const c of f.test){
      assert(!f.donors.includes(c));
      assert.deepEqual(transferFor(c),f.models);
      assert.deepEqual(transferFor(c,true),f.control);
    }
  }
  const c=d.folds[0].test[0],get=async p=>(await trainingPacket('factoreddelivery'+p,c))[0];
  assert.deepEqual((await get('')).delivery,transferFor(c));
  assert.deepEqual((await get('withoutreceiver')).delivery,transferFor(c,true));
  assert(!('delivery' in await get('withoutdelivery')));
  assert.throws(()=>validateDelivery({...transferFor(c),address:[1,2]}));
  assert.throws(()=>validateDelivery({...transferFor(c),transport:{...transferFor(c).transport,game:c}}));
});
