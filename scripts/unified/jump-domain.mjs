import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save,game} from './harness.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {DeliberateJumps} from '../../src/gsa/deliberate-jumps.mjs';
import {click} from '../../src/gsa/law-program.mjs';
import {indexJumps} from '../../src/gsa/jump-atlas.mjs';
import {predict,tests,visibleReturn} from '../../src/gsa/jump-projection.mjs';

const [code,file]=process.argv.slice(2),g=baseline.find(t=>t.code===code);
const h=dispatcher(g.seed),limits=game.get(code).budgets;
const lab=new DeliberateJumps(new Knowledge());
let ref=0;
const board=(s,left)=>({o:{revision:++ref,observation_ref:'trial/'+ref,frame_hash:digest(s.frame),
  levels_completed:s.levelsCompleted,state:s.state,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},
  rows:s.frame,film:s.frames,left,inputs:[],canUndo:s.canUndo,canReset:true});
const go=data=>h.send({type:'action',actionId:6,data});
const load=l=>h.send({type:'load',code,level:l});
const eq=(p,q)=>String(p)===String(q);

// Separate incidence test on the visible rectangle, with independently
// computed state updates. The only parameters are learned by the active
// pilot using public displays. No replay path specifies a transition.
function relation(scene,role){
  const {offset,sites,gates,switches,goal}=scene;
  const x=sites.map(t=>t[0]),y=sites.map(t=>t[1]),p=offset[0],cells=[];
  for(let i=Math.min(...x);i<=Math.max(...x);i+=p)
    for(let j=Math.min(...y);j<=Math.max(...y);j+=p)cells.push([i,j]);
  const available=new Set(sites.map(String));
  function apply(s,d){
    if(!available.has(String(d))||s.spent.includes(String(d))||eq(d,goal)&&s.left.length)return;
    const u=Math.abs(d[0]-s.at[0]),v=Math.abs(d[1]-s.at[1]);
    if(u+v!==offset[0]+offset[1]||u*v!==offset[0]*offset[1])return;
    const gate=gates.find(t=>eq(d,t.point));
    if(gate&&gate.open===s.flipped)return;
    const next=structuredClone(s);
    if(role.limited.some(q=>eq(q,s.at)))next.spent.push(String(s.at));
    next.spent.sort();
    if(next.left.includes(String(d)))next.left.splice(next.left.indexOf(String(d)),1);
    if(role.toggle&&switches.some(q=>eq(q,d)))next.flipped=!s.flipped;
    const pair=role.pairs.find(g=>g.some(q=>eq(q,d)));
    next.at=pair?pair.find(q=>!eq(d,q)):d;
    return next;
  }
  return {cells,apply};
}
function path(t){
  const out=[];
  for(;t.prev;t=t.prev)out.push(t.d);
  return out.reverse();
}
function catalogue(m,t,budget){
  const atlas=indexJumps(t.model),{cells,apply}=relation(m.world.scene,t.role);
  assert(!atlas.cut);
  let layer=new Map([[atlas.opening.id,{n:atlas.opening}]]),total=0,admitted=0,refused=0,visits=0;
  const verified=new Set(),witness={},counts=[];
  for(let step=1;step<=budget;step++){
    const next=new Map(),prior=admitted;
    for(const e of layer.values()){
      const n=e.n;
      if(!verified.has(n.id)){
        verified.add(n.id);
        for(const d of cells){
          const expected=apply(n.s,d),actual=t.model.step(n.s,d)??undefined;
          assert.deepEqual(actual,expected);
          visits++;
        }
      }
      total++;admitted+=n.edges.length;refused+=cells.length-n.edges.length;
      for(const {q,d}of n.edges){
        const child={prev:e,n:q,d};
        if(t.model.won(q.s)){
          if(step===budget)witness.last??=path(child);
        }else if(step===budget)witness.exhausted??=path(child);
        else if(!q.edges.length)witness.trapped??=path(child);
        else if(!next.has(q.id))next.set(q.id,child);
      }
    }
    counts.push([layer.size,admitted-prior]);
    layer=next;
  }
  const {pairs,limited}=t.role;
  const excluded={};
  for(const [name,avoid] of Object.entries({transfer:pairs.flat(),singleUse:limited,inversion:m.world.scene.switches})){
    if(!avoid.length)continue;
    const q=indexJumps(t.model,{avoid});
    assert(!q.cut);
    const route=q.route(t.model.initial);
    excluded[name]={cost:route?.length??null,states:q.nodes.length};
    if(route&&route.length<=budget)witness[name]=route.map(t=>t.entered);
  }
  return {budget,total,admitted,refused,visits,distinct:verified.size,physical:atlas.nodes.length,
    possible:atlas.soluble,minimum:atlas.opening.distance,counts,excluded,witness};
}

