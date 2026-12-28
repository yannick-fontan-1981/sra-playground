import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {Activations} from '../../src/gsa/factors/contact-phases.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {readDisplay,seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {equalFace} from '../../src/gsa/symbolic-transitions.mjs';
const data=evidence+'U213c-';
const question=d=>d?.modeling?.question?.calculation?.testContact;
const reversal=(x,y)=>unit[x].every((v,i)=>v===-unit[y][i]);

// The offline observer locates the public display and the support beneath
// the actor. No result of these probes is supplied to the autonomous run.
async function checkBranches(row,decisions){
  const h=dispatcher(row.seed),b=bench(h,row),rows=[];
  try{
    for(const [i,d]of decisions.entries()){
      const t=question(d);
      if(!t?.initial||t.phase!=='entry')continue;
      const step=i-1;
      const start=await b.prefix(step);
      const {m,read:initial}=readDisplay(start.frame);
      const point=initial.pos;
      const directions=start.availableActionIds.filter(d=>unit[d]?.some(x=>x!==0));
      for(const action of directions){
        const opposite=directions.find(d=>reversal(action,d));
        if(!opposite)continue;
        let s=start,prev=initial;
        const trace=[],book=new Activations();
        for(const a of [action,opposite,opposite,action,action]){
          if(!s.availableActionIds.includes(a))break;
          s=await b.call({action:a});
          if(s.levelsCompleted!==start.levelsCompleted)break;
          const next=seeBoard(m,s.frame);
          if(!next)break;
          const before=prev.pos===point,after=next.pos===point;
          const effect=!equalFace(prev.face,next.face);
          const question=book.ask({before,after});
          const ref=trace.length+1;
          const test=book.observe({before,after,effect,ref});
          const site=next.tiles[point];
          trace.push({a,before,after,effect,ref,question,test,hash:signature(s),
            ...site?.type==='tool'&&{support:digest(site)}});
          prev=next;
          if(ref===1&&after)break;
        }
        const cycles=[];
        for(let j=2;j<trace.length;j+=2){
          const c=book.cycle({start:j-1,arrival:j,end:j+1,
            initial:trace[j-2].support,exposed:trace[j].support});
          if(c)cycles.push(c);
        }
        rows.push({i,action,opposite,trace,cycles});
        const restored=await b.call({action:'reset'});
        assert.equal(signature(restored),signature(start));
        b.costs.reset++;
      }
      await b.advance(step);await b.advance(i);await b.advance(i+1);
    }
    return {source:row.audit,rows,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredreentries');
  const raw=read(join(dir,'LS19.json.gz'));
  const row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
  const records=await checkBranches(row,raw.receipt.unified.decisions);
  assert(records.rows.length);
  console.log(records.costs,records.rows.map(t=>[t.action,t.trace.length,t.cycles.length]));
  save(data+'repairs.json.gz',records);
}

export function reentryEvidence(){
  const panel=read(data+'paired.json.gz'),metadata=read(data+'paired.json');
  assert.equal(digest(panel),metadata.chain);
  const r=read(data+'repairs.json.gz');
  const reference=panel.find(t=>t.row.audit===r.source);
  for(const t of r.rows){
    assert(question(reference.decisions[t.i]).initial);
    assert.equal(reference.row.steps[t.i-1].level,reference.row.steps[t.i].level);
    assert.notEqual(reference.row.steps[t.i-2]?.level,reference.row.steps[t.i].level);
    const b=new Activations();
    for(const w of t.trace){
      assert.deepEqual(b.ask(w),w.question);
      assert.deepEqual(b.observe(w),w.test);
    }
    for(const v of t.cycles)assert.deepEqual(b.cycle({...v,
      initial:t.trace[v.start-1].support,exposed:t.trace[v.end-1].support}),v);
  }
  const uses=panel.map(t=>{
    assert.equal(t.row.hash,t.proof.hash);
    const asked=t.decisions.map(question).filter(Boolean);
    const answered=t.decisions.flatMap(d=>d.modelReceipt?.accord?.activation??[]);
    const complete=answered.filter(v=>v.cycle?.distinct);
    return {code:t.row.code,view:t.row.view,probes:asked.length,answers:answered.length,
      complete:complete.length,initial:answered.some(v=>v.initial&&v.effect),
      ambiguous:complete.filter(v=>v.cycle.live.length>1).length};
  });
  const cycles=r.rows.flatMap(t=>t.cycles);
  return {proof:metadata.chain,branches:digest(r),uses,costs:r.costs,
    directions:new Set(r.rows.map(t=>t.action)).size,tests:cycles.length,
    confirmed:cycles.filter(t=>t.distinct).length};
}
