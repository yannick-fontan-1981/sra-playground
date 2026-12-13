import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptMeasurement, compareExpectations, missingSources, separationOutcome,
  type Fact, type Scene } from '../src/sic/expected-coherence.ts';

const measured=(source:string,value:string):Fact=>({source,value,prior:'before-'+source,returned:'after-'+source});
const high=measured('north','high'), low=measured('south','low');
const same=measured('west','high');
const reading:Scene={
  sources:['north','south','west'], requests:[],choices:[],
  links:[{control:'scan',source:'south'},{control:'open',source:'north'},{control:'consult',source:'west'}]
};
const request:Scene={...reading,links:[],requests:['north'],
  choices:['high','medium','low'].map((value,index)=>({control:String(index),value}))};
const none=new Set<string>();

test('the two readers can separate without a value, only on the same interface', () => {
  const split: Scene = {...reading, sources: ['north', 'south'], links: reading.links.slice(0, 2)};
  const tied: Scene = {...split, links: split.links.map(link => ({...link, source: 'north'}))};
  assert.equal(separationOutcome(tied, split), 'confirmed');
  assert.equal(separationOutcome(tied, tied), 'contradicted');
  assert.equal(separationOutcome(split, split), 'untested');
  assert.equal(separationOutcome(tied, {...split, requests: ['north']}), null);
  assert.equal(separationOutcome(tied, {...split, links: [split.links[0]!, {...split.links[1]!, control: 'new'}]}), null);
});

test('three sensors, identical values, one source still missing',()=>{
  assert.deepEqual(missingSources(reading,[high,same]),['south']);
  assert.equal(compareExpectations(reading,[high,low],none)?.control,'consult');
  assert.equal(compareExpectations(reading,[high,low],none,'without-gain')?.kind,'reconfigure');
  assert.equal(compareExpectations(reading,[high,low,same],none),null);
});

test('same visible request, changing only previous measurements reverses the response',()=>{
  const a=compareExpectations(request,[high,low,same],none);
  const b=compareExpectations(request,[{...high,value:'low'},{...low,value:'high'},same],none);
  assert.equal(a?.control,'0');
  assert.equal(b?.control,'2');
  assert.equal(compareExpectations(request,[high,low,same],none,'without-value'),null);
  assert.equal(compareExpectations(request,[high,low],none),null);
});

test('renaming the sources and permuting the controls preserves an unequal comparison',()=>{
  for (const order of [reading.links,[...reading.links].reverse()]) {
    const relabel=(x:string)=>'device-'+x;
    const changed={...reading,sources:reading.sources.map(relabel),
      links:order.map(l=>({source:relabel(l.source),control:relabel(l.control)}))};
    const result=compareExpectations(changed,[high,low].map(f=>({...f,source:relabel(f.source)})),none);
    assert.equal(result?.control,'device-consult');
    assert.equal(result?.source,'device-west');
  }
});

test('ambiguous links, requests and answers cannot be promoted by excluding a rival',()=>{
  const duplicate={...request,choices:[...request.choices,{control:'other',value:'high'}]};
  assert.equal(compareExpectations(duplicate,[high,low,same],new Set(['other'])),null);
  assert.equal(compareExpectations({...request,requests:['north','west']},[high,low,same],none),null);
  assert.equal(compareExpectations(request,[high,low,same,high],none),null);
  assert.equal(compareExpectations({...reading,links:reading.links.map(l=>({...l,control:'scan'}))},[],none),null);
});

test('a visible value alone is insufficient and a contradiction removes only the affected binding',()=>{
  const facts=[high,low,same];
  const assess=(touched:string[],value:string|null)=>acceptMeasurement(facts,'south',touched,value,'s','t');
  assert.deepEqual(assess([], 'low'),{status:'contradicted',facts});
  assert.deepEqual(assess(['north'], 'low'),{status:'contradicted',facts});
  assert.deepEqual(assess(['north','south'], 'low'),{status:'unreadable',facts});
  assert.deepEqual(assess(['south'],null),{status:'unreadable',facts});
  assert.deepEqual(assess(['south'],'high'),{status:'conflict',facts:[high,same]});
  assert.equal(assess(['south'],'low').status,'confirmed');
});
