import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {Passage} from '../../src/gsa/factors/passage.mjs';
import {receiverScores} from '../../src/gsa/factors/receiver-map.mjs';
import {attributesOf,receiverPrior} from '../../src/gsa/factors/receiver-attributes.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {induct,abstract} from '../../scripts/unified/teach-receivers.mjs';

function scene(x,d,paints){
  const [space,actor,marked]=paints;
  const s=Array.from({length:7*d},()=>Array(8*d).fill(space));
  for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    if(i===j||i+j===d-1)s[d*2+j][x*d+i]=actor;
    if(!i||!j||i===d-1||j===d-1)s[5*d+j][6*d+i]=marked;
  }
  return scan(s);
}
function bind(d,paints){
  const p=new Passage(),[a,b,c]=[1,2,3].map(x=>scene(x,d,paints));
  p.observe(a,b,4);p.observe(b,c,4);
  const v=p.read(c);assert(v);return {v,p};
}
test('hypothetical encounters need no target label and project only permitted approaches',()=>{
  const {v,p}=bind(5,[0,1,2]);
  const r=receiverScores(v,p,[1,4,6],undefined);
  assert.equal(r.map.size,v.m.cells.length-1);assert(!r.map.has(key(v.actor.p)));
  for(const t of r.map.values())for(const edge of t.incoming){
    assert([1,4].includes(edge.d));assert(r.edges.get(edge.from).includes(edge));
    assert.equal(edge.to,t.name);
  }
  assert.equal(r.map.get('6,5').incoming.length,2);
});
test('an alternative palette preserves the descriptors and the agent cannot read a receiver label',()=>{
  const a=bind(5,[0,1,2]),b=bind(5,[8,4,9]);
  const x=attributesOf(a.v,a.p),y=attributesOf(b.v,b.p);
  assert.deepEqual(x,y);
  for(const t of x.values())assert.deepEqual(Object.keys(t).sort(),['parts','position','site']);
});
test('future credit is only a weak label and early forecasters are blind to other opinion scores',()=>{
  const data=read(evidence+'U397b-classes.json.gz');
  const before=abstract(data.rows);
  for(const r of data.rows)for(const q of r.episodes)for(const t of q.descriptions)t.comparison=undefined;
  assert.deepEqual(abstract(data.rows),before);
  assert.throws(()=>receiverPrior({...before,extra:1}));
});
test('all five held-out receiver models can be regenerated from the approved records',()=>{
  const {lessons,measurement}=induct(read(evidence+'U397b-classes.json.gz'),read(evidence+'U28-bank.json.gz').cohorts);
  assert.deepEqual(lessons,read(evidence+'U397c-rules.json.gz'));
  assert.deepEqual(measurement,read(evidence+'U397c-roles.json'));
  for(const t of lessons.folds)assert(t.donors.every(k=>!t.test.includes(k)));
});
