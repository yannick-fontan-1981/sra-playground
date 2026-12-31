// Examiner only. Common actions are followed while both worlds have
// identical returns. The first observation that distinguishes them
// permits different continuations. Count undo of an arbitrary suffix
// as well as a paid restart. The learner cannot access this module.
import assert from 'node:assert/strict';
import {initialModel,forward} from './indicator-world.mjs';

const key=s=>s.at+'|'+s.used.join('.');
const infinity=Number.POSITIVE_INFINITY;
const index=n=>Array.from({length:n},(_,i)=>i);

function graph(m){
  const root=initialModel(m);
  const states=[root],pred=[[]],ids=new Map([[key(root),0]]);
  const edges=[],shortest=[],close=[];
  for(const [id,s]of states.entries()){
    const out=[];
    for(let i=0;i<m.count;i++){
      const t=forward(m,s,i);
      if(t.credit){
        if(!shortest[id]){shortest[id]=1;close.push(id)}
        out.push({i,win:true,next:id});
        continue;
      }
      if(t.state===s&&i!==m.goal)continue;
      const stamp=key(t.state);
      if(!ids.has(stamp)){
        ids.set(stamp,states.length);
        states.push(t.state);pred.push([]);
      }
      const next=ids.get(stamp);
      if(id!==next)pred[next].push(id);
      out.push({i,win:false,next});
    }
    edges.push(out);
  }
  for(const v of close)for(const p of pred[v]){
    if(!shortest[p]){shortest[p]=shortest[v]+1;close.push(p)}
  }
  return {states,edges,d:states.map((_,i)=>shortest[i]??infinity)};
}

function together([a,b],silent){
  const axes=[a.d,b.d];
  const initial=axes.map(t=>t[0]);
  const root={id:0,at:0,via:initial};
  const q=[root],labels=new Map([[0,[root]]]);
  let best=infinity;
  for(const cur of q){
    const {id,via}=cur,time=cur.at+1;
    if(time>=best)continue;
    const outlets=a.edges[id];
    for(const [j,u]of outlets.entries()){
      const v=b.edges[id][j],child=u.next;
      assert.equal(u.i,v.i);
      assert.equal(child,v.next);
      // When credit is not observed, a no-op is a real return.
      const future=[u,v].map((t,i)=>t.win?0:Math.min(axes[i][child],1+initial[i],1+via[i]));
      const bound=time+Math.max(...future);
      if(u.win||v.win||!silent&&a.states[child].used.length){
        best=Math.min(best,bound);
        continue;
      }
      if(child===id||bound>=best)continue;
      // Common-state loops and a common undo only revisit an earlier
      // information set at higher cost. Keep paths with different
      // possibilities for reversing the prefix after a later test.
      const group=labels.get(child)??[];
      if(group.some(t=>t.at<=time&&t.via.every((cost,i)=>cost<=future[i])))continue;
      const label={id:child,at:time,via:future};
      group.push(label);q.push(label);labels.set(child,group);
    }
  }
  return {length:best,expanded:q.length};
}

export function limits(world){
  const pair=index(2).map(cause=>graph({...world,cause}));
  const solo=pair.map(t=>t.d[0]);
  assert.equal(pair[0].states.length,pair[1].states.length);
  const known=together(pair,false),quiet=together(pair,true);
  assert(known.length>=Math.max(...solo)&&quiet.length>=known.length);
  return {solo,early:known.length,late:quiet.length,
    size:pair[0].states.length,work:[known.expanded,quiet.expanded]};
}

export function possible(limit,budget,silent){
  if(budget>=(silent?limit.late:limit.early))return 2;
  return Number(budget>=Math.min(...limit.solo));
}
