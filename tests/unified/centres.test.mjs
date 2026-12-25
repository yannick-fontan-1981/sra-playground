import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {assemblies,enclosures,implied} from '../../src/gsa/factors/alignment.mjs';
import {Permutations,distributionProof} from '../../src/gsa/factors/allocation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {design,world} from '../../scripts/unified/novel-scenes.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const settings=configuration('factoredcentres');
const opening=(t,d)=>scan(world(t,'ordered',d,'keys').observe().rows);
function probes(){return [1,2,3,4].map(d=>({command:{d},relation:'response',utility:0}))}
function offer(session,s){
  const p=probes();
  session.offer({tried:new Set()},s,[1,2,3,4],11,p);
  return p.filter(t=>t.movement);
}

test('distinct connected and disconnected marks imply the same occupied places',()=>{
  for(const i of [0,1,2,3]){
    const trial=design(i);
    for(const display of ['corners','outline']){
      const s=opening(trial,display);
      const before=implied(s);
      const groups=assemblies(s,settings);
      for(const value of [1,2]){
        const targets=groups.find(t=>t.color===trial.colors[value+1]&&t.measured);
        assert(targets);
        const sites=trial.points.filter((_,k)=>trial.target[k]===value);
        assert.deepEqual(new Set(targets.marks.map(m=>m.p.join())),new Set(sites.map(p=>p.join())));
        assert(targets.marks.every(m=>m.reflection&&m.parts.length===(display==='corners'?4:1)));
      }
      assert.deepEqual(implied(s),before);
    }
  }
});
test('a bounding box and a half-turn of bounding boxes do not prove pixel symmetry',()=>{
  const trial=design(0),s=opening(trial,'corners');
  const index=trial.target.findIndex(v=>v>0);
  const [x,y]=trial.points[index];
  const candidate=t=>t.p[0]===x&&t.p[1]===y&&t.material===trial.colors[1+trial.target[index]];
  assert(enclosures(s).some(candidate));
  const pixels=structuredClone(s.rows);
  pixels[y-3][x-3]=pixels[y-4][x-4];
  assert(!enclosures(scan(pixels)).some(candidate));
});
test('a hypothesis can learn from another channel before soliciting experiments',()=>{
  const trial=design(2),sim=world(trial,'ordered','outline','keys'),s=scan(sim.observe().rows);
  const session=new Permutations(s,undefined,settings);
  assert.deepEqual(offer(session,s),[]);
  let state=s;
  for(let d=1;d<=4;d++){
    const n=scan(sim.send({d}).rows);
    session.observe({d},state,n);
    state=n;
    if(s.rows.toString()!==n.rows.toString())break;
  }
  const requests=offer(session,state);
  assert(requests.length);
  assert(requests.every(t=>!t.command.p));
  assert(requests.every(t=>!t.movement.testing||distributionProof(t.movement).evidence==='local'));
  const clickOnly=new Permutations(s,undefined,configuration('factoredcentreswithoutcommands'));
  assert.deepEqual(offer(clickOnly,s),[]);
});
test('a prior experiment is a reason for testing, never a stored answer',()=>{
  const t=design(3),s=opening(t,'outline'),proof={support:2,against:1};
  const remembered=offer(new Permutations(s,undefined,settings,proof),s);
  assert(remembered.length);
  assert(remembered.every(t=>t.movement.testing&&distributionProof(t.movement).evidence==='prior'));
  for(const [options,archive]of [
    [settings,{support:1,against:1}],
    [settings,{support:1,against:2}],
    [configuration('factoredcentreswithoutfamiliarity'),proof],
    [configuration('factoredcentreswithoutcentred'),proof]
  ])assert.deepEqual(offer(new Permutations(s,undefined,options,archive),s),[]);
});
test('the channel change leaves teacher models identical including the neutral control',async()=>{
  for(const prefix of ['factored','factoredneutralallat']){
    const [left,right]=await Promise.all(['permutation','centres'].map(p=>trainingPacket(prefix+p,'LS20')));
    assert.deepEqual(left,right);
  }
})
