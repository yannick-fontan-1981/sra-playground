// Control and scoring only. Resolve the mechanics independently from
// the simulator and the consumer, then replay the exact public history.
import assert from 'node:assert/strict';
import {sha} from './continuing-draw.mjs';
import {apparatus} from './continuing-world.mjs';

const sum=(xs,f=x=>x)=>xs.reduce((s,t)=>s+f(t),0);
const group=(rows,k)=>Object.groupBy(rows,r=>r[k]);
const quantile=xs=>{
  if(!xs.length)return null;
  const sorted=xs.slice().sort((a,b)=>a-b);
  return [.5,.95,1].map(x=>sorted[Math.ceil(x*sorted.length)-1]);
};
function cost(xs){
  const out={};
  for(const r of xs)for(const [k,v]of Object.entries(r))out[k]=(out[k]??0)+v;
  return out;
}
export function statistics(rows){
  const ev=rows.flatMap(r=>r.steps);
  const times=ev.filter(t=>t.feedback).map(t=>t.feedback.time);
  const g=rows.map(t=>t.totals);
  const used=g.map(({timings,bills,...base})=>base);
  return {episodes:rows.length,bases:new Set(rows.map(t=>t.base)).size,credits:sum(rows,t=>Number(t.credit)),
    actions:sum(rows,t=>t.commands),stops:Object.fromEntries(Object.entries(group(rows,'end')).map(([k,v])=>[k,v.length])),
    undo:sum(ev,t=>Number(t.action?.d===7)),outcome:cost(used),peakWidth:Math.max(...g.map(t=>t.branches)),
    calls:cost(g.map(t=>t.bills)),timeByUse:cost(g.map(t=>t.timings)),decisionMs:quantile(ev.map(t=>t.elapsed)),
    cycleMs:quantile(times),startup:quantile(rows.map(t=>t.cost.load)),peak:Math.max(...rows.map(t=>t.cost.peak)),
    insideMs:sum(rows,t=>t.cost.agent),elapsed:sum(rows,t=>t.elapsed),cpu:sum(rows,t=>t.cost.totalCPU)};
}

