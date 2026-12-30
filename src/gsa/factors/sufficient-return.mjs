// What does an unfinished plan actually require? Treat its continuation
// as a predicate. The speaker supplies a model and a hypothesized goal,
// never a list of relevant attributes or a recipe for their restoration.
//
// identify must distinguish all variables read by project, offer and goal.
// Commands are primitive tokens in this model, not coordinates from a game.
import {postponementCounts,deferChange,revisit} from './deferred-return.mjs';
import {assumptions,admitEdit,reviewStats} from './return-assumptions.mjs';
export const constraints=Object.freeze({horizon:192,queriesPerLevel:6,predictions:4096,
  proposals:2048,depth:2,branches:12,changes:3});

export const returnStats=()=>({questions:0,original:0,offers:0,answers:0,
  projected:0,branches:0,reused:0,refused:0,damaged:0,cyclic:0,stale:0,
  joined:0,substituted:0,sufficient:0,reduced:0,limits:0,peak:0});

// Favour modest differences before longer interventions. Interleave
// levels of effort, so an unpromising interval cannot consume all work.
function* intervals(n,depth){
  for(let rank=1;rank<=n+depth;rank++){
    for(let use=0;use<=depth;use++){
      const span=rank-use;
      if(span<=use||span>n)continue;
      for(let j=n;j>=span;j--)yield [j-span,j,use];
    }
  }
}

export function sufficientReturn({initial,path,remaining,identify,project,offer,goal,
    avoid=new Set(),exact=false,omit=false,limits={},stats=returnStats()}){
  const limit={...constraints,...limits};
  if(Object.entries(limit).some(([k,v])=>!Object.hasOwn(constraints,k)||
    !Number.isSafeInteger(v)||v<0||v>constraints[k]))throw RangeError('Invalid resumption bound');
  if(!path?.length||path.length>limit.horizon||path.length>remaining||goal(initial))return;
  stats.questions++;
  let predictions=0,attempts=0,cut=false;
  const memo=new Map();
  function apply(s,u){
    const key=identify(s);
    if(!memo.has(key))memo.set(key,new Map());
    const row=memo.get(key);
    if(row.has(u)){stats.reused++;return row.get(u)}
    if(predictions>=limit.predictions){cut=true;return}
    predictions++;stats.projected++;
    stats.peak=Math.max(stats.peak,predictions);
    const z=project(s,u);
    if(z==null)stats.refused++;
    row.set(u,z);
    return z;
  }
  const note={cost:0,attempts:0,cut:false,changes:[]};
  const result=plan=>{
    note.cut=cut;
    if(cut)stats.limits++;
    note.cost=predictions;note.attempts=attempts;
    if(!plan||!note.changes.length)return {note};
    note.saved=path.length-plan.length;
    note.before=path.length;note.after=plan.length;
    note.first=plan.findIndex((t,i)=>t.command!==path[i].command);
    if(note.first<0)note.first=plan.length;
    note.was=path[note.first]?.command;
    note.now=plan[note.first]?.command;
    stats.reduced+=note.saved;
    return {note,plan};
  };
  // Re-run the unmodified prediction. A stale model, an experiment or an
  // unfinished plan must never become an asserted goal by editing.
  let state=initial;
  for(const [i,step] of path.entries()){
    const z=apply(state,step.command);
    if(z==null||step.probe||!step.edge?.state||identify(z)!==identify(step.edge.state)||
        goal(z)!==(i===path.length-1)){
      if(!cut)stats.stale++;
      return result();
    }
    state=z;
  }
  stats.original++;
  function improve(steps){
    const states=[initial,...steps.map(t=>t.edge.state)],n=steps.length;
    const codes=states.map(s=>identify(s));
    // The same model and the same continuation define the same question.
    // Store the result, not just a mark that a state has been visited.
    const answers=states.map(()=>new Map());
    function resume(s,j){
      if(goal(s))return {size:0,joined:false};
      if(j===n)return;
      const k=identify(s);
      if(k===codes[j])return {size:n-j,joined:true,at:j};
      if(answers[j].has(k)){stats.reused++;return answers[j].get(k)}
      const u=steps[j].command,z=apply(s,u);
      const tail=z!=null?resume(z,j+1):undefined;
      const r=tail?{size:1+tail.size,joined:tail.joined,step:{command:u,edge:{state:z}},tail}:undefined;
      if(!cut)answers[j].set(k,r);
      return r;
    }
    function* replacements(s,used,stack,prefix){
      if(!used){yield prefix;return}
      let count=0;
      for(const u of offer(s)){
        if(++count>limit.branches){cut=true;return}
        if(attempts>=limit.proposals){cut=true;return}
        attempts++;stats.branches++;
        const z=apply(s,u);
        if(cut)return;
        if(z==null)continue;
        const k=identify(z);
        if(stack.has(k)){stats.cyclic++;continue}
        const segment=prefix.concat({command:u,edge:{state:z}});
        if(!goal(z)||used===1){
          stack.add(k);
          yield* replacements(z,used-1,stack,segment);
          stack.delete(k);
        }
        if(cut)return;
      }
    }
    for(const [i,j,use] of intervals(n,omit?0:limit.depth)){
      if(cut)return;
      const s=states[i];
      if(!use&&j===n)continue;
      for(const candidate of replacements(s,use,new Set([codes[i]]),[])){
        if(attempts>=limit.proposals){cut=true;return}
        attempts++;stats.offers++;
        const first=i?steps[0].command:use?candidate[0].command:steps[j]?.command;
        if(first==null||avoid.has(first))continue;
        const k=candidate.at(-1)?.edge.state??s;
        const identical=identify(k)===codes[j];
        if(exact&&!identical)continue;
        const tail=resume(k,j);
        if(cut)return;
        if(!tail){stats.damaged++;continue}
        const revised=steps.slice(0,i).concat(candidate);
        for(let t=tail;t;t=t.tail){
          if(t.step)revised.push(t.step);
          else if(t.at!=null)revised.push(...steps.slice(t.at));
        }
        if(!revised.length||revised.length>=n||!goal(revised.at(-1).edge.state))continue;
        stats.answers++;
        if(tail.joined)stats.joined++;
        if(use)stats.substituted++;
        if(!identical)stats.sufficient++;
        note.changes.push({start:i,skip:j-i,insert:candidate.map(t=>t.command),
          identical,joined:tail.joined,remaining:tail.size,saved:n-revised.length});
        return revised;
      }
    }
  }
  let proposal=path;
  for(let r=0;r<limit.changes;r++){
    const next=improve(proposal);
    if(!next)break;
    proposal=next;
  }
  return result(proposal);
}

