// One irreversible choice of responsibility on the public opening.
// No native jury, cross-party experience or alternate return available.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './admissions.mjs';
import {exercise,parameters,screenedSeals,audit} from './relay.mjs';
import {rooms} from './initiative-room.mjs';
import {screen,retain,willing} from './opening-duty.mjs';
const {runAdmissions}=await import('../open-batches.mjs');

export const rules=Object.freeze(['motor','mixed','proof','prudent','paid']);
export const settings={...parameters,arms:rules,version:2,screenedSeals};

export function account(rule,row){
  const {initiative:e,receipts,hand,K}=row;
  assert(rules.includes(rule)&&rule===e.rule);
  assert.deepEqual(e.facts,screen(rule,e.menu));
  if(e.facts.skip){
    assert(!K&&!e.admission&&!e.entry&&hand.at===1&&hand.reason==='initial');
    return audit('meter',row);
  }
  assert(K);
  if(['proof','prudent','paid'].includes(rule)){
    const key=rule==='paid'?'paid':'proof';
    assert.equal(e.entry,screenedSeals[key]);
    if(e.admission){
      const a=e.admission,t=receipts[0];
      assert.equal(a.reason,retain(key,a.evidence,a.branches));
      assert.match(a.preview,/^[a-f0-9]{64}$/);
      assert.equal(t.who,'K');
      if(willing(a.reason))assert(t.committed&&t.branches>=a.branches);
      else{
        assert.equal(t.lack,'policy-refusal');
        assert.equal(t.fingerprint,a.preview);
        assert.equal(t.branches,a.branches);
        assert(!t.committed&&hand.at===1&&hand.reason==='abstain');
        assert.deepEqual(hand.balance,t.left);
        assert.equal(hand.branches,a.branches);
        assert.equal(hand.received,row.opening);
        assert.equal(hand.remaining,t.remaining);
        assert.equal(hand.won,0);assert.equal(hand.used,0);
        assert.equal(row.stop==='branch-limit',a.branches===32);
        const c=K.state.counts;
        assert.deepEqual([c.offered,c.silent,c.stopped,c.committed],[1,0,1,0]);
      }
    }else assert(receipts[0].lack&&receipts[0].lack!=='policy-refusal');
  }else assert(!e.entry&&!e.admission);
  return audit('decline',row);
}
export async function experiment(rule,code,variants){
  assert(rules.includes(rule));
  return account(rule,await exercise('decline',code,variants.main,false,{rule,variants}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root='../u-lab/U929-initiation';
  assert.equal(process.argv[2],root);
  assert.equal(process.argv[3],rules.join(','));
  const variants=await rooms();
  await runAdmissions(import.meta.url,rules,(rule,code)=>experiment(rule,code,variants),settings);
  if(process.argv.length===5)save(root+'/room.json.gz',{
    manifest:variants.main.manifest,parameters:settings,
    variants:{proof:variants.proof.manifest,paid:variants.paid.manifest}});
}
