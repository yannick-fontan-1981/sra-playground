// Node 24. Four fresh full-runtime sessions. The archived timeline is a comparator only.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {run,isolated,digest} from './ss11-native.mjs';
import {voice,experiment,compare,assess,selectionLink} from './ss11-voice.mjs';
import {repeat} from './common.mjs';
import {publicActionLabels as label} from '../../../../src/sic/public-command-label.ts';

const load=async name=>JSON.parse(await readFile(new URL(name,import.meta.url),'utf8'));
const commands=p=>p.actions.map(x=>label[x.action_ref]);
const duplicate=(r,s)=>r.transition===s.transition;
const summary=r=>({trace:r.trace,tickets:digest(r.receipts),fields:digest(r.triplets),batches:r.batches,
  uniqueTransitions:new Set(r.receipts.map(t=>t.transition)).size,
  contradictions:r.receipts.filter(t=>!t.matched).map(t=>t.n)});
const timing=r=>({wallMs:Math.round(r.wall),observerMs:+r.overhead.toFixed(3),experimentMs:+r.interventionMs.toFixed(3)});
const base=await run(),observer=voice(),seen=await run({observer});
const history=observer.history,at=n=>history[n-1],row=n=>seen.receipts[n-1];
assert.deepEqual(summary(seen),summary(base));
assert.deepEqual(seen.receipts,base.receipts);
assert.deepEqual(seen.triplets,base.triplets);
assert.deepEqual(summary(seen).contradictions,[16,61,70]);
const [ui,old,detail]=await Promise.all(['ss11-ui','ss11','ss11-diagnostic'].map(f=>load('../temoins/'+f+'.json')));
assert.deepEqual([old.sha,old.trace,old.actions,old.won,detail.repeated],[detail.sha,detail.hash,160,0,39]);
assert.deepEqual(seen.batches,ui.batches.map(b=>({actions:+b['action-count'],credits:+b['level-count'],closed:+b['prefix-count']})));
const rendered=observer.render(seen.triplets);
assert.equal(ui.rows.length,80);
for(const {n,title,fields} of ui.rows){
  assert.equal(title,'Action '+n+' · '+row(n).command);
  for(const [source,target] of [['reason','why'],['expectation','check'],['result','observed']]){
    const field=rendered[n-1].fields[target];
    assert.equal(field.status,'orange');
    assert.deepEqual(fields.find(x=>x[0]===source),[source,'prewritten','Prewritten explanation · '+field.text]);
  }
}
const tests=[18,36,54].map(start=>{
  const p=at(start),last=at(start+p.released.length-1);
  assert.equal(p.index,0);
  assert.ok(last.completed&&last.completed.terminal===last.command);
  assert.ok(p.released.every((cmd,i)=>at(start+i).command===cmd&&at(start+i).binding===p.binding));
  assert.deepEqual(p.released.map(labelKey=>label[labelKey]),row(start).plan);
  return {start,offer:p.offer.steps.map(x=>label[x.action.action_ref]),release:row(start).plan,
    before:row(start).before,plannedTest:digest(p.offer.test),stance:p.facts.contact.stance,target:p.facts.contact.at,
    actual:last.n,checked:label[last.command],testPerformed:last.proposal.verdicts.testPerformed,
    entry:last.proposal.verdicts.entry,pose:last.effect.to};
});
assert.deepEqual(tests.map(t=>[t.actual,t.checked,t.testPerformed,t.entry]),[
  [25,'Left','confirmed','contradicted'],[43,'Right','confirmed','confirmed'],[61,'Space','confirmed','contradicted']]);
assert.deepEqual(row(17).plan,['Click']);
assert.deepEqual(at(17).offer.steps.slice(1).map(s=>s.action.action_ref),at(18).released);
assert.equal(at(17).offer.test,at(18).offer.test);
assert.equal(at(17).proposal.verdicts.testPerformed,'not-tested');
assert.equal(at(17).usedAt,18);
for(const t of tests.slice(1))for(let j=0;j<t.release.length-1;j++)assert.ok(duplicate(row(18+j),row(t.start+j)));
assert.ok(duplicate(row(27),row(43))&&duplicate(row(43),row(62)));
assert.deepEqual(at(36).forecast.samePhysicalInput,[27]);
assert.deepEqual(at(54).forecast.testedAsContact,[25,43]);
assert.equal(at(54).forecast.physicalNovelty,'new');
assert.equal(at(36).forecast.physicalNovelty,'unknown');
assert.ok(at(62).evidence.includes(at(61).effect.after)&&!at(62).evidence.includes(at(43).effect.after));
assert.notDeepEqual(at(61).facts.contact.at,at(70).facts.contact.at);
const before=history.filter(p=>p.phase==='before').map(p=>p.n), after=history.filter(p=>p.phase==='after').map(p=>p.n);
const expected={before:[36,44,54,63],after:[16,61,70]};
const unexpected=before.filter(n=>!expected.before.includes(n)).length+after.filter(n=>!expected.after.includes(n)).length;
assert.deepEqual(before,expected.before);
assert.deepEqual(after,expected.after);
assert.ok(history.every(p=>!p.index||!p.phase||p.effect.matched===false));
const unresolved=structuredClone(at(61).effect);unresolved.to=null;
assert.equal(assess(at(61),unresolved).verdicts.entry,'suspended');
const lost=assess(at(61),{...at(61).effect,after:'different-session:revision:1'});
assert.equal(lost.propose.suspend.length,4);
// Same public frame and session, wrong revision.
assert.equal(assess(at(61),{...at(61).effect,after:at(42).effect.after}).propose.suspend.length,4);
const missing=structuredClone(at(27));
missing.effect.to=null;
const beforeRepeat=history.slice(0,35).map(r=>r.n===missing.n?missing:r);
assert.equal(compare(at(36).offer,at(36).startFrame,beforeRepeat).known.length,0);
const altered=structuredClone(at(18));
altered.offer.test=at(36).offer.test;
assert.equal(selectionLink(at(17),altered),'cited');
assert.equal(selectionLink(at(17),{...at(18),evidence:[]}), 'none');
assert.equal(selectionLink(at(17),{...at(18),before:'foreign:epoch:1:revision:1'}),'none');
assert.equal(selectionLink(at(17),{...at(18),n:17}),'none');

