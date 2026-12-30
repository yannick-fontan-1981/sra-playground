// Replay *public pictures*, including the effect of undo, against the
// online observer. It sees the action only after its own prediction.
// Compare to the prior chronological experiment, never to hidden games.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {OccasionStudy} from '../../src/gsa/factors/occasion-study.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
export function compareOnline(root,reference){
  const source=read('docs/unified/evidence/U573f-coverage.json.gz');
  const registry=read('docs/unified/distillation/active-hid.json').rows;
  const admitted=registry.filter(t=>t.cohort==='initial').map(t=>t.code);
  assert.equal(admitted.length,60);
  assert.deepEqual(source.members.map(t=>t.code).sort(),admitted.sort());
  const expected=read(reference).log.filter(t=>t.name==='positiveTime'&&t.first.certain);
  const samples=[],totals={},hits=[];
  for(const {code,hash,won} of source.members){
    const data=read(join(root,code+'.json.gz'));
    assert.equal(hash,data.hash);assert.equal(digest(data.examples),data.digest);
    const memory=new CreditedRelations(),agent=new OccasionStudy(memory);
    const scene=i=>data.examples[i]&&scan(data.examples[i].view);
    let s=scene(0),previous=0,offset=0,proposed=false;
    for(const [i,t] of data.examples.entries()){
      if(!Number.isInteger(t.action)){
        memory.restart();agent.interrupt(true);s=scene(i+1);continue;
      }
      const proposal=agent.propose(s,t.menu);
      const c={d:t.action,...t.point&&{p:[t.point.x,t.point.y]}};
      if(proposal&&!proposed){
        const issued=opKey(proposal.command),same=issued===opKey(c);
        hits.push({code,level:previous+1,offset,issued,same,success:same?t.credit:null});
        proposed=true;
      }
      const next=scene(i+1);
      agent.observe(s,c,t.credit,t.menu);memory.advance(s,c,next,t.credit);
      s=next;offset++;
      if(t.credit){previous++;offset=0;proposed=false}
    }
    assert.equal(previous,won);
    samples.push({code,hash,digest:data.digest,counts:agent.stats});
    for(const [k,v] of Object.entries(agent.stats))totals[k]=(totals[k]??0)+v;
  }
  assert.deepEqual(hits,expected.map(t=>({code:t.code,level:t.level,...t.first.certain})));
  return {source:source.trajectory,scope:'online from the 60 recorded public prefixes, no control of the game',samples,totals,hits};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,ref,path]=process.argv.slice(2);
  const result=compareOnline(root,ref);
  save(path,result);
  console.log(result.hits.length,result.totals);
}
