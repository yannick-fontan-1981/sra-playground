// A single learned example, with independent grading of each new task.
// The test engine operates on ordered queues, constraints and capacities.
// The earlier input's objects, resources and actions are never transmitted.
import assert from 'node:assert/strict';
import {distill} from '../../src/gsa/factors/subdivision.mjs';
import {compose} from '../../src/gsa/factors/allocation.mjs';
import {grouped} from '../../src/gsa/factors/commitments.mjs';
import {indices,encoded} from '../../src/gsa/factors/collections.mjs';
import {stream} from './transfer-networks.mjs';
import {read,save,evidence,digest} from './harness.mjs';
function reorder(list,draw){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const j=draw(i+1);[a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
export function generate(seed,mode,size,supports){
  const draw=stream(seed);
  const p=supports??3+draw(3),n=size??2+draw(4);
  const [from,to,...aux]=reorder(indices(p),draw);
  const places=indices(p).map(()=>[]),capacity=Array(p).fill(n);
  const items=[],precedence=[];
  const blocks=mode==='anchored'||mode==='shared';
  const group=reorder(indices(n),draw);
  places[from]=group;
  for(const [rank,id]of group.entries()){
    items[id]={where:[to]};
    precedence[id]=group.slice(0,rank).filter(()=>mode!=='partial'||draw(4));
    if(mode==='rights'||mode==='shared')items[id].admissible=[from,to,...aux.filter(()=>draw(4))];
  }
  for(const j of aux){
    if(blocks&&draw(3)){
      const fixed=items.length;
      items.push({where:[j],admissible:[j]});
      places[j]=[fixed];
      precedence[fixed]=group.filter(()=>draw(2));
    }
    if(mode==='capacity'||mode==='shared')capacity[j]=places[j].length+draw(n);
  }
  return {spec:{items,precedence,capacity},places,from,to};
}
function apply(spec,state,i,j){
  const member=state[i]?.at(-1),on=state[j]?.at(-1);
  if(member==null||i===j||state[j].length>=spec.capacity[j])return;
  const allowed=spec.items[member].admissible;
  if(allowed&&!allowed.includes(j))return;
  if(on!=null&&spec.precedence[on].includes(member))return;
  return state.map((a,k)=>k===i?a.slice(0,-1):k===j?[...a,member]:a);
}

export function execute(task,moves){
  const {spec,places}=task,q=[places];
  for(const [i,j]of moves){
    const next=apply(spec,q.at(-1),i,j);
    assert(next);
    q.push(next);
  }
  assert(done(spec,q.at(-1)));
  return q;
}
const done=(spec,q)=>q.every((v,j)=>v.every(i=>spec.items[i].where.includes(j)));
export function distance({places,spec}){
  if(done(spec,places))return 0;
  const queue=[{q:places,n:0}],visited=new Set([encoded(places)]);
  const sites=indices(places.length);
  for(const {q,n}of queue){
    for(const a of sites)for(const b of sites){
      const z=apply(spec,q,a,b);
      if(!z)continue;
      if(done(spec,z))return n+1;
      const id=encoded(z);
      if(visited.has(id))continue;
      visited.add(id);queue.push({q:z,n:n+1});
    }
  }
  return null;
}
export function studyGroups(n=64,base=7348324){
  const teacher=generate(409,'ordered',2,3);
  const plan=compose(teacher.spec,teacher.places,10);
  const lessons=distill(execute(teacher,plan.moves)),rows=[];
  assert.equal(lessons.length,1);
  for(const mode of ['ordered','partial','rights','anchored','capacity','shared']){
    for(let i=0;i<n;i++){
      const task=generate(base+i,mode),{spec,places}=task;
      const flat=compose(spec,places,80,undefined,new Set(),30);
      const use=patterns=>grouped(spec,places,80,undefined,patterns);
      const predicted=use(lessons);
      const combined=grouped(spec,places,80,undefined,lessons,flat);
      const optimum=distance(task);
      for(const m of [flat,predicted,combined])if(m){
        execute(task,m.moves);
        assert(optimum!=null&&m.moves.length>=optimum);
      }
      assert(!flat||combined.moves.length<=flat.moves.length);
      const val=t=>t?.moves.length??null;
      rows.push({mode,i,size:places[task.from].length,sites:places.length,
        optimum,flat:val(flat),subdivision:val(predicted),combined:val(combined),
        ...predicted&&{stats:predicted.subdivision.stats,depth:predicted.subdivision.binding.depth}});
    }
  }
  const summarize=r=>{
    const count=fn=>r.filter(fn).length;
    return {cases:r.length,possible:count(t=>t.optimum!=null),
      flat:count(t=>t.flat!=null),alone:count(t=>t.subdivision!=null),combined:count(t=>t.combined!=null),
      gained:count(t=>t.flat==null&&t.combined!=null),lost:count(t=>t.flat!=null&&t.combined==null),
      optimal:count(t=>t.combined!=null&&t.combined===t.optimum),
      touches:count(t=>t.stats?.renamed),interrupted:count(t=>t.stats?.cut)};
  };
  const groups=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.mode)).map(([k,a])=>[k,summarize(a)]));
  return {rows,summary:{n,base,actions:plan.cost,lessons,groups,total:summarize(rows),proof:digest(rows)}};
}
if(import.meta.main){
  const mode=process.argv[2],fresh=process.argv[3]==='--validate';
  const {rows,summary}=fresh?studyGroups(256,8611360):studyGroups();
  const file=evidence+'U212b-groups'+(fresh?'-validation':'')+'.json';
  if(mode==='--write'){save(file,summary);save(file+'.gz',rows)}
  else{assert.equal(mode,'--check');assert.deepEqual(read(file),summary);assert.equal(digest(read(file+'.gz')),summary.proof)}
  console.log(JSON.stringify(summary.total));
}