// CR03 controlled contrast on a fixed approach. Only the retrospective comparison
// may use the observed duplicate. Never assume that the next return will be identical.
const maskedPlan=structuredClone(at(36).offer);
delete maskedPlan.steps.at(-1).action;
delete maskedPlan.test;
const unknownPlan=compare(maskedPlan,at(36).startFrame,history.slice(0,35));
assert.equal(unknownPlan.local.verdict,'unknown');
assert.equal(unknownPlan.exposure.verdict,'unknown');
const fixed={repeated:true,terminal:digest(at(36).forecast.terminal),tried:[digest(row(27).command)],comparable:true,gain:null};
const contrast={open:repeat(fixed).verdict,redacted:repeat({...fixed,terminal:null}).verdict,
  other:repeat({...fixed,terminal:digest(at(54).forecast.terminal)}).verdict,
  observedExposureOnly:repeat({...fixed,gain:!duplicate(row(27),row(43))}).verdict};
assert.deepEqual(contrast,{open:'unknown',redacted:'unknown',other:'new',observedExposureOnly:'redundant'});
console.log('SS11 L1 • baseline and observation identical, 240 fields matched',summary(seen));

async function controls(n,m){
  const copy=seen.forks.get(n),p=at(m);
  const probe=async kind=>{
    const f=structuredClone(copy),h=f.h;
    if(p.effect.selection){
      if(kind==='exact'||kind==='both')delete h.selectedObjectTrial;
      if(kind==='class'||kind==='both')delete h.selections[p.facts.select];
    }else{
      if(kind==='exact'||kind==='both')h.guarded=h.guarded.filter(key=>key!==p.offer.test);
      if(kind==='class'||kind==='both')h.objectTrialClasses=Object.fromEntries(
        Object.entries(h.objectTrialClasses).filter(([,v])=>v!==p.effect.after));
    }
    const q=await isolated(f);
    return {commands:commands(q),retained:!!q.offer.continuesSelection};
  };
  const control=await probe('none');
  assert.deepEqual(control.commands,row(n).plan);
  if(!p.effect.selection){
    assert.ok(copy.h.guarded.includes(p.offer.test));
    assert.ok(Object.values(copy.h.objectTrialClasses).includes(p.effect.after));
  }
  return {source:m,at:n,control,withoutExact:await probe('exact'),withoutClass:await probe('class'),withoutBoth:await probe('both')};
}
const removals=[];
for(const [n,m] of [[18,17],[36,25],[36,35],[54,25],[54,43],[62,43],[62,61]])removals.push(await controls(n,m));
for(const t of removals){
  assert.deepEqual(t.control.commands,t.withoutExact.commands);
  assert.deepEqual(t.control.commands,t.withoutClass.commands);
}
assert.ok(removals[0].control.retained&&!removals[0].withoutExact.retained);
assert.deepEqual(removals.map(t=>t.withoutBoth.commands.at(-1)),['Left','Left','Right','Left','Right','Right','Right']);

async function condition(mask){
  const v=voice(),x=experiment(v,mask);
  const r=await run({observer:v,intervention:x.intervene});
  assert.deepEqual(x.events.map(e=>[e.source,e.at,e.applied]),[[27,36,!mask]]);
  return {r,events:x.events};
}
const active=await condition(false);
const control=await condition(true);
assert.deepEqual(control.r.receipts,base.receipts);
assert.deepEqual(summary(control.r),summary(base));
const changed=active.r.receipts.filter((r,i)=>r.command!==base.receipts[i].command).map(r=>r.n);
const firstPlan=active.r.receipts.find((r,i)=>digest(r.plan)!==digest(base.receipts[i].plan)).n;
assert.deepEqual([firstPlan,changed[0]],[36,43]);
assert.ok(duplicate(active.r.receipts[42],row(61)));
assert.ok(duplicate(active.r.receipts[73],row(70)));
const data={source:seen.source,base:summary(base),observe:summary(seen),
  historical:{source:old.sha,actions:old.actions,credits:old.won,repeated:detail.repeated,trace:old.trace},
  questions:{before,after,silent:history.length-before.length-after.length,unexpected},
  selection:{at:17,offer:at(17).offer.steps.map(s=>label[s.action.action_ref]),released:row(17).plan,
    test:digest(at(17).offer.test),usedAt:at(17).usedAt},
  tests,contrast,removals,
  active:{...summary(active.r),events:active.events,firstPlan,changed,receipts:active.r.receipts},
  masked:{...summary(control.r),events:control.events},
  receipts:seen.receipts,rows:rendered};
const timings={base:timing(base),observe:timing(seen),active:timing(active.r),masked:timing(control.r)};
console.log(JSON.stringify({questions:data.questions,active:summary(active.r),changed,timings}));
const out='./ss11.json';
if(process.argv.includes('--write'))await writeFile(new URL(out,import.meta.url),JSON.stringify({timings,...data},null,1)+'\n');
else{
  const {timings:previous,...recorded}=await load(out);
  assert.equal(digest(data),digest(recorded),'SS11 receipt drift');
}