// One account per level. Reset and undo invalidate plan bindings without
// restoring the computational allowance. The candidate remains provisional
// until the receiving skill actually elects and observes its command.
export function* selectable(menu,count){
  for(const d of menu){
    if(d>0&&d<=5)yield d;
    if(d===6)for(let i=0;i<count;i++)yield -1-i;
  }
}
export class ReturnStudy{
  constructor(options){
    this.options=options;
    if(options.verifyReturn)this.comparisons=reviewStats();
    if(options.deferReturn&&this.comparisons)this.delay=postponementCounts();
    this.counts={...returnStats(),routes:0,unqualified:0,capped:0,alternatives:0,installed:0,
      chosen:0,changed:0,verified:0,denied:0,continued:0,credits:0};
    this.boundary();
  }
  boundary(restoring=false){
    this.routes=new WeakMap();
    if(!restoring)this.left=constraints.queriesPerLevel;
  }
  // key by the proposed trajectory. Its owner verifies the very next
  // transition as usual and discards or rebuilds it after any discrepancy.
  consider(task){
    const {path,goal,remaining}=task;
    if(!path?.length)return;
    if(this.routes.has(path)){
      const pending=this.routes.get(path)?.pending;
      if(!pending)return this.describe(path);
      const r=revisit(task,pending,this.delay);
      if(r.waiting)return {receipt:{waiting:true,index:r.index}};
      if(!r.plan){
        this.routes.set(path,null);return {receipt:{abandoned:r.cause,checked:r.checked}};
      }
      this.routes.set(path,null);
      const response=this.adjudicate(task,r.plan,r.note);
      this.delay[response.plan?'accepted':'rejected']++;
      return response;
    }
    this.routes.set(path,null);
    const counts=this.counts;
    counts.routes++;
    if(path.length<2||path.length>remaining||path.length>constraints.horizon||
        !goal(path.at(-1).edge.state)){counts.unqualified++;return}
    if(this.left<=0){counts.capped++;return}
    this.left--;
    const proposed=sufficientReturn({...task,stats:counts,
      ...this.options.singleReturn&&{limits:{changes:1}},
      exact:this.options.resumeExact,omit:this.options.resumeDrop});
    const {note,plan}=proposed??{};
    if(!plan)return note?{receipt:{note}}:undefined;
    counts.alternatives++;
    const pending=this.delay&&deferChange(task,plan,note);
    if(pending){
      this.delay.scheduled++;
      this.routes.set(path,{pending});
      return {receipt:{waiting:true,index:0,until:pending.at,
        candidate:{saved:note.saved,was:note.was,now:note.now,checks:note.cost}}};
    }
    return this.adjudicate(task,plan,note);
  }
  adjudicate(task,plan,note){
    const {path}=task,counts=this.counts;
    let qualified=true;
    if(this.comparisons){
      note.review=assumptions(task,plan,this.comparisons);
      if(!note.review)this.comparisons.unresolved++;
      qualified=admitEdit(note.review,this.options.unanimousReturn);
      if(!qualified)this.comparisons.declined++;
      else this.comparisons.retained++;
    }
    const adopted=!this.options.resumeQuiet&&(qualified||!!this.options.recordReturn);
    if(adopted)counts.installed++;
    const actual=adopted?plan:path;
    this.routes.set(actual,{note,adopted,size:actual.length});
    return {plan:adopted?plan:undefined,...this.describe(actual)};
  }
  describe(path){
    const r=this.routes.get(path);
    if(!r||r.pending)return;
    const index=r.size-path.length;
    return {receipt:{adopted:r.adopted,index,
      ...(index===0&&{note:r.note}),changed:r.adopted&&r.note.first===index}};
  }
  observe(receipt,result,credit){
    if(!receipt?.adopted)return;
    const stats=this.counts;
    stats.chosen++;
    if(receipt.changed)stats.changed++;
    if(receipt.index>0)stats.continued++;
    if(credit)stats.credits++;
    if(result?.ok===true)stats.verified++;
    if(result?.ok===false)stats.denied++;
  }
}
