// The test oracle below knows only the screen-fitted geometry. Its
// primitive command search never identifies interchangeable obstacles.
import assert from 'node:assert/strict';
import {save,game,baseline,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {ReservedDocking} from '../../src/gsa/reserved-docking.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {act,numberOf,click} from '../../src/gsa/law-program.mjs';
import {command,initial,route,translation} from '../../src/gsa/packing-system.mjs';

const [code,file]=process.argv.slice(2);
const h=dispatcher(baseline.find(t=>t.code===code).seed);
const limits=game.get(code).budgets;
function independent(g){
  const {blocks,domain,W,n}=g;
  assert(domain.length<=30);
  const bits=new Map(domain.map((v,i)=>[v,1<<i]));
  const packing=blocks.map(({profile},i)=>{
    const masks=new Map();
    for(const q of domain){
      const p=q-profile[0],required=profile.map(k=>p+k);
      if(required.every(k=>bits.has(k)&&(!i||!g.gate.has(k))))
        masks.set(p,required.reduce((mask,k)=>mask|bits.get(k),0));
    }
    return masks;
  });
  const options=[];
  const key=p=>p.reduce((id,x,i)=>id*32+domain.indexOf(x+blocks[i].profile[0]),0);
  for(const i of blocks.keys())for(const [dx,dy,d] of [[0,-1,1],[0,1,2],[-1,0,3],[1,0,4]]){
    options.push({i,d,k:(dx+W*dy)*n,dx,dy});
  }
  function* successors(p,verify){
    const masks=packing.map((a,i)=>a.get(p[i]));
    const all=masks.reduce((a,b)=>a|b,0);
    for(const {i,d,k}of options){
      const target=p[i]+k,mask=packing[i].get(target);
      const allowed=!!mask&&!(mask&(all^masks[i]));
      if(verify){
        const e=translation(g,p,i,d);
        assert.equal(e.allowed,allowed);
        assert(e.next.every((v,j)=>v===p[j]+(allowed&&i===j?k:0)));
      }
      if(!allowed)continue;
      const q=p.slice();q[i]=target;
      yield {i,d,q};
    }
  }
  const base=initial(g);
  function geometry(monotone){
    const from={p:base.p,depth:0},stack=[from],known=new Set([key(from.p)]);
    const distance=x=>Math.abs(x%W-g.goal%W)+Math.abs(Math.floor(x/W)-Math.floor(g.goal/W));
    let states=0,admitted=0,radius=Infinity;
    for(const {p,depth}of stack){
      if(depth>=radius)break;
      states++;
      for(const {q}of successors(p,!monotone)){
        if(monotone&&distance(q[0])>distance(p[0]))continue;
        admitted++;
        if(q[0]===g.goal){radius=depth+1;continue}
        const k=key(q);
        if(!known.has(k)){
          known.add(k);stack.push({p:q,depth:depth+1});
          if(stack.length>500000)return {cut:true,states,admitted};
        }
      }
    }
    return {states,tested:monotone?undefined:states*options.length,admitted,
      minimum:Number.isFinite(radius)?radius:null};
  }
  function primitive(avoidUp,budget){
    const queue=[{p:base.p,u:-1,depth:0}],seen=new Set(),choices=new Set();
    for(const s of queue){
      if(s.depth>=budget)break;
      const id=key(s.p),depth=s.depth+1;
      if(!choices.has(id)){
        choices.add(id);
        for(const i of blocks.keys())if(i!==s.u&&!seen.has(id*32+i)){
          seen.add(id*32+i);queue.push({p:s.p,u:i,depth});
        }
      }
      if(s.u===-1)continue;
      for(const {i,d,q}of successors(s.p,false)){
        if(i!==s.u||avoidUp&&!i&&d===1)continue;
        if(q[0]===g.goal)return {minimum:depth,discovered:seen.size};
        const k=key(q)*32+i;
        if(!seen.has(k)){seen.add(k);queue.push({p:q,u:i,depth})}
      }
    }
    return {minimum:null,discovered:seen.size};
  }
  return {geometry,primitive};
}
let seq=0;
const board=s=>({o:{observation_ref:'f'+ ++seq,frame_hash:digest(s.frame),levels_completed:s.levelsCompleted,
  available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},rows:s.frame,film:s.frames,left:100,
  inputs:[],canUndo:s.canUndo,canReset:true});
async function main(){
  const lab=new ReservedDocking(new Knowledge()),out=[];
  let b=board(await h.send({type:'load',code,level:1}));
  for(const [index,budget]of limits.entries()){
    lab.boundary();
    const m=lab.enter(b),{g}=m;
    const events=[],opening=b.o.frame_hash;
    let won=false;
    async function step(c){
      const before=b,id=numberOf(c),pre=lab.issue(b,{action:c});
      b=board(await h.send({type:'action',actionId:id,...(id===6?{data:c.data}:{})}));
      won=b.o.levels_completed>before.o.levels_completed;
      const ret=lab.observe(before,{action:c},b,won);
      const facts=ret.results.map((t,i)=>[t.relation,pre.questions[i].expected,t.actual,t.matched]);
      const raw=m.expected.raw;
      events.push({c,raw,facts,after:b.o.frame_hash,won});
      assert(facts.every(t=>t[3]),JSON.stringify([index,events.length,c,raw,facts.filter(t=>!t[3])]));
      return raw;
    }
    const check=independent(g),geometry=check.geometry(false),primitive=check.primitive(false,g.meter.length);
    const start=initial(g),path=route(g,start,budget);
    assert.equal(path.length,primitive.minimum);
    const ups=path.some(t=>!t.u&&t.d===1);
    const avoidUp=ups?check.primitive(true,g.meter.length):primitive;
    const monotone=check.geometry(true);
    const slack=g.meter.length-path.length;
    const trace={geometry,primitive,monotone,avoidUp,slack,events};
    // Test an entire selection wheel twice. A new ordering may be
    // ambiguous on the first turn, but must predict the second exactly.
    for(let i=0;i<=2*g.blocks.length;i++){
      await step(act(5));
      if(i>g.blocks.length)assert.equal(m.expected.selection.length,1);
    }
    await step(act(7));assert.equal(b.o.frame_hash,opening);
    if(slack<2){
      for(const t of path.slice(0,2))await step(command(m,t));
      const back=[0,2,1,4,3][path[1].d];
      await step(act(m.axes[back-1]));
      assert.deepEqual(m.state.p,start.p);
      const minimum=route(g,{...m.state,left:g.meter.length},g.meter.length).length;
      trace.roundTrip={remaining:m.state.left,minimum,selected:m.state.u};
      assert(!route(g,m.state,g.meter.length));
      const decision=lab.propose(b);
      assert.equal(numberOf(decision.command),7);
      await step(decision.command);
    }
    for(let i=0;i<=slack;i++)await step(act(m.axes[0]));
    for(const t of path.slice(0,-1))await step(command(m,t));
    assert.equal(events.at(-1).raw,'exhausted');assert.equal(b.o.frame_hash,opening);
    for(let i=0;i<slack;i++)await step(click(m.point([0,0])));
    for(const t of path)await step(command(m,t));
    assert(won);assert.equal(m.expected.left,0);
    out.push(trace);
    console.log(index+1,geometry,monotone,primitive,avoidUp,trace.roundTrip??'',events.length);
  }
  save(file,{code,out});
}
try{await main()}finally{h.close()}
