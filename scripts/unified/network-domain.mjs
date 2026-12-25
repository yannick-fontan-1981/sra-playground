// Off-score. Acquire both directions of each rewrite through real
// interventions. Compare the deployed operator to a separate transition
// relation over sets of loci (no directional lookup table of partners).
import assert from 'node:assert/strict';
import {baseline,digest,game,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {MutablePassages} from '../../src/gsa/mutable-passages.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {cross,start,compass,pathToAccess} from '../../src/gsa/network-reach.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
const [code,file]=process.argv.slice(2);
const seed=baseline.find(t=>t.code===code).seed,host=dispatcher(seed);
const limits=game.get(code).budgets;
const key=s=>[s.at,s.facing,s.seen,s.net.name].join('/');
function seek(m,s,predicate){
  const seen=new Set([key(s)]),queue=[{s,path:[]}];
  for(const u of queue)for(const d of compass){
    const e=cross(m,u.s,d),path=u.path.concat(d);
    if(predicate(e,u.s))return path;
    if(e.why||e.won||!e.s.net||seen.has(key(e.s)))continue;
    seen.add(key(e.s));queue.push({s:e.s,path});
  }
}
function independent(m,s,d){
  const {g}=m,delta=[0,-g.w,g.w,-1,1],a=s.net;
  const entry=s.at+delta[d],visits=new Set(g.ends.filter((_,i)=>s.seen&(1<<i)));
  let facing=d,at=entry;
  const reject=()=>({s,won:false});
  if(g.ends.includes(entry)){
    const sig=a.motifs[g.ends.indexOf(entry)];
    const matches=g.ends.filter((v,i)=>v!==entry&&a.motifs[i]===sig);
    if(matches.length!==1)return reject();
    const via=matches[0];
    facing=a.sides[g.ends.indexOf(via)];
    at=via+delta[facing];
    visits.add(entry);visits.add(via);
  }
  if(!g.walk.has(at))return reject();
  const net=g.switches.includes(at)?m.rewrites.get(a.name):a;
  assert(net);
  const won=at===g.goal;
  if(won&&(!net.active||visits.size<g.ends.length))return reject();
  const seen=g.ends.reduceRight((v,p)=>2*v+Number(visits.has(p)),0);
  return {s:{at,facing,seen,net},won};
}
function audit(m){
  const initial=start(m.g),all=[initial],records=new Map([[key(initial),[]]]),success=[],counts={};
  for(const s of all)for(const d of compass){
    const other=independent(m,s,d),e=cross(m,s,d);
    assert.equal(key(other.s),key(e.s));assert.equal(other.won,e.won);
    const tag=e.why??(e.change?'switch':e.won?'win':e.links.length?e.earned?'earn':'reuse':'move');
    counts[tag]=(counts[tag]??0)+1;
    const dest=key(e.s);
    if(!records.has(dest))records.set(dest,[]);
    records.get(dest).push(key(s));
    if(e.won)success.push(dest);
    else if(records.get(dest).length===1&&dest!==key(initial))all.push(e.s);
  }
  const queue=[...new Set(success)],distance=new Map(queue.map(id=>[id,0]));
  for(const id of queue)for(const p of records.get(id))if(!distance.has(p)){
    distance.set(p,distance.get(id)+1);queue.push(p);
  }
  const minimum=distance.get(key(initial));
  assert.equal(pathToAccess({...m,state:initial},Infinity)?.chain.length,minimum);
  return {states:all.length,tested:all.length*4,dead:all.filter(s=>!distance.has(key(s))).length,
    minimum,counts,versions:m.versions.size};
}
let ref=0;
const board=(s,left)=>({o:{observation_ref:'f'+ ++ref,frame_hash:digest(s.frame),levels_completed:s.levelsCompleted,
  available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},rows:s.frame,film:s.frames,
  left,inputs:[],canUndo:s.canUndo,canReset:true});
async function run(restart,explore){
  const lab=new MutablePassages(new Knowledge());
  let b=board(await host.send({type:'load',code,level:1}),limits[0]);
  if(restart)b=board(await host.send({type:'restart'}),limits[0]);
  const levels=[];
  for(const [n,left] of limits.entries()){
    lab.boundary();b.left=left;
    const m=lab.enter(b);assert(m);
    const opening=b.o.frame_hash,events=[];
    const reset=async()=>{
      b=board(await host.send({type:'reset'}),left);
      assert.equal(b.o.frame_hash,opening);
      lab.resume(b,true,{host:'reset'});
      assert(lab.world===m);
      events.push({action:'reset',restored:opening,retained:m.rewrites.size});
    };
    let won=false;
    async function step(action,plan){
      const before=b,qs=lab.issue(b,{action},plan);
      const r=await host.send({type:'action',actionId:numberOf(action)});
      b=board(r,b.left-1);won=b.o.levels_completed>before.o.levels_completed;
      const q=lab.observe(before,{action},b,won,plan);
      const checks=q.results.map((v,i)=>[v.relation,qs.questions[i].expected,v.actual,v.matched]);
      events.push({action:numberOf(action),before:before.o.frame_hash,after:b.o.frame_hash,
        checks,change:m.test.change,earned:m.test.earned,why:m.test.why,won});
      assert(checks.every(t=>t[3]),JSON.stringify([n+1,events.length,checks.filter(t=>!t[3])]));
    }
    if(explore&&m.g.switches.length){
      for(let k=0;k<2;k++){
        const trial=seek(m,m.state,e=>e.change);
        assert(trial);
        for(const d of trial)await step(act(m.axes[d-1]));
      }
      assert.equal(m.state.net.name,m.g.initial.name);
      await reset();
      for(const test of [e=>e.why==='unpaired',e=>e.change&&e.s.seen===(1<<m.g.ends.length)-1,
        (e,s)=>e.why==='closed receiver'&&!s.net.active&&s.seen===(1<<m.g.ends.length)-1]){
        const trial=seek(m,m.state,test);
        if(!trial)continue;
        for(const d of trial)await step(act(m.axes[d-1]));
        await reset();
      }
    }
    const domain=explore?audit(m):null,first=events.length;
    while(!won&&b.left>0){
      const p=lab.propose(b);assert(p);await step(p.command,p);
    }
    assert(won);
    levels.push({opening,events,domain,first,length:events.length-first});
    console.log(restart,n+1,domain?.states,domain?.dead,first,events.length-first);
  }
  return levels;
}
try{
  const normal=await run(false,true),restart=await run(true,false);
  save(file,{code,normal,restart,changed:restart.map((t,i)=>t.opening!==normal[i].opening)});
}finally{host.close()}
