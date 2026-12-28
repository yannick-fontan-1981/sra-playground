import assert from 'node:assert/strict';
import test from 'node:test';
import {recipients,grouped} from '../../src/gsa/factors/commitments.mjs';
import {fragments,distill} from '../../src/gsa/factors/subdivision.mjs';
import {compose,transfer,complete} from '../../src/gsa/factors/allocation.mjs';
import {transition,target,compareSettlement} from '../../src/gsa/factors/setting-pairs.mjs';
import {program,settingPrice} from '../../src/gsa/factors/setting-plans.mjs';
import {priceHandovers} from '../../src/gsa/factors/reassignments.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const setup=goals=>({items:goals.map(x=>({where:[x]})),capacity:[3,3,2,1]});
const storage=[[0,1],[2],[],[]],wanted=setup([2,1,0]);
test('W064 M · reserving the last item leaves the opening intact and pays the first selection exactly once',()=>{
  const s=structuredClone(storage);
  const quote=recipients(wanted,s,0,15);
  assert.equal(quote.item,1);
  assert.equal(quote.best.moves[0][0],0);
  assert.equal(quote.best.cost,quote.best.moves.length*2-1);
  assert.deepEqual(s,storage);
  assert(!recipients(wanted,s,3,10));
  assert(!recipients(wanted,s,0,0));
  assert(!recipients(wanted,s,0,6).best);
});
test('W064 P · keep the sender fixed while refusing one destination or all of them',()=>{
  const original=recipients(wanted,storage,0,15);
  const second=recipients(wanted,storage,0,15,{avoid:new Set([3])});
  assert.equal(original.best.moves[0][1],3);
  assert.equal(second.best.moves[0][1],2);
  assert.equal(second.item,original.item);
  assert(!recipients(wanted,storage,0,15,{avoid:new Set([1,2,3])}).best);
  assert.equal(recipients(wanted,storage,0,15,{limit:1}).cut,true);
});
test('W065 M · two equally empty slots can impose different extraction costs',()=>{
  const {trials}=recipients(wanted,storage,0,15);
  const empty=trials.filter(t=>!t.stock);
  assert.deepEqual(empty.map(t=>t.need),[3,3]);
  assert.deepEqual(empty.map(t=>t.cost),[9,7]);
  assert(empty.every(t=>t.reopen>=0));
});
test('W065 P · simulate the actual release and final allocation, then reduce the remaining budget',()=>{
  const best=recipients(wanted,storage,0,7).best;
  assert.equal(best.cost,7);
  const history=[storage];
  for(const leg of best.moves)history.push(transfer(wanted,history.at(-1),...leg));
  assert(!complete(wanted,history[1]));
  assert(complete(wanted,history.at(-1)));
  assert.deepEqual(history.at(-1)[3],[]);
  assert(!recipients(wanted,storage,0,6).best);
});
const sequence=[[[3],[0,1],[],[],[]],[[],[0,1],[],[],[3]],[[],[0],[1],[],[3]],
  [[],[],[1],[0],[3]],[[],[],[],[0,1],[3]],[[3],[],[],[0,1],[]]];
