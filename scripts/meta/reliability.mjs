import {fixture,commands} from './native-judge.mjs';
import {board,bank} from './method-trials.mjs';
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {ReliabilityMemory} from '../../src/gsa/reliability-memory.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const read=name=>JSON.parse(readFileSync('docs/meta/'+name+'.json'));
const same=(p,q)=>p?.join()===q?.join();
const id=r=>[r.layout,...r.refs].join('/');
const source=read('M17'),labels=read('M23').audit;
const save=(name,data)=>writeFileSync('docs/meta/'+name+'.json',JSON.stringify(data)+'\n');

// M25 tests the detector alone. M26 performs the proposed intervention.
// Reopen each recorded repair without selecting episodes by success.
for(const probe of [false,true]){
  const rows=[],memory=new ReliabilityMemory(bank(source).checkpoint());
  const original=memory.checkpoint().records;
  assert(!memory.rules('no-source').length);
  for(const {code,level,first,checkpoint} of source.filter(s=>s.checkpoint.records.length)){
    const g=(await fixture(code,level-1))(),s=new ReliableEpisode(memory,{recall:false,probe,link:false});
    const seen=new Set(),steps=[];
    let b=board(g.frame,null,0);
    for(let i=0;i<10;i++){
      const offer=s.suggest(b,commands,first);
      if(!offer)break;
      const out=g.send(+offer.command.at(-1)),next=board(out.frame,out.frames,i+1);
      const r=s.review(b,offer.command,next,!!out.levelsCompleted);
      steps.push({source:b.o.frame_hash,command:offer.command,status:r.status,after:g.position(),
        ...(r.reliability?{assessment:r.reliability}:{}),
        ...(offer.stage.startsWith('attribution-')?{offer,review:r}:{})});
      b=next;
      if(!r.learned||seen.has(id(r.learned)))continue;
      seen.add(id(r.learned));
      const local=r.local??r;
      const initial=local.centre??local.actor;
      const ref=labels.find(x=>x.code===code&&x.level===level&&x.first===first&&same(x.found,initial));
      assert(ref);
      assert(checkpoint.records.some(x=>id(x)===id(r.learned)));
      rows.push({code,level,first,initial,truth:g.position(),correct:ref.correct,
        detected:r.status==='attribution-suspended',record:r.learned,steps});
    }
    assert.equal(seen.size,checkpoint.records.length);
  }
  assert.equal(rows.length,labels.length);
  for(const r of rows){
    const t=r.steps.at(-1);
    const accepted=r.detected?t.review?.centre:r.initial;
    r.result={accepted,correct:!!accepted&&same(accepted,r.truth)&&(!r.detected||same(accepted,t.after)),
      rating:memory.rating(r.record).role};
  }
  const checkpoint=memory.checkpoint();
  assert.deepEqual(checkpoint.records.slice(0,original.length),original);
  assert.deepEqual(new ReliabilityMemory(JSON.parse(JSON.stringify(checkpoint))).checkpoint(),checkpoint);
  const totals={observations:rows.length,unique:original.length,
    errors:rows.filter(r=>!r.correct).length,alerts:rows.filter(r=>r.detected).length,
    falseAlerts:rows.filter(r=>r.correct&&r.detected).length,
    nested:rows.filter(r=>r.steps.some(s=>s.assessment?.check.nested?.length)).length,
    corrected:rows.filter(r=>!r.correct&&r.result.correct).length,
    open:rows.filter(r=>!r.result.accepted).length,wrong:rows.filter(r=>r.result.accepted&&!r.result.correct).length,
    probes:rows.reduce((n,r)=>n+r.steps.filter(t=>t.offer).length,0)};
  console.log(probe,totals);
  save(probe?'M26':'M25',{totals,rows,checkpoint});
}
