// Play out contests for learned arrangements. Shapes, simultaneous
// responses and the number of roles come from the examples. Empty
// sites may become accessible only after another site is occupied.
import {orbit} from './constellations.mjs';
import {follow} from './directed-access.mjs';
import {contingentPlan} from './opportunity.mjs';

function extend(form){
  const [p,q]=form,dx=q[0]-p[0],dy=q[1]-p[1];
  if(form.some(([x,y],i)=>x!==p[0]+dx*i||y!==p[1]+dy*i))return;
  return form.concat([[p[0]+dx*form.length,p[1]+dy*form.length]]);
}
export function ground(grid,forms,stretch=0){
  let paths=[];
  for(let q of forms){
    for(let i=0;i<stretch&&q;i++)q=extend(q);
    if(!q)continue;
    for(const profile of orbit(q)){
      for(let y=0;y<grid.m;y++)for(let x=0;x<grid.n;x++){
        const path=profile.map(([u,v])=>grid.index([x+u,y+v]));
        if(path.every(j=>j!=null))paths.push(path);
      }
    }
  }
  return paths;
}
export function opportunities(grid,gravity){
  // A bit can support another bit only on one of the nominated axes.
  if(!gravity)return grid.items.map(t=>[t.i]);
  const start=grid.items.filter(t=>{
    const [x,y]=grid.p(t.i);
    return grid.index([x+gravity[0],y+gravity[1]])==null;
  });
  return start.map(({i})=>{
    const path=[i];
    follow(i,gravity,grid.items.length,(site,[dx,dy])=>{
      const [x,y]=grid.p(site);
      return grid.index([x-dx,y-dy]);
    },null,site=>path.push(site));
    return path;
  });
}
export function contest(board,paths,stacks,reply=1,{depth=7,budget=125000}={}){
  const at=board.map(()=>[]),us=new Int16Array(paths.length),them=us.slice();
  const rank=paths.map(t=>t.length);
  const powers=Array.from({length:Math.max(...rank)+1},(_,i)=>i?5**i:0);
  let value=0,expanded=0,cutoff=false;
  const result=(a,b)=>b?0:powers[a];
  for(let j=0;j<paths.length;j++){
    for(let i of paths[j]){
      at[i].push(j);
      if(board[i]===1)us[j]++;
      if(board[i]===-1)them[j]++;
    }
    value+=result(us[j],them[j])-result(them[j],us[j]);
  }
  const leads=stacks.map(stack=>stack.findIndex(i=>!board[i]));
  const reach=i=>at[i].length;
  const options=stacks.map((stack,j)=>({stack,j,order:stack.reduce((s,i)=>s+reach(i),0)}));
  options.sort((a,b)=>b.order-a.order);
  const end=1e8;
  function search(d,player,alpha,beta){
    expanded++;
    const mine=player===1?us:them,rival=player===1?them:us;
    let best=-Infinity,chosen,block,risks=0;
    for(const {stack,j} of options){
      const i=stack[leads[j]];
      if(i==null)continue;
      let bad=false;
      for(const v of at[i]){
        if(mine[v]===rank[v]-1)return {j,score:end+d};
        if(reply&&rival[v]===rank[v]-1)bad=true;
      }
      if(bad){block=j;risks++}
    }
    if(risks>=2)return {j:block,score:-end-d+1};
    if(d<=0)return {score:player*value};
    for(const {stack,j} of options){
      if(block!=null&&block!==j)continue;
      const i=stack[leads[j]];
      if(i==null)continue;
      leads[j]++;
      const original=value;
      for(const v of at[i]){
        value-=result(us[v],them[v])-result(them[v],us[v]);
        mine[v]++;
        value+=result(us[v],them[v])-result(them[v],us[v]);
      }
      const q=reply?-search(d-1,-player,-beta,-alpha).score:search(d-1,player,alpha,beta).score;
      for(const v of at[i])mine[v]--;
      value=original;
      leads[j]--;
      if(q>best){best=q;chosen=j}
      if(q>=beta)break;
      alpha=Math.max(alpha,q);
      if(expanded>=budget){cutoff=true;break}
    }
    return {score:chosen==null?0:best,j:chosen};
  }
  let final;
  for(let d=1;d<=depth;d++){
    const q=search(d,1,-Infinity,Infinity);
    if(!final||!cutoff)final={...q,depth:d};
    if(Math.abs(q.score)>=end||cutoff||q.j==null)break;
  }
  if(final?.j==null)return;
  const site=stacks[final.j][leads[final.j]];
  return {site,score:final.score,depth:final.depth,expanded,
    ready:at[site].some(v=>us[v]===rank[v]-1),prevents:at[site].some(v=>them[v]===rank[v]-1)};
}

