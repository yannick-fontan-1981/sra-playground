import {lineWindows} from '../logos-engine/v6-supported-lines.ts';
import {open,own,other} from './line-series.mjs';
import {range} from './law-program.mjs';

export function segments(n){
  const cells=range(n).map(()=>range(n));
  return lineWindows(cells,n).map(a=>a.map(([x,y])=>x+n*y));
}
export const free=b=>Array.from(b,(t,i)=>t===open?i:-1).filter(i=>i>=0);
export const put=(b,p,role)=>b.slice(0,p)+role+b.slice(p+1);
export const aligned=(lines,b,role)=>lines.some(s=>s.every(i=>b[i]===role));
export const threats=(lines,b,r)=>free(b).filter(i=>aligned(lines,put(b,i,r),r));
export function forks(lines,b,r){
  return free(b).filter(i=>{
    const after=put(b,i,r);
    return !aligned(lines,after,r)&&threats(lines,after,r).length>1;
  });
}
const inverse=x=>x===own?other:own;

// These supports are alternatives. A move in a support never identifies
// an opponent. In particular, unrestricted replies can mimic every rule.
export const policies=['unrestricted','avoids-tactics','immediate','central','forks','optimal'];
function preference(n,p){
  const x=p%n,y=Math.floor(p/n);
  if(2*x===n-1&&2*y===n-1)return 'centre';
  if((x===0||x===n-1)&&(y===0||y===n-1))return 'corner';
  return 'other';
}
export class LinesOfPlay{
  constructor(n,opening){
    this.n=n;
    this.opening=opening;
    this.lines=segments(n);
    this.values=new Map();
    this.profiles=new Map();
    this.solved=new Map();
  }
  // Local minimax has no continuation on a later board. It is useful
  // as one model of an opponent, and separately as an ablation.
  local(b,role){
    const k=role+b;
    if(this.values.has(k))return this.values.get(k);
    const scores=free(b).map(p=>{
      const a=put(b,p,role);
      return {p,v:aligned(this.lines,a,role)?1:-this.local(a,inverse(role)).v};
    });
    const v=scores.length?Math.max(...scores.map(s=>s.v)):0;
    const out={v,support:scores.filter(t=>t.v===v).map(t=>t.p)};
    this.values.set(k,out);
    return out;
  }
  support(b){
    if(this.profiles.has(b))return this.profiles.get(b);
    const all=free(b),wins=threats(this.lines,b,other),blocks=threats(this.lines,b,own);
    const immediate=wins.length?wins:blocks.length?blocks:all;
    const avoid=all.filter(p=>!blocks.includes(p));
    const quiet=avoid.filter(p=>!wins.includes(p));
    const pool=quiet.length?quiet:avoid.length?avoid:all;
    const edges=pool.filter(p=>preference(this.n,p)==='other');
    const select=all.filter(p=>preference(this.n,p)!=='other')
      .sort((i,j)=>Number(preference(this.n,i)==='corner')-Number(preference(this.n,j)==='corner'));
    const central=immediate!==all?[immediate[0]]:select.length?[select[0]]:all;
    const force=[wins,blocks,forks(this.lines,b,other),forks(this.lines,b,own)].find(a=>a.length);
    const r={unrestricted:all,'avoids-tactics':edges.length?edges:pool,immediate,central,
      forks:force??central,optimal:this.local(b,other).support};
    this.profiles.set(b,r);
    return r;
  }
  turns(i,b,p,policy='unrestricted'){
    const a=put(b,p,own);
    const finish=(board,reply)=>{
      const x=aligned(this.lines,board,own),o=aligned(this.lines,board,other),draw=!x&&!o&&!board.includes(open);
      const result=x?'credit':o?'loss':draw?i+1<this.opening.length?'next':'draw':'play';
      return {i,p,a,reply,board,result};
    };
    if(aligned(this.lines,a,own)||!a.includes(open))return [finish(a,null)];
    const replies=policy==='unrestricted'?free(a):this.support(a)[policy];
    return replies.map(q=>finish(put(a,q,other),q));
  }
  // For each legal reply evaluate the best subsequent action, rather
  // than requiring a single fixed continuation for the whole tree.
  rank(i,b,policy='unrestricted',horizon=this.opening.length){
    const key=policy+'/'+horizon+'/'+i+'/'+b;
    if(this.solved.has(key))return this.solved.get(key);
    const moves=free(b).map(p=>{
      const branches=this.turns(i,b,p,policy);
      const futures=branches.map(t=>{
        if(t.result==='play')return this.rank(i,t.board,policy,horizon)[0];
        if(t.result==='next'&&i+1<horizon)return this.rank(i+1,this.opening[i+1],policy,horizon)[0];
        const value=t.result==='credit'?1:t.result==='loss'?-1:0;
        return {value,cost:0,mean:0,chance:Number(value===1),defeat:Number(value<0)};
      });
      const average=fn=>futures.reduce((s,t)=>s+fn(t),0)/futures.length;
      const value=Math.min(...futures.map(t=>t.value));
      return {p,value,cost:1+Math.max(...futures.map(t=>t.cost)),chance:average(t=>t.chance),
        defeat:average(t=>t.defeat),mean:1+average(t=>t.mean),replies:futures.length,
        threats:threats(this.lines,branches[0].a,own),risks:threats(this.lines,branches[0].a,other)};
    });
    // A probability is only a tie breaker, conditional on uniform draws
    // inside the assumed support. It is not a promise about the host.
    moves.sort((a,b)=>b.value-a.value||(a.value===1?a.cost-b.cost:0)||
      a.defeat-b.defeat||b.chance-a.chance||a.mean-b.mean||b.threats.length-a.threats.length||a.p-b.p);
    this.solved.set(key,moves);
    return moves;
  }
}
export function updateProfiles(m,board,reply){
  const supports=m.play.support(board);
  const weights=m.posterior.map((w,i)=>{
    const set=supports[policies[i]];
    return set.includes(reply)?w/set.length:0;
  });
  const norm=weights.reduce((s,v)=>s+v,0);
  if(norm)m.posterior=weights.map(t=>t/norm);
}
export const priors=()=>policies.map(()=>1/policies.length);
export function decision(m,options={}){
  const {play,s:{index:i,fields},posterior}=m,b=fields[i];
  if(!b||i<0)return;
  const horizon=options.local?i+1:play.opening.length;
  const legal=play.rank(i,b,'unrestricted',horizon);
  if(!legal.length)return;
  const value=legal[0].value;
  const usable=legal.filter(t=>t.value===value&&(value!==1||t.cost===legal[0].cost));
  // First protect the guarantee AND its worst-case cost. Only then
  // compare opportunities to finish here, even with a safe fallback.
  if(options.uniform||usable.length===1||value===1&&options.costOnly)return legal[0];
  const weighted=usable.map(t=>{
    let expected=0;
    for(const [j,w] of posterior.entries()){
      if(!w)continue;
      const move=play.rank(i,b,policies[j],i+1).find(r=>r.p===t.p);
      expected+=w*(move.chance-move.defeat);
    }
    const visits=m.failed?.get(i+'/'+b+'/'+t.p)??0;
    return {...t,expected,visits};
  });
  return weighted.sort((a,b)=>a.visits-b.visits||
    (Math.abs(b.expected-a.expected)>1e-12?b.expected-a.expected:0))[0];
}