async function run(){
  let r=await load(1);
  const discovered=[];
  for(let l=1;l<=g.levels;l++){
    lab.boundary();
    let b=board(r,limits[l-1]),won=false;
    const record=[];
    while(b.left>0){
      const chosen=lab.propose(b),action=chosen.command;
      lab.issue(b,{action},chosen);
      r=await go(action.data);
      const a=board(r,b.left-1);
      won=a.o.levels_completed>b.o.levels_completed;
      const result=lab.observe(b,{action},a,won,chosen);
      assert(result.matched);
      record.push({before:b.o.frame_hash,after:a.o.frame_hash,action});
      if(won)break;
      b=a;
    }
    assert(won);
    const m=lab.world;
    assert.equal(m.live.length,1);
    assert.equal(m.bounds.low,m.bounds.high);
    discovered.push({l,record,m,t:m.live[0]});
  }
  const levels=[];
  for(const {l,record,m,t}of discovered){
    const stats=catalogue(m,t,m.bounds.high);
    const checks={};
    for(const [kind,route] of Object.entries(stats.witness)){
      let start=await load(1);
      for(const earlier of discovered.slice(0,l-1))for(const step of earlier.record){
        start=await go(step.action.data);
        assert.equal(digest(start.frame),step.after);
      }
      assert.equal(digest(start.frame),record[0].before);
      const test={...t,state:t.model.initial};
      const model={...m,live:[test],shown:m.meter.width,elapsed:0};
      const steps=[];
      for(const d of route){
        const c=click(m.point(d)),z=predict(model,test,c);
        const r=await go(c.data),a=board(r,route.length-steps.length-1);
        const credit=r.levelsCompleted>start.levelsCompleted;
        const seen=visibleReturn(model,c,a,credit);
        const facts=tests(model,z).map(q=>{
          const actual=q.read(seen,a,credit);
          assert(actual!=null,kind+'/'+l+'/'+steps.length+'/'+q.relation);
          if(q.compare)assert(q.compare(actual,q.expect),kind+'/'+l+'/'+steps.length+'/'+q.relation);
          else assert.deepEqual(actual,q.expect,kind+'/'+l+'/'+steps.length+'/'+q.relation);
          return [q.relation,q.expect,actual];
        });
        steps.push({d,actual:seen.raw,facts,after:a.o.frame_hash});
        test.state=z.s;model.elapsed++;model.shown=seen.current;
      }
      if(['trapped','exhausted'].includes(kind)){
        assert.equal(steps.at(-1).actual,'restored');
        assert.equal(steps.at(-1).after,record[0].before);
      }else assert.equal(steps.at(-1).actual,'credit');
      checks[kind]=steps;
    }
    levels.push({l,record,stats,checks});
    console.log(l,stats.budget,stats.total,stats.admitted,stats.refused,stats.visits,stats.minimum,
      Object.entries(checks).map(([k,v])=>k+'/'+v.length).join());
  }
  return levels;
}
try{save(file,{code,levels:await run()})}finally{h.close()}
