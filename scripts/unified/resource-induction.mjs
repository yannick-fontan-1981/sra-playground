// Development examiner. Source selection belongs here, never in the
// exchange learner. Only stable public observations of the frozen run.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,game,read,save} from './harness.mjs';
import {replay} from './replay.mjs';
import {commonPlaces} from './access-baseline.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {inferSurface,raster} from '../../src/gsa/knowledge/atlas/surfaces.mjs';
import {accessible} from '../../src/gsa/knowledge/atlas/effect-access.mjs';
import {induceExchange} from '../../src/gsa/knowledge/atlas/resource-relation.mjs';

const source='SS07';
const catalogue=compileAtlas();
const makeQuery=()=>account(catalogue,{limit:32});

// Instrument a possible addition at *each* contact site in the public
// representation. No trajectory or next position is used for this list.
export function readSupply(g,s,enumerate=true){
  const {home,regions}=accessible(g,s);
  const free=s.crates.filter(t=>home[t]),latent=s.crates.filter(t=>!home[t]);
  const vector=[free.length,latent.length,s.bridges.length];
  const alternatives=[];
  if(enumerate&&free.length){
    for(let i=0;i<g.count;i++){
      if(!g.water[i]||s.bridges.includes(i))continue;
      // All incidences from the same public connected components.
      // No search per candidate and no look-ahead through a second site.
      const adjacent=[1,2,3,4].map(d=>g.step[d][i]).filter(p=>p>=0);
      if(!adjacent.some(p=>home[p]))continue;
      const touched=new Set(adjacent.map(p=>regions[p]).filter(t=>t>0));
      alternatives.push({site:i,connects:latent.filter(p=>touched.has(regions[p]))});
    }
  }
  return {vector,free,latent,committed:s.bridges.slice(),alternatives};
}

export async function derive(){
  assert(commonPlaces.includes(source));
  const history=read(evidence+'U686b-projects.json.gz');
  const r=history.arms.relayStores.records.find(t=>t.code===source&&t.view==='native');
  const steps=history.sequences[r.hash];
  const row={...r,steps,levels:game.get(source).levels,state:'NOT_FINISHED',policy:'factoredcontinuous'};
  // An exposed source, selected by a known development observation.
  // Exclude the trajectory, resource projections and labels from learning.
  const start=r.projections.find(t=>t.resources)?.at;
  assert(start>1&&steps[start-2].level<steps[start-1].level);
  let m,prior,done=false;
  const records=[],docket=[];
  function anticipateInput(b,at){
    if(!m){
      const q=account(catalogue,{limit:32},id=>catalogue.parents.assess(id,raster,[]));
      m=inferSurface(scan(b.frame),b.availableActionIds,q,fn=>fn());
      assert(m);
    }
    const reading=m.read(scan(b.frame));
    assert(reading?.state,'unreadable stock at '+at);
    const entry={at,frame:digest(b.frame),menu:b.availableActionIds.slice(),...readSupply(m.g,reading.state)};
    return {entry,seal:digest(entry)};
  }
  const verification=await replay(row,(before,after,i,step)=>{
    const at=i+1;
    if(at===start-1)prior=anticipateInput(after,start);
    if(at<start||done)return;
    const {entry,seal}=prior;
    assert.equal(entry.at,at);
    assert.equal(entry.frame,digest(before.frame));
    assert.equal(digest(entry),seal);
    const answer={at,prior,command:{d:step.action,...step.point&&{p:[step.point.x,step.point.y]}},after:step.after};
    docket.push(answer);
    if(after.levelsCompleted>before.levelsCompleted){done=true;answer.credit=true;return}
    prior=anticipateInput(after,at+1);
    const next=prior.entry;
    const added=next.committed.filter(i=>!entry.committed.includes(i));
    if(!added.length){
      assert.deepEqual(entry.vector,next.vector);
      return;
    }
    assert.equal(added.length,1);
    const witness=entry.alternatives.find(w=>w.site===added[0]);
    assert(witness,'unpriced contact');
    answer.witness=witness;
    answer.record={before:entry.vector,exposed:[0,witness.connects.length,0],after:next.vector};
    records.push(answer.record);
  });
  assert(done);
  const learned=induceExchange(records,makeQuery);
  assert.deepEqual(learned,induceExchange(records));
  const prefix=induceExchange(records.slice(0,-1),makeQuery);
  return {source:{code:source,release:'U686b',opening:r.opening,verification},start,docket,
    records,learned,prefix,signature:digest(learned.memory)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=await derive();
  const target=evidence+'U690a-induction.json.gz';
  if(process.argv.includes('--write'))save(target,result);
  assert.deepEqual(read(target),JSON.parse(JSON.stringify(result)));
  console.log(result.source.verification.count,result.docket.length,result.records,
    result.learned.journal.map(t=>t.after),result.learned.memory,result.signature);
}
