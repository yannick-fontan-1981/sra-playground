import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,codes,settings,profiles} from './matched-dependencies.mjs';
import {asset as earlier,dissociate} from './matched-placement-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {read,save} from './harness.mjs';

export const source='c0380666fcac045793d8248cef2b565a652046e2';
export const asset='docs/unified/evidence/U789h-links.json.gz';
export const specification={source,codes,settings,arms,profiles};

export function effects(x){
  const witnessed=x.joint-x.closed-x.surface+x.neither;
  const unknown=x.uncovered-x.gatebare-x.floorbare+x.bare;
  return {witnessed,unknown,interactionWithTerrain:witnessed-unknown,
    jointTerrain:x.joint-x.uncovered,gateTerrain:x.closed-x.gatebare,
    conversionTerrain:x.surface-x.floorbare,terrain:x.neither-x.bare};
}
export function verdict(data){
  const r=dissociate(data,specification),prev=read(earlier),[code]=codes;
  const placement=prev.items.find(x=>x.arm==='placement'&&x.origin.code===code).result;
  const {conditions:links,...start}=r.initial;
  assert.deepEqual(start,prev.report.initial);
  const equivalent=new Map(),values={};
  for(const {arm,result:t}of data.items){
    const q=profiles[arm].intervention,c=t.history.examined.after;
    const {conditions:y,...after}=c;
    assert.equal(y.gate,q.gate&&links.gate);
    assert.equal(y.actor,y.gate?links.actor:null);
    assert.equal(y.conversions,q.conversion?links.conversions:0);
    assert.equal(y.observed,q.conversion?links.observed:0);
    assert.equal(y.episode,links.episode&&(y.gate||!!y.conversions));
    assert.equal(after.tiles,q.terrain?start.tiles:0);
    assert(!after.properties.includes('entry'));
    assert.equal(after.entryTiles+after.entry.length+after.evidence+after.credits,0);
    if(arm==='joint'){
      assert.deepEqual(after,placement.history.examined.after);
      assert.equal(t.hash,placement.hash);
      assert.equal(t.history.decisions,placement.history.decisions);
    }
    const v={gestures:t.hash,decisions:t.history.decisions};
    if(equivalent.has(c.continuity))assert.deepEqual(equivalent.get(c.continuity),v);
    equivalent.set(c.continuity,v);
    values[arm]=t.won;
  }
  return {...r,distinct:equivalent.size,interactions:effects(values)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms,codes):read(out);
  const report=verdict(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,t]of Object.entries(report.cases[codes[0]]))
    console.log(arm,t.won,t.steps,t.firstRecord,t.firstQuestion,t.firstGesture,t.equalToKeep,t.equalToErase);
  console.log(report.interactions);
}
