// Freeze what was readable before each demonstrated command. The replay
// supplies action labels only to this examiner. Never load a cache in GSA.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {CreditedRelations,representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {criterionLimits} from '../../src/gsa/factors/effect-criteria.mjs';
import {EvolvingMeasures,populations} from '../../src/gsa/factors/evolving-measures.mjs';

export function observations(examples){
  const m=new CreditedRelations(),values=new EvolvingMeasures({pairWidths:8}),episodes=[];
  const scene=i=>examples[i]&&scan(examples[i].view);
  let s=scene(0),row=[];
  for(const [i,t] of examples.entries()){
    if(!Number.isInteger(t.action)){
      m.restart();values.restart();s=scene(i+1);continue;
    }
    const reader=m.read(s),{facts}=values.observe(populations(s));
    const measured={};
    for(const [k,v] of Object.entries(facts))measured[k]=[...v];
    const offered=representatives(s,t.menu);
    const choices=new Map();
    if(offered.length<=criterionLimits.representatives){
      for(const c of offered)if(!choices.has(opKey(c)))choices.set(opKey(c),reader(c));
    }
    const c={d:t.action,...t.point&&{p:[t.point.x,t.point.y]}};
    const actual=opKey(c);
    const desc=reader(c);
    row.push({measured,desc,choices:[...choices.values()],index:[...choices.keys()].indexOf(actual),at:i});
    const next=scene(i+1);
    if(t.credit){episodes.push(row);row=[];values.restart()}
    m.advance(s,c,next,t.credit);
    s=next;
  }
  assert.equal(row.length,0);
  return episodes;
}
export function cache(input,output){
  const data=read('docs/unified/evidence/U573f-coverage.json.gz');
  const allowed=read('docs/unified/distillation/active-hid.json').rows.filter(r=>r.cohort==='initial').map(t=>t.code);
  assert.equal(allowed.length,60);
  assert.deepEqual(data.members.map(t=>t.code).sort(),allowed.sort());
  let total=0;
  for(const {code,hash,won} of data.members){
    const v=read(join(input,code+'.json.gz'));
    assert.equal(v.hash,hash);assert.equal(digest(v.examples),v.digest);
    const episodes=observations(v.examples);
    assert.equal(episodes.length,won);
    total+=episodes.length;
    save(join(output,code+'.json.gz'),{hash,source:v.digest,signature:digest(episodes),episodes});
    console.log('recorded',total);
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url))cache(...process.argv.slice(2));
