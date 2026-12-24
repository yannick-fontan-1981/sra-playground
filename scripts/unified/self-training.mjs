// Only the successful *effects* of the pilot's own public commands can
// supply an action preference. Failed games still contribute measurements.
// Historical sources and teacher documents never enter this projection.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { observedProfile } from '../hid/distill.mjs';
import { flatten } from '../../src/gsa/interaction-evidence.mjs';
import { digest,evidence,game,read,save,sum } from './harness.mjs';
import { replay } from './replay.mjs';

export const sourceFile=evidence+'U59e-public.json.gz';
const typed=(claim,ref)=>claim+'@'+ref;

export function indicators(receipt) {
  const {knowledge,decisions}=receipt.unified;
  const meanings=new Map(),proofs=new Map(),paths=new Map();
  for(const j of knowledge.journal){
    if(j.kind==='define'&&j.body.relation==='predicts-indicator')meanings.set(j.id,j.body);
    if(j.kind==='justify'&&j.source.kind==='tested-indicator'){
      const claim=j.claim.replace(/^against\//,'');
      const key=typed(claim,j.source.ref);
      assert(!proofs.has(key));
      proofs.set(key,{...j.source,matched:claim===j.claim});
    }
  }
  let tested=0;
  for(const d of decisions){
    const proposed=d.exchange.expectations.world?.investigation;
    const results=d.receipt.subscribers.world?.investigation;
    if(!proposed){assert(!results);continue;}
    assert.equal(d.exchange.seq,d.receipt.seq);
    assert.deepEqual(proposed.programs.map(x=>x[1]).sort(),Object.keys(results).sort());
    for(const [claim,name,probe]of proposed.programs){
      const concept=meanings.get(claim);
      assert(concept);
      const path=concept.subject;
      assert(Array.isArray(path)&&path.length===5);
      assert.equal(path[1],name);
      assert.equal(concept.when.probe,probe[0]);
      assert.equal(path[3],d.exchange.command.startsWith('ACTION6:')?'point':'key');
      const v=results[name];
      const proof=proofs.get(typed(claim,d.receipt.after));
      if(v===null)assert(!proof);
      else{
        assert(proof);
        assert.equal(proof.matched,v);
        assert.equal(proof.before,d.exchange.source);
        assert.equal(proof.action,d.exchange.command);
        assert.equal(proof.coherence,name);
        tested++;
      }
      const label=path.join('/');
      if(!paths.has(label))paths.set(label,[0,0,0]);
      paths.get(label)[v===null?2:v?0:1]++;
    }
  }
  assert.equal(tested,proofs.size);
  return [...paths].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([p,t])=>[p,...t]);
}

// The consumer gets only the sufficient statistics. An unfinished last
// level is never converted to a success, even if the final screen changed.
export async function derive(row){
  const levels=[];
  const proof=await replay(row,(before,after,i,s)=>{
    if(levels.length<s.level)levels.push({steps:[],won:false});
    const level=levels.at(-1);
    assert.equal(levels.length,s.level);
    assert(!level.won);
    const grid=flatten(before.frame);
    assert(!level.end||level.end===grid);
    level.steps.push({grid,allowed:before.availableActionIds,id:s.action,...(s.point?{data:s.point}:{})});
    level.end=flatten(after.frame);
    level.won=after.levelsCompleted>before.levelsCompleted;
  });
  assert.equal(levels.filter(t=>t.won).length,row.won);
  assert.equal(sum(levels,t=>t.steps.length),row.steps.length);
  assert.equal(proof.physical,row.physical);
  return {profile:observedProfile(levels),prefixes:digest(levels),replayed:proof.count};
}

export async function refit(){
  // campaign → metrics → panel. Import only on the capture side, since
  // the panel worker also loads this module to consume the frozen table.
  const {checked,armSummary}=await import('./campaign.mjs');
  const arm=checked('U59a-native');
  assert.equal(arm.policy,'counted-nobanks-recording');
  const packets=read(evidence+'U59a-learning-receipts.json.gz');
  const rows=[];
  for(const [i,r]of arm.rows.entries()){
    const {receipt}=packets[i];
    assert.equal(digest(receipt),r.receipt);
    const relations=indicators(receipt);
    const {profile,replayed,prefixes}=await derive(r);
    rows.push({code:r.code,fold:game.get(r.code).fold,receipt:r.receipt,physical:r.physical,
      won:r.won,prefixes,replayed,profile,relations});
    if(i%10===9)console.log('Replayed',i+1,r.code);
  }
  const jobs=rows.flatMap(r=>r.relations);
  const totals={gestures:sum(rows,x=>x.replayed),paths:jobs.length,yes:sum(jobs,x=>x[1]),
    no:sum(jobs,x=>x[2]),inconclusive:sum(jobs,x=>x[3])};
  assert.equal(totals.gestures,arm.totals.gestures);
  return {source:armSummary(arm),totals,rows};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=await refit();
  if(process.argv.includes('--write'))save(sourceFile,result);
  assert.deepEqual(read(sourceFile),result);
  console.log(result.totals);
}
