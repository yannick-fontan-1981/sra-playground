// Acyclic decision trees can share an entire future even when their
// current inventories differ. Compute the value of complete continuations
// before merging. A terminal result includes the measure to conserve.
import {encoded} from './collections.mjs';

function intern(table,value){
  const key=encoded(value);
  if(!table.has(key))table.set(key,table.size);
  return table.get(key);
}
export function residuals({initial,key=encoded,terminal,choices,step},{limit=20000,maxDepth=256}={}){
  const states=new Map(),outcomes=new Map(),credits=new Map();
  let stopped,edges=0;
  function visit(s,depth){
    if(stopped)return;
    if(depth>maxDepth){stopped='depth';return}
    const code=key(s),existing=states.get(code);
    if(existing){
      if(!existing.ready){stopped='cycle';return}
      if(depth+existing.height>maxDepth){stopped='depth';return}
      return existing;
    }
    if(states.size>=limit){stopped='limit';return}
    const node={state:s,edges:new Map(),successes:0n,height:0};
    states.set(code,node);
    const end=terminal(s);
    if(end!=null){
      if(typeof end.won!=='boolean'||end.won&&!Number.isFinite(end.value))throw Error('Invalid terminal');
      node.end=end;
      if(end.won){
        node.successes=1n;node.best={cost:0,value:end.value};
      }
      node.class=intern(outcomes,['end',end]);
      node.credit=intern(credits,['end',end.won]);
    }else{
      for(const action of choices(s)){
        const id=encoded(action);
        if(node.edges.has(id)){stopped='ambiguous';return}
        const child=step(s,action);
        if(child==null){stopped='unknown';return}
        if(++edges>limit){stopped='limit';return}
        const next=visit(child,depth+1);
        if(stopped)return;
        node.edges.set(id,{action,next});
        node.height=Math.max(node.height,next.height+1);
        node.successes+=next.successes;
        if(next.best){
          const {value,cost}=next.best;
          if(!node.best||cost+1<node.best.cost||cost+1===node.best.cost&&value>node.best.value)
            node.best={cost:cost+1,value,action,next};
        }
      }
      if(!node.edges.size){stopped='dead end';return}
      const ids=[...node.edges.keys()].sort();
      const describe=field=>ids.map(id=>[id,node.edges.get(id).next[field]]);
      node.class=intern(outcomes,['step',describe('class')]);
      node.credit=intern(credits,['step',describe('credit')]);
    }
    node.ready=true;return node;
  }
  const root=visit(initial,0);
  const sizes={states:states.size,edges};
  if(stopped)return {incomplete:stopped,...sizes};
  const moves=[];
  for(let a=root;a.best?.next;a=a.best.next)moves.push(a.best.action);
  const classes=new Map();
  let equivalent=0,caution=0;
  const examples=[];
  for(const v of states.values()){
    if(v.end||!v.best)continue;
    const p=classes.get(v.credit);
    if(!p){classes.set(v.credit,new Map([[v.class,v]]));continue}
    const peer=p.get(v.class);
    if(peer){
      equivalent++;
      if(examples.length<2)examples.push({a:peer.state,b:v.state,score:v.best.value,
        successes:String(v.successes),class:v.class});
    }else{
      caution++;
      p.set(v.class,v);
    }
  }
  return {root,moves,report:{...sizes,classes:outcomes.size,credits:credits.size,
    successes:String(root.successes),cost:root.best?.cost,value:root.best?.value,
    equivalent,caution,examples}};
}

// Carry an edited word only through legal transitions. Compare intermediate
// convergence and the equivalence of the remaining decision problems.
export function replayResidual(root,actions){
  const path=[root];
  for(const [i,action]of actions.entries()){
    const next=path.at(-1).edges.get(encoded(action))?.next;
    if(!next)return {path,blocked:i};
    path.push(next);
  }
  return {path,end:path.at(-1).end};
}
export function traceDifference(a,b){
  const m=Math.min(a.path.length,b.path.length);
  let first,again,sameFuture,creditOnly;
  for(let j=0;j<m;j++){
    const x=a.path[j],y=b.path[j];
    if(x===y){if(first!=null)again??=j;continue}
    first??=j;
    if(x.class===y.class)sameFuture??=j;
    else if(x.credit===y.credit)creditOnly??=j;
  }
  return {first,again,sameFuture,creditOnly,blocked:b.blocked,outcome:b.end};
}
