// When do two independent readings of an input cause the controller
// to leave a plan that is already revealing what the command does?
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,matchSet,digest} from './harness.mjs';
import {pathFor,inspect} from './panel.mjs';
import {load,full} from './role-factorial.mjs';
import {successes} from './admitted-games.mjs';

function firstTest(a,b){
  const i=b.unified.decisions.findIndex(t=>t.modeling?.question?.meaningTest);
  if(i<0)return;
  const receipt=b.unified.decisions[i],before=b.unified.decisions[i-1];
  const same=i<a.steps.length&&a.steps.slice(0,i).every((t,j)=>t.after===b.steps[j].after);
  const proposal=receipt.modeling.question.meaningTest;
  const local=before?.modelReceipt;
  return {index:i,matchedPrefix:same,sameGesture:same&&a.steps[i].action===b.steps[i].action,
    primary:before?.modeling?.question?.relation,
    completed:local?.completed?.matched??null,
    measured:local?.observed?.filter(t=>t.matched!=null).length,
    confirmed:local?.observed?.filter(t=>t.matched).length,
    previous:proposal.initial?.length,possibilities:proposal.bindings,
    read:!!receipt.modelReceipt?.keyStudy?.observed?.length,
    undone:b.steps[i+1]?.action==='undo'};
}
export function audit(root,view){
  const spec={base:full['000'],joint:view==='keyscadb'?full['101']:['dualcontrols',full['101'][1]]};
  const {cases,records}=load(root,view,spec);
  for(const key of ['source','fingerprint','node'])assert.equal(records.base.manifest[key],records.joint.manifest[key]);
  matchSet(cases.base,successes);matchSet(cases.joint,successes);
  const rows=successes.map(code=>{
    const outcomes=Object.entries(spec).map(([k,[label]])=>{
      const saved=cases[k].find(t=>t.code===code),manifest=records[k].manifest;
      const entry=read(pathFor(root+'/'+label,manifest.policy,view,code));
      assert.equal(inspect(entry,manifest).hash,saved.hash);
      return {won:saved.won,finished:saved.finished,receipt:entry.receipt};
    });
    const [a,b]=outcomes;
    return {code,delta:b.won-a.won,complete:Number(b.finished)-Number(a.finished),
      first:firstTest(a.receipt,b.receipt)};
  });
  const trials=rows.map(t=>t.first).filter(Boolean);
  const count=f=>trials.filter(f).length;
  const totals={trials:trials.length,matchedPrefix:count(t=>t.matchedPrefix),
    sameGesture:count(t=>t.sameGesture),fulfilled:count(t=>t.completed===true),
    unreadable:count(t=>!t.read),undone:count(t=>t.undone),
    sameAndUndo:count(t=>t.sameGesture&&t.undone)};
  return {view,receipt:digest(records),totals,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const views=['native','keyscadb','keysbcda'].map(view=>audit(process.argv[2],view));
  const result={scope:'60 admitted development games only, first input investigation in each run. Equal prefix compares physical results before the test. No alternative is supplied to a live controller.',views};
  save(process.argv[3],result);console.log(JSON.stringify(views.map(t=>t.totals)));
}
