// Forward searches use the same transition, global account, action horizon
// and successor keys as the joint planner. Ranking never authorizes a move.
import {key,advance,controls,wet} from './surface-facts.mjs';
import {frontier} from './proximity.mjs';
import {assignment} from '../../factors/diverse-search.mjs';
import {ray} from '../../factors/processes.mjs';
import {components} from './walking-regions.mjs';
import {allocation,inventory} from './reserve-services.mjs';

const distance=(g,p,q)=>Math.abs(p%g.w-q%g.w)+Math.abs(Math.floor(p/g.w)-Math.floor(q/g.w));
const near=(g,p,q)=>Math.max(Math.abs(p%g.w-q%g.w),Math.abs(Math.floor(p/g.w)-Math.floor(q/g.w)));
const legs=u=>{
  const a=[];
  for(;u.parent;u=u.parent)a.push({op:u.op,after:key(u.s)});
  return a.reverse();
};
function walk(env,s,name,{finish,eligible=()=>true,preserve=()=>true,
    score=()=>0,weight=1,limit,count=1}){
  const {horizon,ledger,menu,g,move,data}=env;
  if(!ledger.open())return [];
  const stage={name,room:horizon,expanded:0,generated:0,solutions:0};
  data.stages.push(stage);
  const todo=frontier(),seen=new Map([[key(s),0]]),found=[];
  const enqueue=u=>todo.add(u,u.depth+weight*score(u.s));
  enqueue({s,depth:0});
  for(let u;!ledger.stats.cut&&stage.expanded<limit&&(u=todo.remove());){
    if(u.depth>seen.get(key(u.s)))continue;
    if(finish(u.s)){
      found.push({s:u.s,legs:legs(u)});
      if(++stage.solutions>=count)break;
      continue;
    }
    if(u.depth>=horizon)continue;
    if(!ledger.expand())break;
    stage.expanded++;
    for(const op of controls(menu,g,u.s)){
      if(!eligible(u.s,op))continue;
      stage.generated++;
      const next=move(u.s,op);
      if(!next||!preserve(next,u.s))continue;
      const id=key(next);
      if((seen.get(id)??Infinity)<=u.depth+1)continue;
      seen.set(id,u.depth+1);
      enqueue({s:next,depth:u.depth+1,parent:u,op});
    }
  }
  return ledger.stats.cut?[]:found;
}

// Assign each outstanding post and each unit by local reach. Join two
// neighborhoods only when one has a deficit the other can offset.
export function partition(g,s,posts,rules,pay){
  const {agents}=s;
  const stock=inventory(s);
  if(!pay((posts.length+stock.length)*agents.length))return;
  const groups=agents.map((_,i)=>({people:[i],posts:[],stock:[]}));
  function nearest(d){
    const scores=agents.map((p,i)=>distance(g,p,d)-(rules[i].area??0));
    return groups[scores.indexOf(Math.min(...scores))];
  }
  for(const p of posts)nearest(p).posts.push(p);
  for(const i of stock)nearest(i).stock.push(i);
  const balance=t=>t.posts.length-t.stock.length;
  const sites=t=>t.posts.concat(t.stock);
  for(let k=0;k<groups.length;k++){
    const t=groups[k];
    if(!balance(t))continue;
    if(!pay(sites(t).length*(posts.length+stock.length)))return;
    const rivals=groups.filter(a=>a!==t&&balance(a)*balance(t)<0);
    if(!rivals.length)return;
    const cost=a=>Math.min(...sites(t).flatMap(i=>sites(a).map(j=>distance(g,i,j))));
    const best=rivals.map(a=>({a,d:cost(a)})).sort((a,b)=>a.d-b.d)[0].a;
    for(const kind of ['people','posts','stock'])best[kind].push(...t[kind]);
    groups.splice(k,1);
    k=-1;
  }
  return groups.filter(v=>v.posts.length)
    .sort((a,b)=>Number(b.people.includes(s.turn))-Number(a.people.includes(s.turn)));
}

