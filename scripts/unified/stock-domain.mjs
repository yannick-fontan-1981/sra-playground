import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,save,digest} from './harness.mjs';
import {TypedAllocation} from '../../src/gsa/typed-allocation.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
import {transfer,opening,allocation,contexts} from '../../src/gsa/inventory-transactions.mjs';
const [code,file]=process.argv.slice(2);
const game=baseline.find(t=>t.code===code),host=dispatcher(game.seed);
const lab=new TypedAllocation(new Knowledge());

// Independent representation by occupied places, ordered stack, and
// remaining barriers and supplies. Keep the occurrence of a reusable
// tool after service, and clear the opened gate permanently.
function reference(g,s,d,gain){
  const stock=s.hand.slice(),floor=new Map(),doors=new Map(),supply=new Set();
  s.where.forEach((p,i)=>{if(p)floor.set(p,i)});
  g.doors.forEach((t,i)=>{if(!(s.open&(1<<i)))doors.set(t.k,t.mask)});
  g.stations.forEach((p,i)=>{if(!(s.used&(1<<i)))supply.add(p)});
  let at=s.at,reserve=s.energy-1,refused=false;
  if(d===5){
    if(floor.has(at)){
      if(stock.length<g.slots.length){
        stock.push(floor.get(at));floor.delete(at);
      }
    }else if(stock.length&&!g.targets.includes(at))floor.set(at,stock.pop());
  }else{
    const [x,y]=at.split(',').map(Number),p=g.pitch;
    const k=[[x,y-p],[x,y+p],[x-p,y],[x+p,y]][d-1].join();
    let permission=g.nodes.has(k);
    if(g.required.has(k)&&!stock.length){permission=false;refused=true}
    if(doors.has(k)){
      const candidates=stock.filter(t=>g.tools[t].mask===doors.get(k));
      permission=!!candidates.length;
      if(permission){
        doors.delete(k);
        if(!candidates.some(i=>g.tools[i].reusable))stock.splice(stock.indexOf(candidates[0]),1);
      }
    }
    if(permission){
      at=k;
      if(supply.delete(at))reserve+=gain;
    }
  }
  const won=g.targets.includes(at);
  const next={at,hand:stock,where:g.tools.map(()=>null),energy:reserve,open:0,used:0};
  for(const [k,i]of floor)next.where[i]=k;
  g.stations.forEach((p,i)=>{if(!supply.has(p))next.used+=2**i});
  g.doors.forEach((t,i)=>{if(!doors.has(t.k))next.open+=2**i});
  return {won,next,exhausted:!won&&!refused&&reserve<=0};
}
function domain(g,gain){
  const start=opening(g),q=[start],seen=new Set([contexts(start)]);
  let tested=0,finished=0,exhaustions=0,retained=0,highest=0,emptyContact;
  const witness=new Map([[start,[]]]);
  for(const s of q)for(const d of [1,2,3,4,5]){
    const e=transfer(g,s,d,gain),other=reference(g,s,d,gain);
    highest=Math.max(highest,s.energy);
    if(e.kind==='empty arrival'&&s.energy>1&&!emptyContact)
      emptyContact={reach:witness.get(s),refused:d};
    assert.equal(e.won,other.won);assert.equal(e.exhausted,other.exhausted);
    const v=e.beforeReset??e.s;
    assert.equal(v.energy,other.next.energy);assert.equal(contexts(v),contexts(other.next));
    tested++;
    if(e.won){finished++;continue}
    if(e.exhausted){exhaustions++;continue}
    if(e.kind==='unlock'&&e.s.hand.includes(e.id))retained++;
    const key=contexts(e.s);
    if(seen.has(key))continue;
    seen.add(key);q.push(e.s);witness.set(e.s,witness.get(s).concat(d));
  }
  function profile(opts){
    const z=allocation(g,start,Infinity,opts.boost??gain,opts);
    assert(!z.cut);return {states:z.states,minimum:z.path?.length??null};
  }
  return {states:seen.size,tested,finished,exhaustions,retained,highest,emptyContact,
    full:profile({}),noDrop:profile({deposit:false}),noRecharge:profile({boost:0})};
}
let ref=0;
const board=s=>({o:{observation_ref:'f'+ ++ref,frame_hash:digest(s.frame),levels_completed:s.levelsCompleted,
  available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},rows:s.frame,film:s.frames,left:100,
  inputs:[],canUndo:s.canUndo,canReset:true});
async function run(){
  const levels=[];
  let b=board(await host.send({type:'load',code,level:1}));
  for(let i=0;i<game.levels;i++){
    lab.boundary();
    const m=lab.enter(b),g=m.g,events=[];
    const first=b.o.frame_hash;
    let won=false;
    const step=async(d)=>{
      const action=act(m.axes[d-1]??d),before=b,q=lab.issue(b,{action});
      b=board(await host.send({type:'action',actionId:numberOf(action)}));
      won=b.o.levels_completed>before.o.levels_completed;
      const effect=lab.observe(before,{action},b,won);
      const facts=q.questions.map((t,i)=>[t.relation,t.expected,effect.results[i].actual,effect.results[i].matched]);
      const bad=facts.filter(t=>t[3]!==true&&t[0]!=='same-refill-amount');
      assert(!bad.length,JSON.stringify([i+1,events.length+1,m.test.kind,bad.slice(0,4)]));
      events.push({d,before:before.o.frame_hash,after:b.o.frame_hash,kind:m.test.kind,facts,won});
    };
    const wall=()=>[1,2,3,4].find(d=>!g.nodes.has(g.grid.get(m.state.at)[d]));
    const attempt=allocation(g,m.state,100,100).path;
    assert(attempt);
    for(let k=0;k<g.meter.shown;k++)await step(wall());
    assert.equal(b.o.frame_hash,first);
    const firstSupply=attempt.findIndex(t=>t.kind==='refill');
    if(firstSupply>=0){
      const gap=m.state.energy-1-firstSupply;
      for(let k=0;k<gap;k++)await step(wall());
      for(const t of attempt.slice(0,firstSupply+1))await step(t.d);
      assert.equal(m.state.energy,m.prior);
      await step(7);assert.equal(b.o.frame_hash,first);
    }
    const audit=domain(g,m.prior??0);
    if(audit.emptyContact){
      const {reach,refused}=audit.emptyContact;
      for(const d of reach)await step(d);
      for(let n=m.state.energy+1;n>0;n--)await step(refused);
      await step(7);assert.equal(b.o.frame_hash,first);
    }
    const path=allocation(g,m.state,100,m.prior??0).path;
    for(const e of path.slice(0,-1))await step(e.d);
    while(m.state.energy>1)await step(wall());
    await step(path.at(-1).d);
    assert(won);assert.equal(m.test.s.energy,0);
    console.log(i+1,audit.tested,audit.full.minimum,audit.noDrop.minimum,audit.noRecharge.minimum,
      firstSupply,m.prior,events.length);
    levels.push({audit,events,firstSupply,measured:firstSupply>=0?m.prior:null});
  }
  save(file,{code,levels});
}
try{await run()}finally{host.close()}
