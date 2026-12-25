import {orientations} from './visual-axes.mjs';
import {act,click,numberOf} from './law-program.mjs';
import {cells,owner} from './packing-system.mjs';

const local=(m,r)=>orientations(r,m.basis).next().value.local;
export function intrinsic(m,c){
  const d=numberOf(c);
  if(d===6){
    const [a,b]=m.basis.swap?[c.data.y,c.data.x]:[c.data.x,c.data.y];
    return click([m.basis.reverseX?m.g.W-1-a:a,m.basis.reverseY?m.height-1-b:b]);
  }
  return d<=4?act(m.axes.indexOf(d)+1):c;
}
export const allowance=(g,r)=>g.meter.filter(t=>r[t.y].slice(t.x,t.x+t.n).every(k=>k===t.ink)).length;
export function measurePacking(g,r){
  const {n,W,blocks}=g,occupied=blocks.map(()=>[]);
  for(const p of g.domain){
    const x=p%W,y=Math.floor(p/W);
    const freq=new Map();
    for(let dy=1;dy<n-1;dy++)for(let dx=1;dx<n-1;dx++){
      const v=r[y+dy][x+dx];freq.set(v,(freq.get(v)??0)+1);
    }
    const i=blocks.findIndex(t=>2*(freq.get(t.ink)??0)>(n-2)**2);
    if(i>=0)occupied[i].push(p);
  }
  const p=[],active=[];
  for(const [i,v]of occupied.entries()){
    const b=blocks[i];
    if(v.length!==b.profile.length)return;
    p[i]=Math.min(...v)-b.profile[0];
    if(b.profile.some(k=>!v.includes(p[i]+k)))return;
    const a=p[i]+b.profile[0];
    if(r[Math.floor(a/W)][a%W]!==b.border)active.push(i);
  }
  if(active.length>1)return;
  return {p,u:active[0]??-1,left:allowance(g,r)};
}
export function readPacking(m,c,n,w){
  const rows=local(m,n.rows),film=n.film??[],reset=numberOf(c)===7;
  const final=w?undefined:measurePacking(m.g,rows);
  const reloaded=!w&&!reset&&final?.left===m.g.meter.length;
  // Retain the full pose and the last debit BEFORE a success animation
  // changes panel or an exhausted attempt is restored.
  const end=(w||reloaded)&&film.length>1?local(m,film.at(-2)):rows;
  const immediate=w||reloaded?measurePacking(m.g,end):final;
  if(!immediate)return {final};
  const moved=immediate.p.join()!==m.state.p.join();
  const s=numberOf(c);
  const raw=w?'arrival':reset?'restart':reloaded?'exhausted':moved?'translated':s<=4?'refused':
    s===6&&owner(m.g,immediate,[c.data.x,c.data.y])<0?'empty':'selected';
  return {immediate,final,raw};
}
const shape={laws:['footprint'],coherences:['C05','C06','C14','C23'],onCredit:true};
const time={laws:['budget'],coherences:['C04','C06','C17'],onCredit:true};
const placement={laws:['reservation'],coherences:['C06','C21','C25','C28'],onCredit:true};
const preparation={laws:['preparation'],coherences:['C05','C09','C21'],onCredit:true};
const dock=(g,p)=>cells(g,p,0).filter(q=>g.gate.has(q));
export function packingQuestions(m,e){
  const {g}=m;
  const facts=[
    {...shape,relation:'all-rigid-poses',expect:e.poses,read:o=>o?.immediate?.p,
      rival:'the bounding rectangle is solid or the neighbour is carried along'},
    {...time,relation:'selected-identity',expect:e.selection,read:o=>o?.immediate?.u,
      compare:(a,u)=>u.includes(a),rival:'a repeated click deselects or cycling skips blocked identities'},
    {...time,relation:'reserve-at-contact',expect:e.left,read:o=>o?.immediate?.left,
      rival:'only successful translations cost one unit'},
    {...time,relation:'control-event',expect:e.raw,read:o=>o?.raw,
      rival:'a refusal is an immediate reset, or exhaustion preempts arrival'},
    {...placement,relation:'engaged-mask',expect:dock(g,e.poses),
      read:o=>o?.immediate&&dock(g,o.immediate.p),rival:'the hollow corner is a storage cell for a bystander'},
    {...shape,relation:'complete-docking',expect:e.won,read:(_o,_n,w)=>w,
      rival:'alignment or partial entry satisfies the receiver'}
  ];
  if(e.move){
    const proposed=[...new Set([...e.move.needs,...e.move.freed])];
    const occupancy=p=>proposed.map(q=>g.blocks.findIndex((_,i)=>cells(g,p,i).includes(q)));
    facts.push({...preparation,relation:'uses-of-contested-cells',expect:occupancy(e.poses),
      read:o=>o?.immediate&&occupancy(o.immediate.p),
      rival:'a piece drags a neighbour, exchanges places or occupies its absent corner'});
  }
  if(['restart','exhausted'].includes(e.raw))facts.push({...time,relation:'restored-control',
    expect:e.s,read:o=>o?.final,rival:'a retry keeps the previous selection or an earlier arrangement'});
  return facts;
}
