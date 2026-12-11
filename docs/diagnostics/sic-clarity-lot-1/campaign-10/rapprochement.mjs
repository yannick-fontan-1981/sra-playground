// Experimental comparison only. No entry point in the renderer or signature catalogue.
// Run from the repository root with node on the two retained ordinary timelines.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {symbolicDigest} from '../../../../src/logos-engine/v6-hash.ts';
import {geometricComponents} from '../../../../src/logos-engine/v6-native-observer.ts';
import {inputChoiceRationale} from '../../../../src/sic/choice-input-rationale.ts';
import {pullCircuitChoiceFromFacts} from '../../../../src/sic/choice-pull-circuit-rationale.ts';
import {choiceReasonClause} from '../../../../src/sic/choice-rationale.ts';
import {at,ink} from '../../../../src/sic/intent-language.ts';
import {trialCheck} from '../../../../src/sic/trial-reading.ts';
import {createMovementReading} from '../../../../src/sic/movement-reading.ts';
import {exactFieldDigest,explanationPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';

const pub='public/sic-lot-1-review/campaign-2/';
const hash=x=>createHash('sha256').update(x).digest('hex');
const read=path=>gunzipSync(readFileSync(pub+path+'.json.gz'));
const seals=JSON.parse(readFileSync('src/sic-lot-1-sixth-seals.json'));
const domain='isolated-review-comparison.v1';

function component(candidate,command,parts) {
  const {shape,box,marker,repeated,command:{action_ref,data:{x,y}}}=candidate;
  assert.equal(action_ref,'ACTION6');
  assert.equal(command,action_ref+':'+x+','+y);
  assert.equal(marker,false);
  assert.equal(repeated,false);
  const same=parts.filter(p=>p.color===shape.color&&p.area===shape.area&&
    p.bbox.every((v,i)=>box[i]===v)&&p.mask.some(([u,v])=>box[0]+u===x&&box[1]+v===y));
  assert.equal(same.length,1);
  return [x,y];
}

// The only transition allowed here is from the return of the PRECEDING
// command to the board recorded at the current decision.
function compose({choice,field,clause,command,rows,palette,knownEvidence,action,prior}) {
  const {facts:f,capturedAt:stamp}=choice;
  assert.equal(stamp.sequence,action-1);
  assert.equal(stamp.observationRef,prior);
  assert.equal(stamp.observationRef.split(':frame:').at(-1),symbolicDigest(rows).slice(0,16));
  for(const ref of [...choice.evidence,stamp.observationRef])assert.ok(knownEvidence.has(ref));
  let rebuilt;
  if(field==='expectation'){
    const {comparison:c,depth,target,peer,previousChange}=f;
    assert.equal(command,6);
    assert.equal(depth,0);
    assert.equal(c.criterion,'encounter_order');
    assert.equal(c.witnessedReturns,0);
    assert.equal(c.alternativeReturns,0);
    assert.notEqual(c.alternative,c.probe);
    assert.equal(previousChange.evidence,prior);
    const parts=geometricComponents(rows);
    const click=component(target,c.probe,parts);
    component(peer,c.alternative,parts);
    rebuilt=inputChoiceRationale(c,depth,previousChange,new Map([[c.probe,target],[c.alternative,peer]]),[stamp.observationRef]);
    assert.deepEqual(rebuilt.expected,clause);
    verify(choice,rebuilt);
    return trialCheck(ink(target.shape.color,palette)+' shape at '+at(click));
  }
  assert.equal(field,'reason');
  assert.equal(choice.criterion,'circuit.use_gate_displacement');
  assert.equal(f.step.action.action_ref,'ACTION'+command);
  assert.equal(choice.continuation.action,action-1);
  assert.equal(choice.continuation.observationRef,prior);
  assert.equal(choice.continuation.matched,true);
  assert.equal(stamp.stepIndex,f.index);
  rebuilt=pullCircuitChoiceFromFacts(f,choice.evidence);
  verify(choice,rebuilt);
  assert.deepEqual(choiceReasonClause({...rebuilt,continuation:choice.continuation}),clause);
  const reading=createMovementReading()({choice,palette,command:{id:command},publicBefore:{level:stamp.level,frame:rows}});
  assert.ok(reading.reason);
  assert.equal(reading.result,undefined);
  return reading.reason;
}
function verify(choice,rebuilt) {
  for(const k of ['criterion','facts','evidence','clause','expected','goal'])assert.deepEqual(choice[k],rebuilt[k]);
}
function altered(input){
  const edits={
    command:x=>x.command++,
    clause:x=>x.clause={kind:'sentences',clauses:[]},
    evidence:x=>x.knownEvidence.delete(x.choice.capturedAt.observationRef),
    frame:x=>x.rows[0][0]++,
    ...(input.field==='expectation'?{
      shape:x=>x.choice.facts.target.shape.area++,
      address:x=>x.choice.facts.target.command.data.x++,
      rival:x=>x.choice.facts.peer.shape.area++
    }:{
      continuation:x=>x.choice.continuation.matched=false,
      displacement:x=>x.choice.facts.step.gateMotion.shifts[0].bodies.pop(),
      step:x=>x.choice.facts.step.action.action_ref='invalid'
    })
  };
  for(const [k,edit] of Object.entries(edits)){
    const changed=structuredClone(input);
    edit(changed);
    assert.throws(()=>compose(changed),undefined,'Accepted alteration '+k);
  }
  return Object.keys(edits);
}

const cases=[];
for(const [gameCode,field,actions] of [
  ['THER','expectation',[11,12,13,14,15,16,20,21,22,23,24,25]],['SS03','reason',[69]]
]){
  const bytes=read('viewer/'+gameCode.toLowerCase());
  const viewer=JSON.parse(bytes);
  const steps=viewer.levels.flatMap(l=>l.timeline),knownEvidence=new Set(),drafts=[];
  for(const s of steps){
    if(s.choice&&s.decisionBoard)knownEvidence.add(s.choice.capturedAt.observationRef);
    if(actions.includes(s.action)){
      const {action,choice,command,decisionBoard,reasoning}=s;
      const clause=field==='reason'?reasoning.why:reasoning.expected;
      const legacy=field==='reason'?s.rationale:s.expected;
      const original={choice,field,clause,palette:viewer.palette,knownEvidence,gameCode,legacy};
      const ordinary=exactFieldDigest(original);
      assert.match(ordinary,/^[a-f0-9]{64}$/);
      const panel=explanationPresentation(original);
      assert.equal(panel.status,'prewritten');
      const inputs={choice,field,clause,palette:viewer.palette,knownEvidence,action,command,
        rows:decisionBoard.rows,prior:steps[action-2].reasoning.evidenceRef};
      const text=compose(inputs);
      const negativeControls=altered(inputs);
      const ordinaryCandidate=resolutionSentence(clause,viewer.palette,choice);
      assert.notEqual(text,ordinaryCandidate);
      const experimental=hash(JSON.stringify([domain,ordinary,command,symbolicDigest(inputs.rows),text]));
      assert.notEqual(experimental,ordinary);
      drafts.push({gameCode,action,field,status:panel.status,ordinaryCandidate,ordinary,experimental,text,negativeControls});
    }
    if(s.action>=actions.at(-1))break;
    if(s.reasoning?.evidenceRef)knownEvidence.add(s.reasoning.evidenceRef);
  }
  assert.equal(drafts.length,actions.length);
  // Only here may the independent comparator read the reviewed patch.
  const patch=read('sixth/'+gameCode);
  assert.equal(hash(patch),seals[gameCode]);
  const review=applyReading(viewer,JSON.parse(patch),hash(bytes),'sixth');
  for(const draft of drafts){
    const target=review.actions[draft.action-1].fields[field];
    assert.equal(target.verdict,'approved');
    assert.equal(draft.text,target.candidate);
    cases.push({...draft,c6TextSha256:hash(target.candidate),identicalToC6:true});
  }
}
// Revalidate the thirteen inherited experimental texts against the actual C10 reading.
const currentSeals=JSON.parse(readFileSync('src/sic-lot-1-tenth-seals.json'));
for(const g of new Set(cases.map(c=>c.gameCode))){
  const raw=read('viewer/'+g.toLowerCase()),patch=read('tenth/'+g);
  assert.equal(hash(patch),currentSeals[g]);
  const current=applyReading(JSON.parse(raw),JSON.parse(patch),hash(raw),'tenth');
  for(const c of cases.filter(c=>c.gameCode===g))assert.equal(current.actions[c.action-1].fields[c.field].candidate,c.text);
}
assert.equal(cases.length,13);
const totals={tested:cases.length,identical:cases.filter(c=>c.identicalToC6).length,
  rejectedAlterations:cases.reduce((n,c)=>n+c.negativeControls.length,0),newAdmissions:0};
const output=JSON.stringify({domain,scope:'Diagnostic only. No production grammar, signature or admission.',totals,cases},null,2)+'\n';
const path=new URL('./rapprochement.json',import.meta.url);
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),output);
else writeFileSync(path,output);
console.log(totals);