// Distinguish a continuation that happened to be available from one
// that survives every admissible reply. A reply can close a line and
// simultaneously provide the support for another position.
export function continuations(board,paths,stacks,site,reply=1,visible=r=>r.i){
  const cells=board.slice();
  const free=()=>stacks.map(t=>t.find(i=>!cells[i])).filter(v=>v!=null);
  if(!free().includes(site)||reply!==1)return;
  const closes=(p,who)=>paths.some(t=>t.includes(p)&&t.every(v=>v===p||cells[v]===who));
  cells[site]=1;
  if(closes(site,1))return {site,immediate:true,forced:true,replies:[]};
  const options=free();
  const before=options.filter(i=>closes(i,1));
  const replies=options.map(i=>{
    cells[i]=-1;
    const defeated=closes(i,-1);
    const next=defeated?[]:free().filter(q=>closes(q,1));
    cells[i]=0;
    return {i,defeated,next,enabled:next.filter(q=>!before.includes(q))};
  });
  const forced=replyPlan(site,replies,visible)?.status==='certified';
  return {site,immediate:false,before,forced,replies};
}

// The relevant quantifier is over observable replies. If distinct
// answers are indistinguishable, the same continuation must win in all.
// The first reply in each class bounds the number of candidate actions.
export function replyPlan(site,replies,visible=r=>r.i){
  if(!replies.length)return;
  const first={};
  const actions=states=>states[0]===first?[site]:states[0].next;
  const predict=(state,action)=>state===first?
    replies.map(r=>r.defeated?null:{credit:false,reading:visible(r),next:r}):
    state.next.includes(action)?{credit:true,reading:null}:null;
  const limit=1+replies.length*(1+Math.max(...replies.map(t=>t.next.length)));
  return contingentPlan([first],actions,predict,{remaining:2,limit});
}

// Under a search cutoff, a fully checked short continuation is
// preferable to the heuristic nominal score. Never promote a line
// that requires a cooperative response.
export function defend(choice,board,paths,stacks,reply){
  const follow=continuations(board,paths,stacks,choice.site,reply);
  if(!follow||follow.forced||choice.depth>=2)return {...choice,follow};
  for(const stack of stacks){
    const site=stack.find(i=>!board[i]);
    if(site==null||site===choice.site)continue;
    const proof=continuations(board,paths,stacks,site,reply);
    if(!proof.forced)continue;
    const prevents=paths.some(t=>t.includes(site)&&t.every(v=>v===site||board[v]===-1));
    return {...choice,site,prevents,ready:proof.immediate,follow:proof,
      score:1e8+Number(proof.immediate),depth:proof.immediate?1:2,displaced:choice.site};
  }
  return {...choice,follow};
}

// Mechanical occupation, membership in a goal and permission to choose
// the next site are independent. A physical support can be neutral.
export function admitted(board,stacks,who=1,can=()=>true){
  const offered=new Set();
  for(const stack of stacks){
    const i=stack.find(k=>board[k]===0);
    if(i!=null&&can(board,i,who))offered.add(i);
  }
  return [...offered];
}
export function successes(board,paths,who){
  return paths.filter(t=>t.length&&t.every(i=>board[i]===who));
}
export function exchangeRoles(board,a,b){
  if(!board[a]||!board[b])return;
  const copy=board.slice();
  copy[a]=board[b];copy[b]=board[a];
  return copy;
}
const closes=(board,paths,i,who)=>paths.some(p=>p.includes(i)&&p.every(k=>i===k||board[k]===who));
const wins=(board,paths,stacks,who,can)=>admitted(board,stacks,who,can).filter(i=>closes(board,paths,i,who));
const place=(board,i,who)=>{const q=board.slice();q[i]=who;return q};

// A trace ends on the first local outcome. Never invent the remaining
// replies after an early win, a counter-win or exhaustion of commands.
export function responses(board,paths,stacks,site,{reply=1,can,actors,limit=4096,visible=r=>r.moves}={}){
  if(!admitted(board,stacks,1,can).includes(site))return;
  const order=actors??Array.from({length:reply},()=>-1);
  const initiated=place(board,site,1);
  if(closes(board,paths,site,1))return {site,immediate:true,safe:true,forced:true,replies:[],expanded:0,cut:false};
  const before=wins(initiated,paths,stacks,1,can);
  const replies=[];
  let expanded=0,cut=false;
  function branch(b,moves,terminal){
    if(cut)return;
    if(++expanded>limit){cut=true;return}
    if(terminal==null&&moves.length<order.length){
      const actor=order[moves.length];
      const legal=admitted(b,stacks,actor,can);
      if(legal.length){
        for(const i of legal){
          const ended=(actor===1||actor===-1)&&closes(b,paths,i,actor);
          branch(place(b,i,actor),moves.concat(i),ended?actor:undefined);
          if(cut)break;
        }
        return;
      }
    }
    const next=terminal==null?wins(b,paths,stacks,1,can):[];
    replies.push({i:moves[0],moves,defeated:terminal===-1,cleared:terminal===1,next,
      enabled:next.filter(q=>!before.includes(q)),removed:before.filter(q=>!next.includes(q))});
  }
  branch(initiated,[]);
  const safe=!cut&&replies.every(t=>!t.defeated);
  const pending=replies.filter(t=>!t.cleared);
  const forced=safe&&(!pending.length||replyPlan(site,pending,visible)?.status==='certified');
  return {site,immediate:false,before,forced,safe,replies,cut,expanded:Math.min(limit,expanded)};
}

