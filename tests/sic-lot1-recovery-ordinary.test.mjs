import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { V6_DEFAULT_ACTIONS_PER_LEVEL } from '../src/runtime/v6-agent-protocol.ts';
import { officialLossRationale, selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { ordinaryPresentation, recoveryBudgetDigest } from '../src/sic/decision-reading.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const v=JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/viewer/ss04.json.gz')));
const level=v.levels.find(x=>x.level===4);
const a=level.timeline.find(x=>x.action===130);
const ev=a.recoveryEvents[0];
const {cause,method,...caps}=ev.choice.facts;
const n=level.timeline.filter(x=>x.action<=a.action).length;
const left=V6_DEFAULT_ACTIONS_PER_LEVEL-n;
function bind(remaining=left,remainingMs=cause.remainingMs) {
  const source=officialLossRationale({...cause,remaining,remainingMs},ev.choice.evidence);
  return selectRecoveryRationale(source,method,caps,ev.choice.capturedAt);
}
const choice=bind();
const args={field:'reason',choice,clause:choice.clause,palette:v.palette,legacy:ev.rationale,gameCode:v.code,
 knownEvidence:new Set(ev.choice.evidence)};
test('Run and reference use their own action counts at the same loss',()=>{
 assert.equal(left,589);
 assert.equal(recoveryBudgetDigest(args),'f18520db3efbcfc15b8fb68ffbaff5da128e20fe0822192329a7c90ac50db7df');
 assert.deepEqual(bind(45),ev.choice);
 const shown=ordinaryPresentation(args);
 assert.equal(shown.status,'composed_qualified');
 assert.equal(shown.text,'The game ended the trial after Right. SIC has 589 remaining actions. SIC resets level 4 to restore the initial arrangement because it cannot undo the last command.');
 assert.equal(ordinaryPresentation({...args,choice:bind(left,25)}).text,shown.text);
 assert.match(ordinaryPresentation({...args,choice:ev.choice,clause:ev.choice.clause}).text,/45 remaining actions/);
 for(const other of [bind(588),bind(590)]) assert.equal(ordinaryPresentation({...args,choice:other,clause:other.clause}).status,'prewritten');
 assert.equal(ordinaryPresentation({...args,knownEvidence:new Set()}).status,'prewritten');
 for(const delta of [{remainingMs:0},{remainingMs:Infinity},{sequence:131},{newFatalChoice:false}]) {
   const other=structuredClone(choice);
   Object.assign(other.facts.cause,delta);
   assert.equal(ordinaryPresentation({...args,choice:other}).status,'prewritten');
 }
});
test('The initial frame precedes the reset even with no detail projected yet',()=>{
 const history=new ResolutionHistory(), session=ev.choice.capturedAt.observationRef.split(':epoch:')[0];
 const first=level.timeline[0].action;
 for (let sequence=first;sequence<=130;sequence++) {
   const op=v.actions[sequence-1];
   history.observe({sessionId:session,level:4,sequence,command:op.command.id,completed:false},op.before);
 }
 const event=history.recordRecovery(session,4,130,'reset',ev.reason,choice,ev.board,
  {frame:ev.afterBoard,level:4,state:'NOT_FINISHED'});
 assert.equal(event.targetAction,first);
 assert.deepEqual(event.targetBoard,ev.targetBoard);
 assert.deepEqual(event.resultFacts,ev.resultFacts);
 assert.deepEqual(event.resultClause,ev.resultClause);
 assert.equal(ordinaryPresentation({...args,field:'result',clause:event.resultClause,legacy:undefined}).text,'The reset restored the initial arrangement of level 4.');
});