test('W066 M · infer an inner procedure when an unrelated job surrounds the changed group',()=>{
  assert.deepEqual(distill(sequence),[]);
  const result=fragments(sequence);
  assert.equal(result.parts.length,1);
  assert.equal(result.parts[0].begin,1);
  assert.equal(result.parts[0].end,4);
  assert.deepEqual(result.parts[0].rule,distill(sequence.slice(1,5))[0]);
  const omitted=sequence.slice(1,4).concat([[[3],[],[],[0,1],[]]]);
  assert(!fragments([sequence[0],...omitted]).parts.length);
  assert(fragments(sequence,{limit:1}).cut);
});
test('W066 P · fresh roles for nested subsets require enough interchangeable supports at every depth',()=>{
  const rules=fragments(sequence).parts.map(r=>r.rule);
  const spec={items:[0,1,2].map(()=>({where:[2]})),capacity:[3,3,3],precedence:[[],[0],[0,1]]};
  const open=[[],[0,1,2],[]];
  const pass=grouped(spec,open,14,undefined,rules);
  assert.equal(pass.moves.length,7);
  assert(complete(spec,pass.moves.reduce((q,m)=>transfer(spec,q,...m),open)));
  assert(!grouped({...spec,capacity:[0,3,3]},open,16,undefined,rules));
  assert(!grouped(spec,open,13,undefined,rules));
});
test('reprice the fixed first selection independently with an exhaustive breadth first search',()=>{
  let compared=0;
  for(let k=0;k<64;k++)for(const focus of [0,1]){
    const spec=setup([k%4,Math.floor(k/4)%4,Math.floor(k/16)]);
    if(complete(spec,storage))continue;
    const plain=compose(spec,storage,11,focus);
    const report=recipients(spec,storage,focus,11,{limit:12000});
    assert(!report.cut);
    assert.equal(report.best?.cost,plain?.cost);
    compared++;
  }
  assert.equal(compared,126);
});
const adapt={at:5,kind:'convert',item:12,yields:4,sign:7};
const carry={at:5,kind:'carry',dest:2,sign:8};
const ship={...carry,item:4};
const consume={at:2,kind:'use',item:4,sign:1};
const m={sites:[5,2],capacity:[1,1],outputs:[adapt,carry,consume,{...carry,at:2,dest:5}]};
const control={item:12,inputs:[{ink:12},{ink:4}],marks:[{row:7},{row:8,args:[{ink:2}]}]};
const initial={places:[5],bags:[[12],[]]};
const hold=c=>c.kind==='carry'?2:0;
test('W138 M · satisfy a use constraint by transforming a source or by assigning one already qualified',()=>{
  const a=program(m,initial,[control]);
  assert.deepEqual(a.path,[[adapt],[ship],[consume]]);
  const other=program(m,{places:[5],bags:[[4],[]]},[control]);
  assert.deepEqual(other.path,[[ship],[consume]]);
  assert(!program({...m,outputs:[carry,consume]},initial,[control]));
});
test('W138 P · a convenient conversion can lose to another route once the delivery time changes',()=>{
  const second={at:2,kind:'convert',item:12,yields:4,sign:9};
  const model={...m,outputs:[...m.outputs,second]};
  const delay=c=>c.sign===7?3:0;
  const a=program(model,initial,[control],{deliveryLag:delay,rounds:4});
  assert.equal(a.path[0][0].kind,'carry');
  assert.equal(a.path[1][0].sign,9);
  assert.equal(a.depth,3);
  assert(!program(m,initial,[control],{deliveryLag:delay,rounds:4}));
});