// A single available counter can answer several geometric threats.
// Conversely a reply can enable a previously inaccessible continuation.
export function counters(result){
  if(!result||result.immediate)return;
  const answers=result.replies.filter(t=>!t.cleared&&(t.defeated||t.next.length===0));
  const reversed=answers.filter(t=>t.defeated);
  return {common:answers.map(t=>t.moves),terminal:reversed.map(t=>t.moves),
    guaranteed:!result.cut&&result.forced,unknown:result.cut};
}
export function parries(board,paths,stacks,options={}){
  const danger=wins(board,paths,stacks,-1,options.can);
  const results=[];
  let remaining=options.limit??8192,expanded=0;
  const pending=admitted(board,stacks,1,options.can);
  for(const site of pending){
    if(remaining<=0)break;
    const proof=responses(board,paths,stacks,site,{...options,limit:remaining-1});
    results.push(proof);
    const cost=1+proof.expanded;
    remaining-=cost;expanded+=cost;
    if(proof.cut)break;
  }
  const safe=results.filter(r=>r.safe);
  const prepared=safe.filter(r=>r.forced);
  return {danger,safe,prepared,results,expanded,complete:pending.length===results.length&&!results.some(r=>r.cut)};
}

// Change two occupied roles without changing occupied sites. Track physical
// support, permission and local victory separately. Comparisons ending
// before the action cannot be observations about the action.
export function contrastRoles(board,paths,stacks,site,{limit=32,can}={}){
  const free=admitted(board,stacks);
  if(!free.includes(site)||!admitted(board,stacks,1,can).includes(site))return;
  const local=paths.filter(p=>p.includes(site));
  const relevant=new Set(local.flat());
  const occupied=Array.from(board.keys()).filter(i=>board[i]);
  const ready=closes(board,local,site,1);
  const result={ready,checked:0,kept:0,excluded:0,blocked:0,changed:0,cut:false};
  for(const a of occupied){
    if(!relevant.has(a))continue;
    for(const b of occupied){
      if(board[a]===board[b]||b<a&&relevant.has(b))continue;
      if(result.checked>=limit){result.cut=true;return result}
      const other=exchangeRoles(board,a,b);
      result.checked++;
      if(successes(other,paths,1).length||successes(other,paths,-1).length){result.excluded++;continue}
      const support=admitted(other,stacks);
      if(support.length!==free.length||!free.every((s,i)=>support[i]===s))continue;
      result.kept++;
      if(!admitted(other,stacks,1,can).includes(site)){result.blocked++;continue}
      const wins=closes(other,local,site,1);
      if(ready!==wins){
        result.changed++;
        result.witness??={at:[a,b],ready:wins};
      }
    }
  }
  return result;
}

export function reconsiderPlay(prior,board,paths,stacks,reply,options={}){
  const test=parries(board,paths,stacks,{reply,...options});
  options.report?.(test);
  const first=test.results.find(t=>t.site===prior?.site);
  const choose=a=>a.find(t=>t.site===prior?.site)??a[0];
  const selected=choose(test.prepared.filter(t=>t.immediate))??choose(test.prepared)??
    (first?.replies.some(t=>t.defeated)?choose(test.safe):first)??choose(test.results);
  if(!selected||selected.cut||!selected.safe&&prior)return prior;
  const changed=!!prior&&selected!==first;
  const guard={checked:test.results.length,expanded:test.expanded,complete:test.complete,
    safe:test.safe.length,prepared:test.prepared.length,changed,forced:selected.forced,
    threats:test.danger.length,neutralized:counters(selected)?.common.length??0};
  if(!changed&&prior)return {...prior,guard};
  const follow=reply===1?continuations(board,paths,stacks,selected.site,reply):undefined;
  return {site:selected.site,score:selected.immediate?1e8+1:selected.forced?1e8:0,depth:2,
    ready:selected.immediate,prevents:test.danger.length>0,expanded:prior?.expanded??0,guard,
    ...(follow&&{follow}),...(prior&&{displaced:prior.site})};
}
