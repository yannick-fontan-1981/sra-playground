// Retrospective controls on the previously performed, paired HID bench.
// B and C are two preparations. A and D are two subsequent actions.
// The extra arm A by itself is the baseline for each fixed action A.
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {statistics,checkTrials} from './widening-pairs.mjs';
const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
const positive=h=>Number(h.credited),active=h=>Number(h.before!==h.after);
const treatment=(v,read)=>read(v.ba)-read(v.bd)-read(v.ca)+read(v.cd);
const sameFilm=(x,y)=>x.before===y.before&&x.after===y.after&&x.film===y.film;
export function panel(c){
  const get=(x,y)=>c.trials.find(t=>t.altered[0]===x&&t.altered[1]===y&&t.full)?.history;
  const a=get(null,false)?.[0];
  const [b,ba]=get(false,false)??[];
  if(!a||!ba)return;
  assert(same(a.cmd,ba.cmd));
  assert(!b.credited&&b.after===ba.before&&a.before===b.before);
  const [bc,bd]=get(false,true)??[],[e,ca]=get(true,false)??[],[ec,cd]=get(true,true)??[];
  const v={a,b,ba};
  if(!(bd&&ca&&cd))return v;
  assert(same(a.cmd,ca.cmd)&&same(bd.cmd,cd.cmd)&&same(b.cmd,bc.cmd)&&same(e.cmd,ec.cmd));
  if(!sameFilm(b,bc)||!sameFilm(e,ec)||same(b.cmd,e.cmd)||same(a.cmd,bd.cmd))return v;
  assert(!e.credited&&e.after===ca.before&&e.before===b.before);
  return {...v,c:e,bd,ca,cd};
}
export function inspect(v){
  const {a,b,ba,c,bd,ca,cd}=v;
  const distinct=!same(a.cmd,b.cmd);
  const gained=!a.credited&&ba.credited;
  const result={distinct,gained,visible:!!active(a),preparation:!!active(b),
    response:!!active(ba),newUse:!active(a)&&!!active(ba),
    click:!!a.cmd.point||!!b.cmd.point,mixed:!!a.cmd.point!==!!b.cmd.point,
    stopped:a.effect.state==='GAME_OVER',
    code:digest([a.before,a.after,b.after,ba.after]),complete:!!c};
  if(!c)return result;
  const level=treatment(v,positive),activity=treatment(v,active);
  return {...result,level,activity,
    only:ba.credited&&!ca.credited&&!bd.credited&&!cd.credited,
    stable:active(ba)===active(bd)&&active(ca)===active(cd),
    activeAll:[ba,bd,ca,cd].every(t=>!!active(t)),
    credit:[ba,bd,ca,cd].map(positive),visibleAll:[ba,bd,ca,cd].map(active),
    distinctPrefixes:b.after!==c.after,held:ba.credited&&!ca.credited,alternative:!ba.credited&&ca.credited};
}
export function analyze(data,library,past){
  assert.equal(data.proof,digest(data.cases));assert.deepEqual(statistics(data.cases),data.stats);
  const origin=new Map(library.map((t,i)=>[t.origin,i+1]));
  const joined=new Map(past.lessons.map(t=>[t.code,t]));
  const cases=data.cases.flatMap(g=>{
    checkTrials(g);const old=joined.get(g.code);assert.equal(old.source,g.reference);
    return g.cases.flatMap(c=>{
      const v=panel(c);
      if(!v)return [];
      const labels=c.units.map(k=>origin.get(g.code+'/'+k));assert(labels.every(Number.isInteger));
      const r=inspect(v),known=old.positions[c.i].paired.some(t=>t.chosen&&t.witness===r.code);
      return [{i:c.i,from:g.code,labels,known,...r}];
    });
  });
  const count=q=>({pairs:q.length,titles:new Set(q.map(t=>t.from)).size,
    origins:new Set(q.flatMap(t=>t.labels)).size});
  function report(list){
    const complete=list.filter(t=>t.complete);
    const group=f=>count(complete.filter(f));
    return {total:count(list),alsoInAdjacent:count(list.filter(t=>t.known)),
      complete:count(complete),visible:count(list.filter(t=>t.visible)),
      gained:count(list.filter(t=>t.gained)),gainedActive:count(list.filter(t=>t.gained&&t.visible)),
      gainedOrdinary:count(list.filter(t=>t.gained&&t.visible&&!t.stopped)),
      activation:group(t=>t.newUse),held:group(t=>t.held),alternative:group(t=>t.alternative),
      effect:group(t=>t.level!==0),positive:group(t=>t.level>0),negative:group(t=>t.level<0),
      distinctPrefix:group(t=>t.distinctPrefixes),oneWinner:group(t=>t.only),
      strict:group(t=>t.only&&t.gained),strictActive:group(t=>t.only&&t.gained&&t.visible),
      strictActiveOrdinary:group(t=>t.only&&t.gained&&t.visible&&!t.stopped),
      silentInActivity:group(t=>t.level!==0&&t.activity===0),
      allMoving:group(t=>t.level!==0&&t.activeAll),
      strictAllMoving:group(t=>t.only&&t.gained&&t.visible&&t.activeAll&&!t.stopped)};
  }
  const cohorts={all:()=>true,distinct:t=>t.distinct,
    unseenPairs:t=>t.distinct&&!t.known,repeat:t=>!t.distinct,bothClicks:t=>t.click&&!t.mixed,
    crossed:t=>t.mixed,directionsOrButton:t=>!t.click};
  const counts=Object.fromEntries(Object.entries(cohorts).map(([k,f])=>[k,report(cases.filter(f))]));
  const origins=library.map(({origin,formula,method},i)=>{
    const rows=cases.filter(t=>t.labels.includes(i+1));
    const tested=rows.filter(t=>t.complete);
    const separate=tested.filter(t=>t.distinct);
    const measure=visible=>visible.filter(t=>t.level!==0).length;
    return {index:i+1,origin,formula,method,available:rows.length,complete:tested.length,
      separate:separate.length,activity:tested.filter(t=>t.activity!==0).length,
      level:measure(tested),conditional:measure(separate),hidden:tested.filter(t=>t.level&&t.activity===0).length};
  });
  return {cases,summary:{scope:'Reuse of five-arm development tests, not new games. First operator is selected by a successful teaching trajectory. A title or a label is counted once per reported subset. The alternate preparation controls for equal action count. A label denotes exposure rather than causal necessity of the named code.',
    controls:data.proof,adjacent:past.summary.source,proof:digest(cases),counts,origins}};
}
if(import.meta.main){
  const data=analyze(read(evidence+'U240a-interactions.json.gz'),read('docs/unified/distillation/widening.json'),
    read(evidence+'U444b-preparations.json.gz'));
  save(evidence+'U444c-controls.json.gz',data);
  save(evidence+'U444c-controls.json',data.summary);
  console.log(JSON.stringify(data.summary.counts.distinct));
}
