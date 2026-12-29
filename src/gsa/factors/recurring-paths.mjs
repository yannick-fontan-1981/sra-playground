// A recurrence is a reason to test the equivalence of two situations.
// Identity of the picture is a hypothesis, especially in the presence
// of unobserved switches. Does not label a game or assume its goal.
import {opKey} from './effects.mjs';
const matches=(a,b)=>a.w===b.w&&a.h===b.h&&a.menu===b.menu;
export function sameView(a,b){
  return matches(a,b)&&a.pixels===b.pixels;
}
export function viewOf(rows,menu){
  const pixels=rows.map(row=>String.fromCharCode(...row)).join('');
  return {w:rows[0].length,h:rows.length,menu:menu.join(','),pixels};
}

// Infer a translated, one-way succession of identical changes. The
// changed regions must not overlap. A moving object that restores its
// ground or changes its appearance fails the test.
export function sweep(a,b,c){
  if(!matches(a,b)||!matches(b,c))return;
  const w=a.w;
  let u,v,left=w,right=-1,top=a.h,bottom=-1;
  let midLeft=w,midTop=a.h,x2=-1,y2=-1,f=0,g=0;
  for(let i=0;i<a.pixels.length;i++){
    const p=a.pixels[i],q=b.pixels[i],r=c.pixels[i];
    if(p===q&&q===r)continue;
    if(p!==q&&q!==r)return;
    if(u==null){u=p;v=r}
    if(p!==u||r!==v)return;
    const x=i%w,y=(i-x)/w;
    if(p!==q){
      f++;left=Math.min(left,x);top=Math.min(top,y);
      right=Math.max(right,x);bottom=Math.max(bottom,y);
    }else{
      g++;midLeft=Math.min(midLeft,x);midTop=Math.min(midTop,y);
      x2=Math.max(x2,x);y2=Math.max(y2,y);
    }
  }
  if(!f||f!==g)return;
  const width=right-left+1,height=bottom-top+1,dx=midLeft-left,dy=midTop-top;
  if(f!==width*height||x2-midLeft+1!==width||y2-midTop+1!==height)return;
  if(dx===0&&Math.abs(dy)===height||dy===0&&Math.abs(dx)===width)
    return {u,v,dx,dy,width,height};
}
export function repeatAt(history,view,command,{flow=false,maxPeriod=24}={}){
  const n=history.length;
  if(n<2)return;
  const at=i=>i===n?view:history[i].view;
  const indices=[];
  for(let i=n-1;i>=0;i--){
    const t=history[i];
    if(t.command===command&&sameView(t.view,view))indices.push(i);
  }
  if(indices.length>=2){
    const [first]=indices;
    if(!indices.every(i=>sameView(at(i+1),at(first+1))))return;
    return {kind:'same',period:n-first,support:indices.length,
      fixed:sameView(view,at(first+1)),indices};
  }
  if(!flow)return;
  for(let k=2;k<=maxPeriod&&2*k<=n;k++){
    const a=n-2*k,b=n-k;
    if(history[b].command!==command)continue;
    let mixed=false,same=true;
    for(let i=a;i<b;i++){
      if(history[i].command!==history[i+k].command){same=false;break}
      if(history[i].command!==command)mixed=true;
    }
    if(!mixed||!same)continue;
    const drift=sweep(at(a),at(b),view);
    if(!drift)continue;
    // Also require the first gesture in the two laps to have
    // transported the same difference. A period is not itself a cause.
    const ac=at(a+1),bc=at(b+1);
    if(!matches(ac,bc)||ac.w!==view.w||ac.h!==view.h)continue;
    let ok=true,other=false;
    for(let i=0;i<view.pixels.length;i++){
      const p=at(a).pixels[i],q=at(b).pixels[i],r=view.pixels[i];
      const from=ac.pixels[i],to=bc.pixels[i];
      if(from!==to&&(from!==drift.u||to!==drift.v||p===q&&q===r)){ok=false;break}
      if(p===q&&q===r&&p!==from)other=true;
    }
    if(ok&&other)return {kind:'drift',period:k,support:2,indices:[b,a],drift};
  }
}

export function twoLaps(history,k){
  return history.length>=2*k&&history.slice(-k).every((t,i)=>{
    const prior=history[history.length-2*k+i];
    return t.command===prior.command&&sameView(t.view,prior.view);
  });
}

// Compare the alternative with the *successor* we would normally
// revisit. A deliberately different action can still go to that state.
// This is an experiment, not a certificate that the new state is useful.
export const pathCounts=()=>Object.fromEntries(
  'evaluated repeats same drift excluded exact cycles restricted different options questioned verified unresolved inferred selected distinct unchanged failed interrupted credited revisited'.split(' ').map(k=>[k,0]));
export class RecurringPaths{
  constructor({flow=false,relaxed=false}={}){
    this.flow=flow;this.relaxed=relaxed;
    this.counts=pathCounts();this.boundary();
  }
  boundary(){
    this.history=[];
    this.decision=undefined;
  }
  propose(rows,menu,plan,plans,realize){
    this.decision=undefined;
    if(!plan||!rows?.length||!menu.length)return;
    const view=viewOf(rows,menu);
    const command=opKey(realize(plan.command,plan)),r=this.counts,h=this.history;
    this.decision={view,command};
    r.evaluated++;
    const prev=repeatAt(h,view,command,{flow:this.flow});
    if(!prev)return;
    r.repeats++;r[prev.kind]++;
    const complete=twoLaps(h,prev.period);
    if(complete)r.exact++;
    if(!complete&&prev.kind==='same'&&!this.relaxed){r.excluded++;return}
    r.cycles++;
    if(!plans?.length){r.restricted++;return}
    const tried=new Set([command]);
    for(const t of h)if(sameView(t.view,view))tried.add(t.command);
    const fresh=new Map();
    for(const proposal of plans){
      if(!Number.isFinite(proposal.utility))continue;
      const actual=realize(proposal.command,proposal),id=opKey(actual);
      if(tried.has(id)||!menu.includes(actual.d))continue;
      const old=fresh.get(id);
      if(!old||old.utility<proposal.utility)fresh.set(id,proposal);
    }
    r.options+=fresh.size;
    const [best]=[...fresh].sort(([,p],[,q])=>q.utility-p.utility);
    if(!best)return;
    r.questioned++;
    const [key,choice]=best,first=prev.indices[0];
    const predicted=h[first+1]?.view??view;
    const proof={law:'recurrence',basis:prev.kind,period:prev.period,contacts:prev.support,
      exact:complete,options:fresh.size,margin:choice.utility-plan.utility,alternatives:tried.size};
    this.decision={view,command:key,proof,predicted};
    return {choice,proof};
  }
  observe(input,rows,menu,credit,failed=false){
    const decision=this.decision,r=this.counts;
    this.decision=undefined;
    if(!decision)return;
    const command=opKey(input);
    const {view,proof,predicted}=decision;
    if(proof){
      if(command!==decision.command)r.interrupted++;
      else{
        r.selected++;
        if(credit)r.credited++;
        else if(failed)r.failed++;
        else if(rows?.length){
          const next=viewOf(rows,menu);
          if(sameView(next,view))r.unchanged++;
          if(this.history.some(t=>sameView(next,t.view)))r.revisited++;
          else if(!sameView(next,view))r.distinct++;
          if(proof.basis==='same'){
            if(sameView(next,predicted))r.verified++;
            else r.different++;
          }else r.inferred++;
        }else r.unresolved++;
      }
    }
    if(credit||failed||!rows?.length){this.boundary();return}
    this.history.push({view,command});
    if(this.history.length>96)this.history.shift();
  }
}
