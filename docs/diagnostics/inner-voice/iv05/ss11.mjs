import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {run,digest} from './ss11-native.mjs';
import {monitor} from './actor.mjs';
const [mode,folder]=process.argv.slice(2);
assert.ok(['base','observe','active','withdraw','restore','mute','persistent','withoutEntry','withoutExternal'].includes(mode));
const observer=mode==='base'?null:monitor(mode);
const r=await run({observer,intervention:observer?.intervene,limit:240});
const {receipts:ts,commands,triplets,batches}=r;
const archive=JSON.parse(await readFile(new URL('../iv03/ss11.json',import.meta.url)));
const rows=observer?.render(triplets)??[];
const short=x=>JSON.parse(JSON.stringify(x).replace(/sra-v6-[a-f0-9-]+:epoch:/g,'session:epoch:'));
const events=short(observer?.events??[]),history=observer?.history??[];
// These landmarks are retrospective comparators. No path or receipt goes to the solver.
const same=n=>ts.find(t=>t.transition===archive.receipts[n-1].transition)?.n??null;
function checkpoint(count) {
  const t=ts.slice(0,count), h=history.slice(0,count), contacts=h.filter(p=>p.completed);
  const first=contacts.filter(p=>!h.slice(0,p.n-1).some(q=>q.startFrame===p.startFrame&&q.command===p.command));
  const novel=first.filter(p=>p.proposal.verdicts.testPerformed==='confirmed');
  return {count:t.length,credits:t.filter(x=>x.credit).length,closed:batches.find(b=>b.actions===t.length)?.closed,
    unique:new Set(t.map(x=>x.transition)).size,commands:digest(commands.slice(0,count)),tickets:digest(t),
    fields:digest(r.snapshots[count]??triplets.slice(0,count)),
    retrospective:digest(triplets.slice(0,count)),contradictions:t.filter(x=>!x.matched).map(x=>x.n),
    information:!h.length?null:{contacts:contacts.length,novel:novel.map(p=>p.n),
      entries:novel.filter(p=>p.proposal.verdicts.entry==='confirmed').map(p=>p.n),
      excludedEntries:novel.filter(p=>p.proposal.verdicts.entry==='contradicted').map(p=>p.n),
      externalSignals:novel.filter(p=>p.effect.otherChanges?.length).map(p=>p.n)},
    silent:!rows.length?null:rows.slice(0,count).filter(x=>!x.fields.question.text).length};
}
const at80=checkpoint(80);
const report={mode,at80,at160:checkpoint(160),final:checkpoint(240),
  revisions:Object.entries(r.snapshots).flatMap(([count,lines])=>lines.flatMap((line,i)=>
    Object.keys(line).filter(key=>line[key]!==triplets[i][key]).map(key=>({at:i+1,count,key,then:line[key],later:triplets[i][key]})))),
  firstCredit:ts.find(t=>t.credit)?.n??null,landmarks:[same(61),same(70)],events,
  wall:r.wall,observerMs:r.overhead,probeMs:r.interventionMs,trace:r.trace,source:r.source,
  questions:rows.filter(x=>x.fields.question.text).map(r=>r.n),
  transitions:ts.map(t=>t.transition.slice(0,16)),order:commands.map(a=>a.id===6?[a.id,a.data.x,a.data.y]:a.id),
  series:ts.filter(t=>!t.index).map(t=>[t.n,t.plan]),
  examples:rows.filter(x=>[16,17,18,25,27,36,43,44,51,52,54,55,61,62,63,70].includes(x.n)),
  tests:observer?.contracts.filter(x=>[17,18,36,54,63].includes(x.at)),
  review:observer?.reviews.find(x=>x.at===61)};
await mkdir(folder,{recursive:true});
await writeFile(join(folder,mode+'.json'),JSON.stringify(short({report,receipts:ts,commands,triplets,batches,rows,
  contracts:observer?.contracts,reviews:observer?.reviews,opportunities:observer?.opportunities})));
console.log('RESULT',JSON.stringify(report));
if(observer)assert.equal(events.length,1);
assert.ok(report.revisions.every(x=>x.key==='observed'));
if(['base','observe','withdraw','withoutEntry','withoutExternal'].includes(mode)){
  assert.deepEqual(ts.slice(0,80),archive.receipts);
  assert.equal(at80.fields,archive.base.fields);
  assert.equal(at80.closed,20);
  if(mode==='observe'){
    for(const start of [18,36,54])for(let i=0;i<7;i++)assert.equal(ts[start-1+i].transition,ts[17+i].transition);
    assert.deepEqual([history[16].usedAt,history[35].forecast.samePhysicalInput,history[53].forecast.physicalNovelty],[18,[27],'new']);
    assert.deepEqual([same(61),same(70)],[61,70]);
    assert.equal(rows[60].fields.usedAt.text,null);
  }
}
if(mode==='persistent')assert.deepEqual(ts.slice(0,80),archive.active.receipts);
if(mode==='mute')assert.equal(rows.length,0);
assert.ok(r.overhead+r.interventionMs<10000);