function separate(env,s){
  const {g,stock,posts,far,reach,required,rules,o,ledger,data}=env;
  const stages=far.length&&!o.noHandoffSearch?walk(env,s,'regain',{
    finish:t=>far.some(i=>!inventory(t).includes(i))&&inventory(t).every(i=>required.has(reach[i])),
    preserve:t=>inventory(t).length===stock.length&&
      s.crates.every(i=>far.includes(i)||t.crates.includes(i)),
    limit:Math.floor(env.share),count:o.firstFeasible?1:32
  }):[{s,legs:[]}];
  const qualified=[];
  for(const t of stages){
    const groups=partition(g,t.s,posts,rules,ledger.pay);
    if(!groups?.length)continue;
    if(!ledger.pay(posts.length*stock.length))return;
    const left=assignment(posts.map(i=>inventory(t.s).map(j=>distance(g,i,j))),stock.length);
    qualified.push({...t,groups,left,price:left+t.legs.length});
  }
  const best=qualified.sort((a,b)=>a.price-b.price||b.groups.length-a.groups.length||a.left-b.left)[0];
  if(best){
    data.assignment={offered:qualified.length,remaining:best.left,recovery:best.legs.length,
      groups:best.groups.map(t=>({people:t.people,posts:t.posts,stock:t.stock}))};
  }
  return best;
}

// One-step existence tests, never a certificate of a route. A pending
// participant may disturb its own movable stock without undoing others.
function free(env,s,i,allowed){
  const {move,posts,required,reach,menu}=env;
  if(i!==s.turn&&!menu.includes(6))return false;
  for(const d of [1,2,3,4]){
    if(!menu.includes(d))continue;
    const t=move({...s,turn:i},d);
    if(!t||t.agents[i]===s.agents[i])continue;
    const left=inventory(t);
    if(!allowed){
      if(posts.every(p=>left.includes(p)))return true;
    }else if(inventory(s).every(p=>left.includes(p)||allowed.includes(p))&&
        left.every(p=>required.has(reach[p]))&&t.agents.every((p,j)=>j===i||p===s.agents[j]))return true;
  }
  return false;
}

function release(env,s,i){
  if(free(env,s,i))return true;
  const {g,sites,rules,ledger,menu}=env;
  if(!menu.includes(6)||!rules.some((law,j)=>j!==i&&law.permute))return false;
  // A different participant might extract the last worker from a distance.
  // Optimistically let it stand anywhere connected to a destination.
  const label=components(g,s,ledger.pay);
  if(!label)return false;
  const labels=new Set(sites.map(d=>label[d]).filter(x=>x>=0));
  for(const [j,law]of rules.entries()){
    if(i===j||!law.permute)continue;
    for(let k=0;k<g.count;k++)if(labels.has(label[k])){
      const agents=s.agents.slice();agents[j]=k;
      const view={...s,turn:j,agents};
      for(const d of [1,2,3,4]){
        if(!menu.includes(d))continue;
        if(!ledger.pay(1))return false;
        if(ray(g,view,k,d,law.range)===s.agents[i])return true;
      }
    }
  }
  return false;
}

function settle(env,s,task,pending){
  const {posts,people,stock}=task;
  const {rules,g,ledger,o}=env;
  const reserved=inventory(s).filter(p=>!stock.includes(p));
  const compatible=(t,b)=>{
    if(inventory(t).length!==env.stock.length)return false;
    if(!t.agents.every((p,j)=>people.includes(j)||p===s.agents[j]))return false;
    if(!reserved.every(i=>inventory(t).includes(i)))return false;
    return o.mutablePost||posts.every(i=>!inventory(b).includes(i)||inventory(t).includes(i));
  };
  const score=t=>{
    const debt=posts.filter(p=>!inventory(t).includes(p));
    if(!debt.length)return 0;
    const free=inventory(t).filter(p=>!reserved.includes(p)&&!posts.includes(p));
    if(!ledger.pay(debt.length*free.length))return 0;
    const fare=assignment(debt.map(i=>free.map(j=>distance(g,i,j))),free.length);
    const actor=people[0],area=rules[actor].area;
    const travel=free.length&&people.length===1&&area?
      Math.max(0,Math.min(...free.map(k=>near(g,k,t.agents[actor])))-area):0;
    return fare+travel;
  };
  const finish=t=>{
    if(!posts.every(p=>inventory(t).includes(p)))return false;
    const ready=pending.length?o.noNextPosition||pending.every(v=>
      v.people.some(k=>free(env,t,k,v.stock))):o.noLastRelease||people.every(i=>release(env,t,i));
    if(!ready)env.data.deferred++;
    return ready;
  };
  const eligible=(t,d)=>d<0?people.includes(-1-d):people.includes(t.turn)&&d!==5;
  return walk(env,s,'provide',{eligible,score,preserve:compatible,finish,
    weight:posts.length>1&&!o.unitTeam?3:1,limit:env.share})[0];
}

