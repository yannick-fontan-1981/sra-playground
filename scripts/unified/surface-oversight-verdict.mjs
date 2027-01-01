import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './surface-projects-verdict.mjs';
import {names,policies} from './surface-oversight.mjs';

export const source='fda92bfd19eacfad38881b23469376cb95051189';
export const asset='docs/unified/evidence/U779b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['prior','paired','window','model']});
  r.revisions={};
  for(const {arm,result}of batch.items){
    const contests=[],indicators=[],controls=policies[arm].surface??{};
    const prior=new Map();
    for(const [i,e]of result.events.entries()){
      const {proof:p,review:t}=e;
      if(!i||p.scope!==result.events[i-1].proof.scope)prior.clear();
      const a=p.attempts.find(v=>v.competing),c=a?.competing;
      const cue=t?.reads.find(q=>q.overlay)?.overlay;
      if(c){
        assert(controls.parallel);
        assert(c.expanded<=a.expanded&&c.transitions<=a.transitions);
        if(c.cut)assert.equal(c.offered,false);
        contests.push({at:i+1,expanded:c.expanded,edges:c.transitions,
          matched:c.contacts.length,offered:c.offered,cut:c.cut??null,number:p.candidates.length,
          distinct:new Set(p.candidates.map(q=>digest(q.first))).size,
          selected:p.project?.constraint??null});
      }
      if(cue){
        assert(controls.watch);
        for(const item of cue){
          if(item.sense==='occluded'){
            assert(!controls.continuous);
            if(!prior.has(item.i))prior.set(item.i,i);
          }else{
            assert.equal(item.sense,'measured');
            if(!controls.continuous){
              assert(prior.has(item.i)&&prior.get(item.i)<i);
              assert.equal(typeof item.prediction,'boolean');
              assert(item.age>0&&item.age<=i-prior.get(item.i));
              prior.delete(item.i);
            }
          }
          indicators.push({at:i+1,...item});
        }
      }
    }
    if(contests.length||indicators.length)(r.revisions[arm]??={})[result.code]={contests,indicators};
  }
  return r;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
