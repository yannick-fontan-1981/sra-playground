import assert from 'node:assert/strict';
import {baseline,digest,game,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {RecordedService} from '../../src/gsa/recorded-service.mjs';
import {act} from '../../src/gsa/law-program.mjs';
import {beginning,jointTick,nameOf} from '../../src/gsa/joint-tick.mjs';
import {chart} from '../../src/gsa/echo-plan.mjs';

const [code,file]=process.argv.slice(2);
const data=baseline.find(t=>t.code===code),host=dispatcher(data.seed);
const limits=game.get(code).budgets;
let ref=0;
const board=s=>({o:{observation_ref:'f'+ ++ref,frame_hash:digest(s.frame),levels_completed:s.levelsCompleted,
  available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},rows:s.frame,film:s.frames,left:200,
  inputs:[],canUndo:s.canUndo,canReset:true});
const compass=[1,2,3,4],inverse=[0,2,1,4,3];
function disappearance(g){
  if(!g.other)return;
  const a=beginning(g),queue=[{s:a,p:[]}],seen=new Set([nameOf(a)]);
  for(const {s,p}of queue)for(const d of compass){
    const e=jointTick(g,s,d);
    if(e.won||e.kind!=='tick')continue;
    if(e.lost){
      const back=inverse[d];
      return [...p,d,back,d,back,d,back,5];
    }
    const key=nameOf(e.s);
    if(!seen.has(key)){seen.add(key);queue.push({s:e.s,p:p.concat(d)})}
  }
}
function probes(g,path){
  const tests=[],all=path.map(t=>t.d);
  let last=0;
  for(const [i,e]of path.entries()){
    if(e.kind==='record'){
      tests.push({why:'omit',missing:all.slice(last,i),service:path[i-1].s.p,
        sequence:[...all.slice(0,last),...all.slice(i+1)]});
      last=i+1;
    }
    if(!e.jumps?.some(t=>t.id===-1))continue;
    const s=i?path[i-1].s:beginning(g);
    const blocked=compass.find(d=>jointTick(g,s,d).kind==='blocked');
    const detour=compass.find(d=>{
      const a=jointTick(g,s,d);
      return d!==e.d&&a.kind==='tick'&&jointTick(g,a.s,inverse[d]).s.p===s.p;
    });
    const prefix=all.slice(0,i),goal=e.s.p;
    if(blocked)tests.push({why:'one extra command',sequence:[...prefix,blocked,e.d],goal});
    if(detour)tests.push({why:'two extra movements',sequence:[...prefix,detour,inverse[detour],e.d],goal});
  }
  const loss=disappearance(g);
  if(loss)tests.push({why:'closure and reopening',sequence:loss});
  return tests;
}
async function run(){
  let initial=board(await host.send({type:'load',code,level:1}));
  const results=[];
  for(const [i,left]of limits.entries()){
    const fresh=()=>{
      const p=new RecordedService(new Knowledge());p.boundary();p.enter(initial);
      return p;
    };
    const m=fresh().world,g=m.g;
    const solve=options=>chart(g,m.state,left,options);
    const p=solve({}).path;
    const reduced=[{capacity:1},{capacity:g.hud.slots.length-1},{automatic:false}].map(options=>{
      const {path,cut,jobs,expanded}=solve(options);
      return {options,cut,jobs,expanded,length:path?.length??null};
    });
    const test=async probe=>{
      const lab=fresh(),events=[];
      let b=initial,won=false;
      for(const d of probe.sequence){
        const before=b,action=act(m.axes[d-1]??d),q=lab.issue(b,{action}),e=lab.world.test;
        b=board(await host.send({type:'action',actionId:m.axes[d-1]??d}));
        won=b.o.levels_completed>before.o.levels_completed;
        const ret=lab.observe(before,{action},b,won);
        const facts=q.questions.map((t,j)=>[t.relation,t.expected,ret.results[j].actual,ret.results[j].matched]);
        const bad=facts.filter(t=>t[3]!==true);
        events.push({d,kind:e.kind,after:b.o.frame_hash,won,loss:e.lost,via:e.jumps,facts});
        if(bad.length){
          console.log('divergence',i+1,probe.why,events.length,bad);
          break;
        }
        if(won)break;
      }
      const end=events.at(-1).facts.find(t=>t[0]==='active-position')[2];
      console.log(i+1,probe.why,events.length,won,end,probe.goal??'');
      if(probe.why==='solve'){
        assert(won);initial=b;
      }else{
        assert(!won);
        const reset=board(await host.send({type:'reset'}));
        assert.equal(initial.o.frame_hash,reset.o.frame_hash);assert.equal(initial.o.levels_completed,reset.o.levels_completed);
      }
      return {...probe,end,won,events};
    };
    const trials=[];
    for(const t of probes(g,p))trials.push(await test(t));
    const control=await test({why:'solve',sequence:p.map(t=>t.d)});
    results.push({trials,control,reduced});
  }
  save(file,{code,results});
}
try{await run()}finally{host.close()}