// Use the layout after placement to build relaxed travel distances.
// Equal offsets along two arms of a reflector also yield a possible edge.
// Projected moves retain their true costs and must preserve every input.
function arrive(env,s){
  const {g,posts,sites,ledger,o}=env;
  const strict=p=>p>=0&&!g.wall[p]&&!wet(g,s,p)&&!posts.includes(p);
  if(!ledger.pay(4*g.count))return;
  const edges=Array.from({length:g.count},()=>[]);
  for(let i=0;i<g.count;i++)if(strict(i)){
    for(let d=1;d<=4;d++){
      const j=g.step[d][i];
      if(strict(j))edges[i].push(j);
    }
  }
  if(!o.walkMap)for(const [a,p]of s.mirrors.entries()){
    const dirs=g.reflectors[a]?.directions;
    if(!dirs||dirs.length!==2)continue;
    let u=p,v=p;
    for(let n=1;n<g.count;n++){
      if(!ledger.pay(2))return;
      u=g.step[dirs[0]][u];v=g.step[dirs[1]][v];
      if(u<0||v<0||g.wall[u]||g.wall[v])break;
      if(strict(u)&&strict(v)){edges[u].push(v);edges[v].push(u)}
    }
  }
  const tables=[];
  for(const dest of sites){
    const table=new Int32Array(g.count).fill(g.count),queue=[dest];
    table[dest]=0;
    for(const p of queue){
      if(!ledger.pay(1+edges[p].length))return;
      for(const q of edges[p])if(table[q]>table[p]+1){table[q]=table[p]+1;queue.push(q)}
    }
    tables.push(table);
  }
  const score=t=>ledger.pay(tables.length*t.agents.length)?
    assignment(tables.map(table=>t.agents.map(k=>table[k])),t.agents.length):0;
  return walk(env,s,'arrive',{score,weight:o.unitArrival?1:2,limit:env.share,
    finish:t=>sites.every(i=>t.agents.includes(i)),
    preserve:t=>posts.every(i=>inventory(t).includes(i))})[0];
}

function allocate(env,s){
  const {data,o}=env;
  const handoff=separate(env,s);
  if(!handoff)return;
  const tasks=handoff.groups.slice(),route=handoff.legs.slice();
  env.horizon-=route.length;
  s=handoff.s;
  data.preference=[];data.deferred=0;
  while(tasks.length){
    // Recompute the order from the changed access, not a fixed actor list.
    const possibilities=tasks.map(group=>({group,
      ready:group.people.some(k=>free(env,s,k,group.stock)),
      duties:group.posts.length,selected:group.people.includes(s.turn)}));
    if(env.ledger.stats.cut)return;
    if(!o.ignoreReadiness)possibilities.sort((a,b)=>b.ready-a.ready||
      a.duties-b.duties||b.selected-a.selected);
    const {group}=possibilities[0];
    data.preference.push(possibilities.map(({group:t,...v})=>({...v,people:t.people})));
    tasks.splice(tasks.indexOf(group),1);
    const t=settle(env,s,group,tasks);
    if(!t)return;
    route.push(...t.legs);env.horizon-=t.legs.length;
    data.stages.at(-1).length=t.legs.length;
    s=t.s;
  }
  const end=arrive(env,s);
  if(end){
    data.stages.at(-1).length=end.legs.length;
    return route.concat(end.legs);
  }
}

export function compose(o={}){
  return function propose(g,x,need,ctx,ledger){
    const a=allocation(x,g,need,ctx.cost,ledger,o);
    if(!a)return;
    const move=(s,d)=>{
      if(!ledger.pay(1))return;
      ledger.stats.transitions++;
      return advance(g,s,d,a.rules);
    };
    const share=Math.floor(ctx.cost.budget.search/Math.max(1,x.state.agents.length+2));
    const env={...a,g,menu:ctx.menu,move,sites:need.sites,horizon:ctx.remaining,ledger,o,share};
    const plan=allocate(env,x.state);
    a.data.end={remainingBranches:ctx.cost.available,...ctx.cost.budget};
    a.data.proposed=plan?.length??0;
    return plan;
  };
}
