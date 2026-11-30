/** Read existing receipts only. Co-occurrence within a level carries no causal or temporal claim. */
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2];
assert.ok(path);
const inventory=new URL('../docs/diagnostics/sic-plan-arbitration/ss10-ss25-inventaire-128.csv',import.meta.url);
const lines=(await readFile(inventory,'utf8')).trim().split(/\r?\n/).slice(1);
const matches={
  movingRay:({e})=>e.has('move_mirror')&&(e.has('phase:reflect')||e.has('phase:swap')),
  functionalOverlay:({e,f})=>e.has('created_support')||f.has('initial_control_body_overlay'),
  actorHandoff:({e,space})=>space&&e.has('passive_hero')&&e.has('select'),
  resourceRelease:({e})=>e.has('holder_changes_continuously')||e.has('holder_changes_after_release'),
  temporaryDestination:({e})=>e.has('leave_goal_temporarily'),
  automaticCascade:({e})=>e.has('phase:piston')||e.has('phase:combat'),
  competingDevices:({f})=>f.has('both_gate_polarities')||f.has('independent_circuits'),
  multiPhaseReturn:({phases})=>phases>=3,
};
const counts=Object.fromEntries(Object.keys(matches).map(name=>[name,0]));
const groups=new Map(), rows=[];
for(const line of lines){
  const [game,level,,,shared,maxPhases,,terrain,events]=line.split(';');
  const f=new Set(terrain.split(' ')),e=new Set(events.split(' ').map(item=>item.split('=')[0]));
  const tags=Object.entries(matches).filter(([,test])=>test({f,e,space:Number(shared)>0,phases:Number(maxPhases)})).map(([name])=>name);
  for(const tag of tags)counts[tag]++;
  const signature=tags.join('+');
  groups.set(signature,(groups.get(signature)??0)+1);
  rows.push({game,level:Number(level),tags});
}
assert.equal(rows.length,128);
assert.equal(new Set(rows.map(row=>row.game+'/'+row.level)).size,128);
const summary={levels:rows.length,counts,cooccurrenceSignatures:groups.size,
  atLeastThree:rows.filter(row=>row.tags.length>=3).length,
  rayResourceCascade:rows.filter(row=>['movingRay','resourceRelease','automaticCascade'].every(tag=>row.tags.includes(tag))).length};
await writeFile(path,JSON.stringify({summary,rows},null,2)+'\n');
console.log(JSON.stringify(summary));
