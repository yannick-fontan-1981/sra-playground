import {test} from 'node:test';
import assert from 'node:assert/strict';
import {accessAfter,accessWitness,materialize,validPath} from '../../src/gsa/knowledge/common/paths.mjs';
import {bind,families,reviewShift,install} from '../../src/gsa/knowledge/common/availability.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {summary,baseline} from '../../scripts/unified/route-gap.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const base={bans:[],closed:[3],opened:[2],controls:[1],observed:[[0,3]],confirmations:0,status:'supposed'};
function subject(access=base){
  return {relation:'contact',at:0,places:Array.from({length:5},(_,i)=>[i,0]),
    links:[[1,2,3],[0,2,3],[0,1],[0,4],[3]],open:[1,2],outlets:[4],visited:[0],residue:'restored',
    association:null,effects:1,accepted:2,access};
}
const law={missing:[4]},meter=()=>measure(initialEffort(),{direct:true});
test('a projection cannot reinstate the same missing edge without a state change',()=>{
  const local=subject({...base,bans:[[0,3]],closed:[],opened:[],controls:[]});
  assert(!validPath(local,[1,0,3,4],law,8));
  assert(validPath(local,[1,3,4],law,8));
  assert(!validPath(subject(),[2,0,3,4],law,8));
  assert(validPath(subject(),[1,0,3,4],law,8));
  assert(!validPath(subject(),[1,2,0,3,4],law,8));
  assert.equal(accessAfter(base,1,2,1),-1);
});
test('joint planning distinguishes a changed resource at identical places',()=>{
  const x=subject();x.links[1]=[0];
  const v=materialize([{id:'a',relation:x,law}],6,meter(),{});
  assert(v.paths.some(p=>p.join()===String([1,0,3,4])));
  assert(v.paths.every(p=>validPath(x,p,law,6)));
  const w=accessWitness(x,[1,0,3,4]);
  assert.deepEqual(w.uses,[{in:3,site:3,requires:1,after:1}]);
  assert.equal(w.changes[0].cause,1);
  const blocked=subject({...base,controls:[]});
  const r=materialize([{id:'a',relation:blocked,law}],8,meter(),{});
  assert.equal(r.paths.length,0);
  assert(r.attempts[0].refusals.unavailable>0);
});
test('accept only current, disjoint roles and do not allow stale bans on offered successors',()=>{
  const f=subject();
  assert.deepEqual(packet([f,f]),packet([f]));
  assert.throws(()=>packet([subject({...base,closed:[1]})]));
  assert.throws(()=>packet([subject({...base,bans:[[0,4]]})]));
  assert.throws(()=>packet([subject({...base,control:2})]));
});
test('the compound sign predicts competing effects without palette or site identity',()=>{
  for(const n of [1,7]){
    const colors=[[1],[2,3],[3,2],[5,2,1],[2,1,5],[1,3,5],[1],[1,2]];
    const field={base:n,start:0,condition:{tone:8*n},goals:[6],
      points:colors.map(t=>({tones:t.map(v=>v*n)}))};
    const g=families(field,meter());
    assert.deepEqual(bind(g,meter()),[{closed:[1,2],opened:[3,4],controls:[5]}]);
    assert.deepEqual(bind(g.filter(v=>!v.sites.includes(5)),meter()),[]);
  }
  assert.equal(reviewShift([true,false],[true,false]),'confirmed');
  assert.equal(reviewShift([true,false],[true,null]),'unmeasured');
  assert.equal(reviewShift([true,false],[false,null]),'contradicted');
});
test('lack of a visible cue cannot invent obligations or an action',()=>{
  const x={field:{condition:{}}};install(x,{},meter(),{});
  assert(!x.access);
  assert.equal(bind([],meter()).length,0);
});
test('the model graph is isolated, strict rights are enforced',async()=>{
  const {createCommon,receipt}=await detached('conditioned');
  assert(!Object.keys(receipt).some(path=>/learner|supplied|address-recovery|legacy-schedules/.test(path)));
  assert.throws(()=>createCommon({access:{goal:4}}));
  assert.throws(()=>createCommon({resources:{}}));
  assert.throws(()=>createCommon({access:{infer:1}}));
});
test('measurement of interrupted historical suffixes counts recurrences separately',()=>{
  const r=read(baseline);
  assert.deepEqual(summary(r.paths),r.stats);
  assert.equal(r.stats.unchangedContext,6);
  assert.equal(r.stats.admissions.length,1);
});
