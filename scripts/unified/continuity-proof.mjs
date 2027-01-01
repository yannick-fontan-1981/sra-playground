// Hand-built diagnostic. The independent study does not draw from here.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {blank,reconstruct,update} from '../../src/gsa/knowledge/common/temporal-records.mjs';
import {opening,alternative} from './continuity-examples.mjs';
import {session} from './continuity-session.mjs';
import {seal} from './continuity-seals.mjs';

const archive='docs/unified/evidence/U799-intervals.json';
const acquisition=[{view:opening,law:'steady'}];
const brief=[{view:{...opening,horizon:3},law:'steady'}];
const variants=['steady','overlap'].map(law=>({view:alternative,law}));
const go=async (examples,memory,options={})=>{
  const {load,episodes}=await session(examples,seal(memory),options);
  return {memory:load.loaded,options,episodes:episodes.map(({cycle,receiptMs,...t})=>t)};
};
const initial=await go(acquisition,reconstruct(blank).parent);
const lesson=update(blank,initial.episodes.map(t=>t.report.receipts));
const arms={};
for(const [tag,options]of Object.entries({
  use:{},withdraw:{withdraw:true},collapse:{representation:'forget'},
  full:{representation:'full'},direct:{direct:true}
}))arms[tag]=await go(brief,lesson.parent,options);
const [use,withdraw]=[arms.use,arms.withdraw].map(v=>v.episodes[0]);
assert.deepEqual(use.report.cost,withdraw.report.cost);
assert.equal(use.report.stop,'credit');
assert.equal(withdraw.report.stop,'denied');
const limited=await go(variants,lesson.local,{challenge:true});
const ordinary=await go(variants,lesson.parent);
const investigate=await go(variants,lesson.parent,{challenge:true});
const revisions=investigate.episodes.map(t=>update(lesson.log,[t.report.receipts]).parent);
const result={initial,lesson,arms,limited,ordinary,investigate,revisions};
if(process.argv.includes('--write'))writeFileSync(archive,JSON.stringify(result,null,2)+'\n');
assert.deepEqual(result,JSON.parse(readFileSync(archive,'utf8')));
console.log({initial:initial.episodes[0].actions,cost:use.report.cost,
  probes:investigate.episodes.map(t=>t.actions),
  revised:revisions.map(m=>m.entries[0].cards[0].operation.terms)});
