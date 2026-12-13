import {setup,stamp} from './policy.mjs';
import {measure} from './lab.mjs';
import {same} from './model.mjs';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [mode,out]=process.argv.slice(2);
const modes=['base','observe','IC','ICM','shadow','prediction','memory','narrow','full','position','glyph',
  'outside','opening','release','parent','material','permeable','restore','mute','rollback','defer','once','handoff'];
assert.ok(modes.includes(mode)&&out);
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const {policy,obs,events,misses,changes}=setup(mode);
const r=await measure(policy,obs);
const {receipts:ts,commands,batches,initial,triplets,trace}=r;
const history=policy?.observer.history??[];
const learn=obs.learned;
const rows=policy&&mode!=='mute'?policy.observer.render(initial):[];
function word(text){return {text,status:'orange'};}
if(learn&&rows.length&&mode!=='ICM'&&mode!=='IC'&&mode!=='observe'){
  const row=rows[learn.n-1];
  const accepted=!['position','glyph','outside','prediction','shadow'].includes(mode);
  const {fields}=row;
  fields.question=word('Did I just miss the next square, or did two things move?');
  fields.answer=word('I reached the patterned square. Its whole pattern now fills the square I left. Nothing else changed on the final grid.');
  fields.revision=word('Keep the two positions separate from the blocked crossing. Test whether I can move the pattern again.');
  row.phase='after';
  row.revision=accepted?'recorded':'proposed';
}
for(const d of events){
  const p=history[d.at-1];
  assert.equal(d.view,p.startFrame);
  d.issued=stamp(p.offer);
  d.cited=!!learn&&p.evidence.includes(learn.reference);
  d.used=!!d.ranked&&d.cited&&same(d.selected.offer,d.issued)&&p.command===d.selected.offer[3][0][2];
  if(!rows.length||!d.selected||!d.keep?.future||!d.inverse?.future)continue;
  const row=rows[d.at-1],{fields}=row;
  fields.question=word('What would I lose by going straight back?');
  fields.answer=word('Going back should restore the two positions. The shorter of my two estimates still depends on an untested exchange with the other piece.');
  if(d.model.peer===false)fields.answer=word('I can compare two routes using only the exchange with the pattern. The crossing still needs a test.');
  fields.revision=word(same(d.selected.first,d.keep.first)?
    'Keep the pattern in place for now. Test whether I can line it up with the control.':
    'Compare the return route with the cost of keeping the pattern here.');
  row.revision=d.used?'recorded':'proposed';
  row.phase='before';
  if(d.used&&rows[learn.n-1].fields.usedAt.status==='missing')
    rows[learn.n-1].fields.usedAt=word('A'+d.at+' used the exchange to rank the available routes.');
}
const contacts=history.filter(x=>x.completed).map(p=>({at:p.n,target:p.offer.target,command:p.command,
  entry:p.proposal.verdicts.entry,performed:p.proposal.verdicts.testPerformed,
  fresh:!history.slice(0,p.n-1).some(x=>x.startFrame===p.startFrame&&x.command===p.command)}));
const horizons=batches.filter(b=>[80,160,240,ts.length].includes(b.actions)).map(b=>{
  const n=b.actions,cs=contacts.filter(c=>c.at<=n);
  return {n,credits:b.credits,closed:b.closed,commands:hash(commands.slice(0,n)),tickets:hash(ts.slice(0,n)),
    fields:hash(r.snapshots[n]??triplets.slice(0,n)),different:new Set(ts.slice(0,n).map(t=>t.transition)).size,
    contacts:cs.length,fresh:cs.filter(c=>c.fresh).length,entries:cs.filter(c=>c.fresh&&c.entry==='confirmed').length,
    contradictions:ts.slice(0,n).filter(t=>!t.matched).map(t=>t.n)};
});
const report={mode,trace,source:r.source,horizons,events,misses,changes,acquisition:learn?.n??null,
  exchange:learn?.proof,contacts,ts,commands,initial,triplets,snapshots:r.snapshotsAtReturn,rows,
  preferences:policy?.decisions.filter(d=>d.rule),predictions:obs.predictions,log:obs.log,
  cost:{wall:r.wall,ranking:r.elapsed,observation:r.overhead+obs.ms,text:r.projectionMs}};
mkdirSync(out,{recursive:true});
writeFileSync(out+'/'+mode+'.json',JSON.stringify(report));
console.log('Result',mode,trace,ts.length,'credits',batches.at(-1).credits,'cost',report.cost);
console.log('Ranked',events.filter(e=>e.ranked).map(e=>[e.at,e.used,e.returned?.match]),'changes',changes,'misses',misses.length);
assert.equal(ts.length,commands.length);
assert.ok(ts.every(t=>t.plan.length<=16));
assert.ok(r.elapsed+r.overhead+obs.ms+r.projectionMs<10000);
const control=({base:'base',observe:'observe',rollback:'base',IC:'IC'})[mode]??
  (['ICM','shadow','prediction','memory','position','glyph','outside','opening','release','parent'].includes(mode)?'full':null);
if(control){
  const reference=read('../iv06/comparison.json').runs.find(x=>x.mode===control);
  assert.equal(trace,reference.trace);
  for(const [i,h] of horizons.entries())for(const k of ['closed','tickets','fields','commands'])
    assert.equal(h[k],reference.horizons[i][k]);
}
if(['base','observe','rollback'].includes(mode)){
  assert.deepEqual(ts.slice(0,80),read('../iv03/ss11.json').receipts);
  for(const n of [18,36,54])for(let j=0;j<7;j++)assert.equal(ts[n+j-1].transition,ts[17+j].transition);
}