test('W139 M · release storage before delivery and prohibit spending the incoming resource until the next opening',()=>{
  const start={places:[5],bags:[[4],[]]};
  const pending=transition(m,start,[ship],[],hold).state;
  assert.deepEqual(pending.bags,[[],[]]);
  assert(!target(pending));
  assert(!transition(m,pending,[consume]));
  const tick=transition(m,pending,[null]).state;
  assert.equal(tick.pending[0].left,1);
  assert(!transition(m,tick,[consume]));
  const due=transition(m,tick,[null]).state;
  assert.deepEqual(due.bags,[[],[4]]);
  assert(target(transition(m,due,[consume]).state));
  assert(!transition(m,start,[ship],[],()=>-1));
});
test('W139 P · compare the observable part of the two delivery laws and the budgets needed for each',()=>{
  const now=transition(m,initial,[adapt]).state;
  const after=transition(m,now,[ship]).state;
  const delayed=compareSettlement(m,now,[ship],[],after,{places:[2],bags:[[],[]]});
  assert.equal(delayed.ordinary,false);
  assert.equal(delayed.alternatives.length,1);
  assert.equal(delayed.alternatives[0].agrees,true);
  const ordinary=compareSettlement(m,now,[ship],[],after,after);
  assert(ordinary.ordinary&&!ordinary.alternatives[0].agrees);
  assert(!program(m,initial,[control],{deliveryLag:hold,rounds:4}));
  const p=program(m,initial,[control],{deliveryLag:hold,rounds:5});
  assert.deepEqual(p.path,[[adapt],[ship],[null],[null],[consume]]);
});
const direct={...consume,at:5},remote={...consume,item:9,sign:3};
const two={...m,capacity:[1,2],outputs:[...m.outputs,direct,remote]};
const opening={places:[5],bags:[[4],[9]]};
const canUse={...control,item:4,marks:[...control.marks,{row:1}]};
test('W140 M · consuming the available product removes the means to reach a second service',()=>{
  const accepted=transition(two,opening,[direct]);
  assert.deepEqual(accepted.state.bags,[[],[9]]);
  assert(!transition(two,accepted.state,[ship]));
  assert(!program(two,accepted.state,[canUse]));
  const reserved=transition(two,opening,[ship]);
  assert.deepEqual(reserved.state.bags,[[],[4,9]]);
  assert(transition(two,reserved.state,[remote]));
});
test('W140 P · retain the product until after its instrumental use and reject a shortcut when storage is full',()=>{
  const plan=program(two,opening,[canUse]);
  assert.equal(plan.depth,3);
  assert.deepEqual(plan.path[0],[ship]);
  const result=plan.path.reduce((s,row)=>transition(two,s,row).state,opening);
  assert(target(result));
  assert(!program({...two,capacity:[1,1]},opening,[canUse]));
  assert(!program(two,opening,[canUse],{rounds:2}));
});
const jobs=[[adapt,null],[null,ship],[consume,null]];
const labor={
  opening:{places:[5,5],bags:[[12],[]]},
  advance:(s,row)=>transition(m,s,row)?.state,
  equivalent:(a,b)=>JSON.stringify(a.bags)===JSON.stringify(b.bags)&&
    String(a.places.slice().sort())===String(b.places.slice().sort()),
  complete:target,
  cost:(last,row)=>settingPrice([control,control],last,row)
};
test('W141 M · the same stock can be reached with another residual placement of the performer',()=>{
  const s=transition(m,labor.opening,jobs[0]).state;
  const left=transition(m,s,[ship,null]).state,right=transition(m,s,[null,ship]).state;
  assert.deepEqual(left.bags,right.bags);
  assert.notDeepEqual(left.places,right.places);
  assert(transition(m,left,[consume,null]));
  assert(!transition(m,right,[consume,null]));
});
test('W141 P · reassign at a later boundary, charge the whole schedule and decline an interrupted search',()=>{
  const base=[jobs[0],jobs[1],[null,consume]];
  const result=priceHandovers(base,labor);
  assert(result.changed&&result.price<result.original);
  assert.notDeepEqual(result.path,base);
  const active=result.path[0].findIndex(Boolean);
  assert.deepEqual(result.path.map(t=>t[active]),[adapt,ship,consume]);
  const restricted=priceHandovers(base,{...labor,
    cost:(last,row)=>settingPrice([control,{...control,inputs:[{ink:4}]}],last,row)});
  assert.deepEqual(restricted.path,[[adapt,null],[ship,null],[consume,null]]);
  assert(target(result.path.reduce(labor.advance,labor.opening)));
  const short=priceHandovers(base,{...labor,limit:1});
  assert(short.cut&&!short.changed);
  assert.deepEqual(short.path,base);
  assert(!priceHandovers(jobs,labor));
});
test('every feasible reassignment has the estimated minimum over independent per-round permutations',()=>{
  const reference=[jobs[0],jobs[1],[null,consume]];
  for(const first of [0,1])for(const next of [0,1,2,4])for(const last of [0,1,3]){
    const weights=[first,next,last],cost=(before,row,i)=>row[1]?weights[i]:1;
    const trial=priceHandovers(reference,{...labor,cost});
    let min=Infinity;
    for(let k=0;k<8;k++){
      let s=labor.opening,p=0;
      for(const [i,row]of reference.entries()){
        const batch=k&(1<<i)?row.slice().reverse():row;
        p+=cost(undefined,batch,i);
        s=labor.advance(s,batch);
        if(!s)break;
      }
      if(s&&target(s))min=Math.min(min,p);
    }
    assert.equal(trial.price,min);
  }
});
test('the scheduling overlay can be removed independently',()=>{
  assert.deepEqual(configuration('factoredreservationswithoutreservations'),configuration('factoredprecursors'));
});
