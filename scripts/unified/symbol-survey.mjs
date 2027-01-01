// A diagnostic of perception and the common agenda. The historical
// specialist has already acted. Nothing is proposed or learned here.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {openCode} from './discovery-roster.mjs';
import {read,game,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {replay} from './replay.mjs';
import {detached} from './detached-model.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {observeMarks} from '../../src/gsa/knowledge/common/symbol-observations.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';

export const arms=['observe'];
export const settings={authority:'none',archive:'U722b',observations:'public-before-ordinary',
  memory:'none',perception:'each-command',cost:'separate-passive-by-level'};

export function publicStudy({frame,menu,remaining},observer,budget){
  const meter=measure(budget,{direct:true});
  const {report,lack}=observer(scan(frame),menu,meter);
  const billing=meter.report();
  if(!report)return {lack,billing};
  const a=agenda({frame,menu,remaining},[report]);
  const open=a.requests.map(t=>{
    const {law,measure}=resolve(a.book,t);
    return {kind:law.assumption,missing:law.missing,signal:law.signal,
      reason:measure.needs,alternatives:measure.rivals};
  });
  return {geometry:digest(report),open,billing,individual:report.forms.length,
    carriers:report.words.length,links:report.links.length,lines:report.lines.length};
}
let h;
async function inspect(arm,code){
  assert.equal(arm,'observe');
  openCode(code);
  h??=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const row=h.find(t=>t.code===code),limits=game.get(code).budgets;
  assert.equal(row.view,'native');
  const {observeMarks:restricted,receipt}=await detached('symbol-observations');
  const events=[];
  let budget=initialEffort(),control=initialEffort(),used=0;
  const proof=await replay(row,(b,a,i,s)=>{
    const host=typeof s.action!=='number';
    if(host||b.state!=='NOT_FINISHED'||!b.availableActionIds.length)events.push({outside:true});
    else{
      const input={frame:b.frame,menu:b.availableActionIds,remaining:limits[b.level-1]-used};
      const before=digest(input),start=performance.now();
      const first=publicStudy(input,restricted,budget);
      const ms=performance.now()-start;
      assert.equal(digest(input),before);
      assert.deepEqual(first,publicStudy(input,observeMarks,control));
      assert.equal(digest(input),before);
      events.push({before,first,ms});
    }
    if(a.levelsCompleted>b.levelsCompleted){
      used=0;budget=initialEffort();control=initialEffort();
    }else used++;
  });
  assert.equal(events.length,row.steps.length);
  assert.equal(proof.hash,row.hash);
  assert.equal(proof.count,row.steps.length);
  return {code,hash:row.hash,proof,events,linkage:digest(receipt)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,inspect,settings);
}