function available(spec,t){
  const required=Object.fromEntries(spec.keys.common);
  const [direction,target]=spec.keys.pivot;
  if(t.surface==='beam'||t.surface==='vessel')required[direction]=t.surface==='vessel'?!target:target;
  if(t.mode!=='porous')required.lock=false;
  if(t.mode==='unlimited')return 1;
  if(t.mode==='spent')return 0;
  const contradiction=Object.entries(required).some(([k,v])=>t[k]!==v);
  return Number(contradiction===(t.mode==='flipped'));
}
function back(p,transform){
  let [x,y]=p;
  for(let i=0;i<(transform&3);i++)[x,y]=[y,63-x];
  if(transform&4)x=63-x;
  return [x,y];
}
function stateMachine(spec){
  const cost=spec.sites.map(t=>1+Number(t.deferred));
  const restored=spec.sites.map(t=>available(spec,t));
  const universe=spec.sites.map((_,i)=>i);
  const history=[];
  const visited=new Map();
  function feasible(indices,free,left){
    if(!indices.length)return true;
    if(!free||!left)return false;
    const k=[indices.join('.'),free,left].join('/');
    if(visited.has(k))return visited.get(k);
    const ok=indices.some(j=>cost[j]<=left&&feasible(indices.filter(i=>i!==j),free-1+restored[j],left-cost[j]));
    visited.set(k,ok);
    return ok;
  }
  let staged=null,left=spec.horizon,indices=universe,free=spec.quantity;
  function can(){
    // Settlement is compulsory before any undo. Its completion restores
    // the normal menu, including every still affordable earlier checkpoint.
    const balance=left-Number(staged!=null);
    if(balance<0)return false;
    const rest=staged==null?indices:indices.filter(i=>i!==staged);
    const after=staged==null?free:free+restored[staged];
    if(feasible(rest,after,balance))return true;
    if(!spec.rollback)return false;
    return history.some(([ids,q],i)=>balance>=history.length-i&&feasible(ids,q,balance-history.length+i));
  }
  function move(cmd){
    assert(left>0&&indices.length);
    left--;
    let i,signal;
    if(cmd.d===7){
      assert(staged==null&&spec.rollback&&history.length);
      [indices,free]=history.pop();
      return {undo:true};
    }
    if(staged!=null){
      assert.equal(cmd.d,spec.drawing.release);
      i=staged;staged=null;
    }else{
      assert.equal(cmd.d,6);
      const [x,y]=back(cmd.p,spec.drawing.motion);
      i=spec.drawing.positions.findIndex(p=>p.x===x&&p.y===y);
      if(!indices.includes(i)||!free)return {silent:true};
      history.push([indices,free]);
      --free;
      if(cost[i]===2){staged=i;return {held:i}}
    }
    indices=indices.filter(j=>j!==i);
    signal=!!restored[i];
    free+=Number(signal);
    return {settled:i,signal};
  }
  return {can,move,credit:()=>!indices.length,restored};
}
export function auditSeries(specs,rows){
  assert.equal(specs.length,rows.length);
  const results=[];
  for(const [i,r]of rows.entries()){
    const spec=specs[i];
    assert.equal(spec.base,r.base);assert.equal(spec.view,r.view);
    const w=apparatus(spec),control=stateMachine(spec);
    const reachable=control.can();
    const start=w.show();
    let state=sha(start),menu=start.menu,credit=false,count=0,ruined=null;
    assert.equal(state,r.opening);
    const calls=[];
    for(const e of r.steps){
      assert(!credit&&count<spec.horizon&&e.branches<=32);
      if(!e.action){assert.equal(e,r.steps.at(-1));break}
      assert(menu.includes(e.action.d));
      assert(e.feedback.width<=32);
      assert.equal(e.feedback.forecast,e.forecast);
      const answer=w.send(e.action);credit=answer.credit;
      const actual=control.move(e.action);
      calls.push(actual);
      if(e.feedback.result&&typeof e.feedback.result.signal==='boolean')
        assert.equal(actual.signal,e.feedback.result.signal);
      if(credit)assert(e.feedback.result?.signal===undefined);
      assert.equal(control.credit(),credit);
      ++count;
      if(reachable&&!control.can()&&ruined==null)ruined=count;
      const after=credit?{credit:true}:{credit:false,frame:answer.frame,menu:answer.menu};
      state=sha([state,e.action,after]);
      menu=answer.menu;
    }
    assert.equal(state,r.history);assert.equal(count,r.commands);
    assert.equal(r.credit,credit);
    if(credit)assert(reachable&&ruined==null);
    results.push({family:spec.category,stratum:spec.stratum,reachable,ruined,restores:control.restored,calls});
  }
  return results;
}

const act=r=>r.steps.map(e=>e.action);
export function difference(a,b){
  assert.equal(a.rows.length,b.rows.length);
  const changes=[],gains=[],losses=[];
  let aligned=0,same=0;
  for(const [i,r]of a.rows.entries()){
    const t=b.rows[i];
    assert.equal(r.opening,t.opening);
    if(r.credit&&!t.credit)losses.push(i);
    if(t.credit&&!r.credit)gains.push(i);
    if(r.history===t.history){same++;continue}
    const k=Math.max(r.steps.length,t.steps.length);
    const x=act(r),y=act(t);
    let j=0;
    while(j<k&&sha(x[j]??null)===sha(y[j]??null))j++;
    assert(j<k);
    const l=r.steps[j],h=t.steps[j];
    const price=l?.expense===h?.expense;
    const projects=l?.projects===h?.projects;
    if(price&&projects)aligned++;
    changes.push({i,j,left:x[j]??null,right:y[j]??null,price,projects,
      preference:l?.proposed===h?.proposed,from:r.credit,to:t.credit});
  }
  return {same,aligned,changes,gains,losses};
}
export function verifyIdentity(runs,policy){
  const out={};
  for(const [a,b]of [[policy,'permutation'],[policy,'direct'],[policy,'flat'],['cold','first'],
    ['cold','cache'],['cold','repeat'],['cold','detached'],['one','restoreOne'],['two','reloadTwo'],
    ['ancestor','ancestorDirect'],['right',policy],['ancestorRight','ancestor']]){
    if(!runs[a]||!runs[b])continue;
    out[a+'-'+b]=difference(runs[a],runs[b]);
  }
  return out;
}
