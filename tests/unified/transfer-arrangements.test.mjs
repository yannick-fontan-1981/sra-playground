import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {trellises} from '../../src/gsa/factors/trellis.mjs';
import {arrangements,Attendance} from '../../src/gsa/factors/constellations.mjs';
import {Occupation} from '../../src/gsa/factors/occupation.mjs';
import {contest,opportunities,ground} from '../../src/gsa/factors/contests.mjs';
import {checkInferences} from '../../src/gsa/factors/inferences.mjs';
import {verify} from '../../scripts/unified/teach-arrangements.mjs';
import {evidence,read} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const proof=read(evidence+'U138-arrangements.json.gz');
const bank=read(evidence+'U138-inferences.json.gz');
const source=Object.values(proof.records).find(r=>r.samples.length);
const [law]=arrangements(source.samples);

test('Terminal patterns require contrasts with intermediate moves, including replies',()=>{
  assert.deepEqual(verify(proof),bank);
  assert.equal(law.reply,1);
  assert.equal(law.n,5);
  assert.deepEqual(law.forms,[[[0,0],[0,1],[0,2]],[[0,0],[1,1],[2,2]]]);
  assert.deepEqual(arrangements(source.samples.slice(0,1)),[]);
  const altered=structuredClone(source.samples);
  altered[0].negatives.push(altered[0].final);
  assert.deepEqual(arrangements(altered),[]);
  assert.throws(()=>checkInferences([{...law,code:'name'}]));
  assert.throws(()=>checkInferences([{...law,forms:[[[1,1],[2,2]]]}]));
  assert.throws(()=>checkInferences([{...law,forms:[[[0,0],[0,0]]]}]));
  assert.throws(()=>checkInferences([{...law,reply:41}]));
  assert.throws(()=>checkInferences([{...law,op:'execute'}]));
});

test('An intervention never changes the recipient or the untouched input fields',async()=>{
  const packet=async name=>(await trainingPacket('counted-factored'+name,'CONN'))[0];
  const old=await packet('seams'),control=await packet('neutralallatseams');
  for(const [name,legacy,terms] of [
    ['patterns',old,[law]],['neutralonlyinferencesatpatterns',old,[]],
    ['neutralexceptinferencesatpatterns',control,[law]],['neutralallatpatterns',control,[]]
  ]){
    const {inferences,...rest}=await packet(name);
    assert.deepEqual(inferences,terms);
    assert.deepEqual(rest,legacy);
  }
  assert.deepEqual((await trainingPacket('factoredpatterns','TICT'))[0].inferences,[]);
  for(const f of bank.folds){
    assert(f.test.every(t=>!f.donors.includes(t)));
    checkInferences(f.models.inferences);
  }
});

// Variable surface sizes and pigments. A second board has a
// different occupied corner, so only one support direction fits.
function draw({axis=1,hue=9,ground=4,other=7,n=6,m=5,step=4,copies=2,sites}={}){
  const w=n*step+3,h=m*step+3;
  const rows=Array.from({length:h},()=>Array(copies*w).fill(ground));
  for(let j=0;j<copies;j++){
    for(let y=0;y<m*step-1;y++)for(let x=0;x<n*step-1;x++){
      const i=Math.floor(x/step)+n*Math.floor(y/step);
      const occupant=sites?.[i]??0;
      rows[1+y][w*j+1+x]=x%step===step-1?1:y%step===step-1?2:
        occupant===1?hue:occupant===-1?other:ground;
    }
    if(!sites)for(let i=0;i<3;i++){
      const x=j?0:2,y=m-1-i;
      for(let a=0;a<step-1;a++)for(let b=0;b<step-1;b++)
        rows[y*step+1+a][j*w+x*step+1+b]=hue;
    }
  }
  return scan(axis?rows:rows[0].map((_,i)=>rows.map(r=>r[i])));
}
test('A surviving pattern requires a longer one, including after transposition',()=>{
  for(const values of [{},{axis:0,hue:5,ground:12,n:8,m:6,step:5}]){
    const s=draw(values),g=trellises(s),receiver=new Occupation();
    assert.equal(g.length,2);
    assert.equal(receiver.offer(s,[6]),undefined);
    const p=receiver.offer(s,[6],law);
    assert.equal(p.proof.stretch,1);
    assert.equal(p.proof.ready,true);
    assert.deepEqual(p.proof.gravity,values.axis===0?[1,0]:[0,1]);
    assert.equal(p.terminal,false);
    assert.equal(receiver.observe(p,s,false).ok,false);
    assert.equal(receiver.offer(s,[6],law),undefined);
  }
});
test('On one ambiguous field the receiver waits for a public response',()=>{
  const options={copies:1,n:5,m:4},before=draw({...options,sites:[]});
  const after=draw({...options,sites:{15:1,16:-1}});
  const a=new Attendance(),g=trellises(before)[0],receiver=new Occupation({depth:3});
  assert.equal(receiver.offer(after,[6],law),undefined);
  a.see(before,g.items[15].p,after,false,1);
  const p=receiver.offer(after,[6],law,a.pending);
  assert(p);
  assert.equal(p.proposal.self,'9');
  assert.equal(receiver.offer(after,[1],law,a.pending),undefined);
});
test('The same search can complete a non-linear template or block a counterexample',()=>{
  const g=trellises(draw({copies:1,n:4,m:4,sites:[]}))[0];
  const paths=ground(g,[[[0,0],[0,1],[1,0],[1,1]]]);
  assert.equal(paths.length,9);
  const access=opportunities(g);
  for(let side of [-1,1]){
    const board=Array(16).fill(0);
    board[0]=board[1]=board[4]=side;
    const p=contest(board,paths,access,1,{depth:2});
    assert.equal(p.site,5);
    assert.equal(p.ready,side===1);
    assert.equal(p.prevents,side===-1);
  }
  assert.deepEqual(ground(g,[[[0,0],[0,1],[1,0],[1,1]]],1),[]);
});
