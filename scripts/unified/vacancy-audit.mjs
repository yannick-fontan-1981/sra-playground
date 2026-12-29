// Evaluate an assignment independently of subsequent navigation.
// Use the observed pitch only for the diagnostic with a supplied actor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes,witness} from './site-hypotheses-audit.mjs';
import {successes} from './success-contrasts.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {vacantFamilies,vacantArgument,siteCounts} from '../../src/gsa/factors/vacant-sites.mjs';
import {support} from '../../src/gsa/factors/grounds.mjs';
import {interpret} from '../../src/gsa/factors/relational-motion.mjs';

const prior=read(evidence+'U141-inferences.json.gz');
function rolesFor(code){
  const source=prior;
  const [f]=source.folds.filter(f=>f.test.includes(code));
  assert(!f.donors.includes(code));assert.equal(digest(f.models),f.hash);
  return f.models.inferences.find(t=>t.op==='relative').roles;
}
function recovered(z,p){
  if(!z||!p)return false;
  return z.m.stride===p.m.stride&&z.m.phase.join()===p.m.phase.join()&&
    z.sites.slice().sort().join()===p.sites.slice().sort().join()&&
    z.tones.join()===p.tones.join()&&z.base.agents.join()===p.base.agents.join();
}
export function audit(inputs){
  matchSet(inputs.map(t=>t.source),successes);
  const tally={openings:0,directions:0,full:0,masked:0,reconstructed:0,identical:0,newRole:0,
    witness:0,offered:0,decided:0,hit:0,single:0,correctSingle:0};
  const diagnostics=[],counts=siteCounts();
  const withoutHint=Object.fromEntries(['usual','inferred','extended'].map(k=>[k,
    {eligible:0,proposed:0,actor:0,hit:0,single:0,correctSingle:0}]));
  function check(t,g,w){
    if(!w?.finish)return;
    t.eligible++;
    if(!g)return;
    t.proposed++;
    const holder=g.m.hit(w.actor.source),target=g.m.hit(w.finish.source);
    if(!holder||holder!==g.m.cells[g.base.agents[g.base.turn]])return;
    t.actor++;
    const found=target&&g.sites.some(i=>g.m.cells[i]===target);
    if(found)t.hit++;
    if(g.sites.length===1){t.single++;if(found)t.correctSingle++}
  }
  for(const {source,trace}of inputs){
    const roles=rolesFor(source.code);
    let full=0,novel=0,recoveredCount=0,other=0;
    for(const seq of episodes(source,trace)){
      tally.openings++;
      const w=witness(seq);
      if(w?.finish){
        const floor=support(w.m,w.actor);
        tally.witness++;
        const contains=c=>c?.sites.includes(w.finish);
        const offers=vacantFamilies(w.m.cells,w.actor,floor,Infinity);
        const choice=vacantArgument(w.m.cells,w.actor,floor,Infinity);
        tally.offered+=+offers.some(contains);
        tally.decided+=+!!choice;
        tally.hit+=+!!contains(choice);
        if(choice?.sites.length===1){tally.single++;tally.correctSingle+=+contains(choice)}
      }
      const t=seq[0],menu=t.menu;
      if(![1,2,3,4].every(d=>menu.includes(d)))continue;
      tally.directions++;
      const frame=scan(decode(t.frame,t.w));
      const base=interpret(frame,menu,roles);
      const mask=interpret(frame,menu,roles,{},{maskDestination:true});
      const restored=interpret(frame,menu,roles,{},{maskDestination:true,inferVacancy:true,vacancyCounts:counts});
      check(withoutHint.usual,base,w);check(withoutHint.inferred,restored,w);
      check(withoutHint.extended,base??restored,w);
      tally.full+=+!!base;tally.masked+=+!!mask;tally.reconstructed+=+!!restored;
      tally.identical+=+recovered(base,restored);tally.newRole+=+(!base&&!!restored);
      if(base)full++;
      if(!base&&restored)novel++;
      if(recovered(base,restored))recoveredCount++;
      if(base&&!recovered(base,restored))other++;
    }
    diagnostics.push({code:source.code,proof:trace.proof,full,novel,recovered:recoveredCount,other});
  }
  const n=k=>diagnostics.filter(t=>t[k]).length;
  const result={scope:'Admitted development. Fresh opening without memory. Only the separate arrival witness diagnostic supplies a pitch and actor. No claim about credit or navigation.',
    inputs:digest(diagnostics),tally,counts,withoutHint,games:{full:n('full'),novel:n('novel'),recovered:n('recovered'),other:n('other')}};
  return {diagnostics,result};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {diagnostics,result}=audit(approved());
  const path=evidence+'U386d-arguments.json';
  if(process.argv.includes('--save'))save(path,result);else assert.deepEqual(read(path),result);
  const i=process.argv.indexOf('--local');
  if(i>0)save(process.argv[i+1],diagnostics);
  console.log(JSON.stringify(result));
}
