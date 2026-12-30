// The examiner supplies a challenge from the admitted trajectories.
// A successful intervention belongs to that challenge alone.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {runPath} from './branch-tests.mjs';
import {read,save,evidence,digest,game,sum} from './harness.mjs';
import {shortlist} from './own-preparations.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
const act=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const send=c=>({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});

export function schedule(prior,depth){
  assert(Number.isInteger(depth)&&depth>0);
  const tasks=new Map();
  for(const {level,branches}of prior.chunks){
    const useful=branches.filter(b=>!b.omitted);
    if(!useful.length)continue;
    const q=useful.find(b=>b.plan.length>=depth)??useful.at(-1);
    assert(!tasks.has(q.i));
    tasks.set(q.i,{level,plan:q.plan});
  }
  return tasks;
}
export function choices(s,menu,history,reference){
  const options=shortlist(s,menu,history);
  const index=options.findIndex(t=>sameCommand(t,reference));
  return {options,index};
}
export function offer(rows,tasks){
  const m=new CreditedRelations(),out=new Map();
  let s=scan(rows[0].view);
  for(const [i,t]of rows.entries()){
    const c=act(t),q=tasks.get(i);
    if(q){
      assert(!t.credit);
      const {options,index}=choices(s,t.menu,m,c);
      out.set(i,{options,index,task:q});
    }
    const n=rows[i+1]&&scan(rows[i+1].view);
    if(!Number.isInteger(c.d)||c.d<1||c.d>6)m.restart();
    else m.advance(s,c,n,t.credit);
    s=n;
  }
  return out;
}
const condensed=(s,credit,j)=>({
  state:s.state,completed:s.levelsCompleted,
  image:digest(s.frame),...!credit&&!j&&{frame:s.frame}
});
export async function attempt({row,i,step,branch,state},request){
  const {options,index,task:{level,plan}}=request;
  assert.equal(level,step.level);
  const continuation=plan.map(k=>act(row.steps[k]));
  const commands=continuation.map(send),source=act(step);
  const used=row.steps.slice(0,i).filter(t=>t.level===level).length;
  assert(used+1+plan.length<=game.get(row.code).budgets[level-1]);
  assert.equal(index,options.findIndex(t=>sameCommand(t,source)));
  const items=[];
  const tests=index>=0?options:options.concat([source]);
  for(const [j,c]of tests.entries()){
    assert(state.availableActionIds.includes(c.d));
    const todo=[send(c),...commands];
    const {history,restored}=await branch(todo,condensed,(_,k,s)=>
      s.state!=='NOT_FINISHED'||(k<todo.length&&!s.availableActionIds.includes(todo[k].action)));
    assert.equal(restored,history[0].before);
    for(let k=1;k<history.length;k++)assert.equal(history[k-1].after,history[k].before);
    const win=history.at(-1).credited,early=win&&history.length<todo.length;
    const teacher=sameCommand(c,source);
    if(teacher){
      assert(win&&!early);assert.equal(history[0].after,step.after);
      if(step.film)assert.equal(history[0].film,step.film);
    }
    items.push({c,history,offered:j<options.length,teacher,win,early,blocked:!win&&history.length<todo.length});
  }
  assert.equal(items.filter(t=>t.teacher).length,1);
  return {level,plan,continuation,index,items};
}
export function summarize(list){
  const all=list.flatMap(t=>t.cases.map(v=>({...v,code:t.code})));
  const group=tasks=>{
    const offers=tasks.flatMap(t=>t.items.filter(r=>r.offered));
    const alternatives=offers.filter(r=>!r.teacher);
    const different=tasks.filter(t=>t.items.some(r=>!r.teacher&&r.win));
    const interchangeable=different.filter(t=>{
      const teacher=t.items.find(r=>r.teacher).history[0];
      return t.items.some(r=>!r.teacher&&r.win&&!r.early&&r.history[0].effect.image!==teacher.effect.image);
    });
    return {tasks:tasks.length,universes:new Set(tasks.map(t=>t.code)).size,
      original:tasks.filter(t=>t.index>=0).length,offers:offers.length,
      winning:offers.filter(r=>r.win).length,alternatives:alternatives.length,
      successful:alternatives.filter(t=>t.win).length,early:alternatives.filter(t=>t.early).length,
      blocked:alternatives.filter(t=>t.blocked).length,
      attainable:tasks.filter(t=>t.items.some(r=>r.offered&&r.win)).length,
      replaceable:different.length,distinct:interchangeable.length,
      distinctGames:new Set(interchangeable.map(t=>t.code)).size};
  };
  const costs=Object.fromEntries(['paid','repeated','undo','reset','rebuild','attempted'].map(k=>[k,sum(list,t=>t.costs[k])]));
  const tested=sum(all,q=>sum(q.items,t=>t.history.length));
  return {all:group(all),depth:Object.fromEntries(Object.entries(Object.groupBy(all,t=>t.plan.length))
    .map(([k,a])=>[k,group(a)])),costs,tested};
}

export async function experiment(input,events,folder,out,part,count){
  const config=read(evidence+'U452a-protocol.json'),protocol=digest(config);
  const base=digest(read(evidence+'U451a-protocol.json'));
  assert(Number.isInteger(part)&&Number.isInteger(count)&&count>0&&part<count);
  const {rows}=admitted(input),list=[];
  // Gradual generation can start once a complete source game has
  // passed its independent compact replay. Final proof requires all.
  const archive=part<0?read(evidence+'U451b-prerequisites.json.gz'):undefined;
  if(archive)assert.equal(digest(archive.all),archive.summary.proof);
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz'),file=join(folder,code+'.json.gz');
    if(part>=0&&!existsSync(file))continue;
    const prior=archive?archive.all.find(t=>t.code===code):read(file);
    const proof=digest(prior);
    assert.equal(prior.source,row.hash);assert.equal(prior.protocol,base);assert(prior.verified);
    if(!existsSync(path)){
      assert(part>=0);
      const tasks=schedule(prior,config.bounds.horizon);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(digest(data.examples),data.digest);assert.equal(data.hash,row.hash);
      const queries=offer(data.examples,tasks);
      const {cases,costs}=await runPath(row,row.steps,info=>{
        const request=queries.get(info.i);
        if(!request)return;
        assert(request.options.length<=config.bounds.menu);
        assert.deepEqual(info.state.frame,data.examples[info.i].view);
        return attempt(info,request);
      });
      assert.equal(cases.length,tasks.size);
      save(path,{code,protocol,proof,cases,costs});
    }
    const record=read(path);
    assert.equal(record.protocol,protocol);assert.equal(record.code,code);assert.equal(record.proof,proof);
    list.push(record);console.log(j,record.cases.length,record.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),source:archive.summary.proof,...summarize(list)};
    assert.equal(summary.costs.paid,summary.tested+summary.costs.repeated+summary.costs.attempted+sum(rows,t=>t.steps.length));
    save(evidence+'U452b-substitutions.json.gz',{list,summary});
    save(evidence+'U452b-substitutions.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,events,folder,out,i,n]=process.argv.slice(2);
  await experiment(input,events,folder,out,Number(i),Number(n));
}
