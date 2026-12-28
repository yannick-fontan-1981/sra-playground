import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {geometry} from './success-orders.mjs';
import {ordersOf} from '../../src/gsa/factors/reassignments.mjs';
import {trellises} from '../../src/gsa/factors/trellis.mjs';
import {opportunities} from '../../src/gsa/factors/contests.mjs';
const data=evidence+'U213r-';
const claim=d=>d?.modeling?.question?.inference;
const phase=d=>d?.modelReceipt?.inference?.phases;
const same=(a,b)=>digest(a)===digest(b);

// Estimate the individual effects from independent trials starting at
// the opening, then compose them at the pixel level in every order.
// A terminal frame may already show a new task. Require the assembled
// observation in the original film before that transition.
export async function checkGroups(row,decisions){
  const index=decisions.findIndex(d=>claim(d)?.reactionPlan?.groups>1);
  const {groups:n,markers}=claim(decisions[index]).reactionPlan;
  const {orders,cut}=ordersOf(n);assert(!cut);
  const h=dispatcher(row.seed),b=bench(h,row);
  try{
    const opening=await b.prefix(index),level=opening.levelsCompleted+1;
    const view=geometry(decisions[index].modeling.question,opening);
    const fields=trellises(view.scene(opening));
    const read=state=>fields.map(t=>t.sample(view.scene(state)));
    const mark=state=>read(state).map(t=>markers.map(([i,j])=>t[i][j]));
    const base=opening.frame.flat(),old=mark(opening),moves=[],witnesses=[],changes=[],controls=[];
    for(let i=index;i<index+n;i++){
      const {action,point}=row.steps[i],q=claim(decisions[i]),step={action,point};
      const j=q.reactionPlan.focus;
      assert(!moves[j]);moves[j]=step;
      const state=await b.call(step);
      assert.equal(state.levelsCompleted+1,level);
      const pixels=state.frame.flat().flatMap((x,k)=>x===base[k]?[]:[[k,x]]);
      const active=mark(state);
      changes[j]=pixels;
      const cells=opportunities(fields[j],q.gravity);
      const branch=await b.restore(index,state,false,true);
      assert.equal(signature(branch.state),signature(opening));
      witnesses.push({j,step,active,pixels:changes[j].length,after:signature(state),via:branch.restoration});
      for(const line of cells){
        if(line.includes(q.site))continue;
        const p=fields[j].items[line.at(-1)].p;
        const action=view.act({d:6,p});
        const test=await b.call(action),credit=test.levelsCompleted>=level;
        const outcome=credit?undefined:mark(test);
        const restored=await b.restore(index,test,credit,true);
        assert.equal(signature(restored.state),signature(opening));
        controls.push({j,action,outcome,after:signature(test),credit,unchanged:signature(test)===signature(opening),
          via:restored.restoration});
      }
    }
    const all=changes.flatMap(t=>t.map(([i])=>i));
    const overlap=all.length-new Set(all).size;
    const trials=[];
    for(const seq of orders){
      const combined=base.slice(),steps=[];
      for(const [k,j]of seq.entries()){
        for(const [pixel,value]of changes[j])combined[pixel]=value;
        const state=await b.call(moves[j]);
        const credit=state.levelsCompleted>=level;
        const expected=digest(combined);
        const final=same(state.frame.flat(),combined);
        const film=credit?state.frames.slice(0,-1):[];
        const observedAt=film.findIndex(t=>same(t.flat(),combined));
        steps.push({j,credit,expected,actual:signature(state),final,observedAt,confirmed:credit?observedAt>=0:final});
        if(credit&&k+1!==seq.length)break;
      }
      trials.push({seq,steps});
      if(seq!==orders.at(-1))await b.prefix(index);
    }
    return {audit:row.audit,index,base:digest(base),old,witnesses,controls,trials,overlap,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredhandoverchecks');
  const packet=read(join(dir,'CONN.json.gz'));
  const row=inspect(packet,read(join(dir,'panel.json.gz')).manifest);
  const p=await checkGroups(row,packet.receipt.unified.decisions);
  console.log(p.costs,p.trials.length,p.overlap,p.controls.length,p.controls.filter(t=>same(t.outcome,p.old)).length,
    p.trials.flatMap(t=>t.steps).filter(t=>t.confirmed).length);
  save(data+'repairs.json.gz',p);
}

export function replyEvidence(){
  const r=read(data+'paired.json'),p=read(data+'paired.json.gz'),paid=read(data+'repairs.json.gz');
  assert.equal(digest(p),r.chain);
  const views=p.map(t=>{
    assert.equal(t.row.hash,t.proof.hash);
    assert.equal(t.row.audit,digest(t.decisions));
    const active=t.row.policy===r.policies[1];
    let choices=0,forks=0,reuse=0,closed=0,local=0,continued=0,expanded=0;
    for(const [i,d] of t.decisions.entries()){
      const q=claim(d),plan=q.reactionPlan,actual=phase(d);
      if(!active){assert(!plan&&!actual);continue}
      assert(actual.status==='observed'&&actual.holds===q.ready);
      assert.equal(actual.last<t.row.steps[i].images,true);
      if(plan.reused)reuse++;
      if(actual.groups){
        const g=actual.groups;
        assert(g.consistent&&g.local&&g.stable.length===plan.groups-1&&g.focus===plan.focus);
        assert(actual.arrival<actual.indicator&&g.complete===q.terminal);
        assert.deepEqual(actual.previous,plan.prior);
        local++;
      }
      if(actual.holds){
        assert.equal(actual.order,'no visible reply');
        assert.equal(plan.variants.length,0);
        closed++;
      }else{
        assert(actual.arrival<actual.response);
        assert.equal(actual.order,'successive');
        assert.equal(actual.reply,d.modelReceipt.inference.observed.reply);
        const options=plan.variants;
        assert.deepEqual(options.map(x=>x.response),q.follow.replies.map(x=>x.i));
        choices+=options.length;
        if(new Set(options.map(t=>t.next)).size>1)forks++;
        expanded+=options.reduce((n,v)=>n+(v.expanded??0),0);
        const branch=options.find(v=>v.response===actual.reply);
        assert(branch&&!branch.defeated&&branch.next===actual.prepared);
        const next=claim(t.decisions[i+1]);
        assert(next.reactionPlan.reused&&next.site===branch.next);
        continued++;
      }
    }
    return {view:t.row.view,active,finished:t.row.won===t.row.levels,cpuUs:t.row.cpuUs,
      choices,forks,reuse,closed,local,continued,expanded};
  });
  const ref=p.find(t=>t.row.view==='native'&&t.row.audit===paid.audit);
  assert(ref);
  const n=paid.old.length;
  assert.equal(paid.overlap,0);
  assert.equal(paid.witnesses.length,n);
  for(const w of paid.witnesses){
    assert(!same(w.active[w.j],paid.old[w.j])&&w.pixels>0);
    assert(w.active.every((v,j)=>j===w.j||same(v,paid.old[j])));
    const k=ref.row.steps[paid.index+w.j];
    assert.deepEqual(w.step,{action:k.action,point:k.point});
  }
  assert.deepEqual(paid.trials.map(t=>t.seq),ordersOf(n).orders);
  for(const t of paid.trials){
    assert.deepEqual(t.steps.map(v=>v.j),t.seq);
    assert(t.steps.every((u,i)=>u.credit===(i===n-1)&&u.confirmed&&(u.credit?u.observedAt>=0:u.final)));
  }
  assert(paid.controls.every(t=>!t.credit&&same(t.outcome,paid.old)));
  return {chain:r.chain,views,paid:digest(paid),costs:paid.costs,orders:paid.trials.length,
    states:paid.trials.flatMap(t=>t.steps).length,controls:paid.controls.length,
    unchanged:paid.controls.filter(t=>t.unchanged).length};
}
