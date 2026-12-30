// Invent a purpose conditioned on what the individual operations cannot
// achieve. Neither composite response is provided to this reasoner.
import {learnFromTests} from './order-conditions.mjs';
import {answer} from './transfer-questions.mjs';

const unique=rows=>[...new Set(rows.flatMap(t=>t.slice(2).flat()))].sort();
const order=m=>Number(!!(m&2))-Number(!!(m&4));
const avg=values=>values.reduce((x,y)=>x+y,0)/values.length;
function table(rows){
  if(!rows.length||!rows.every(t=>t.length===4&&t.every(a=>Array.isArray(a))))
    throw Error('Incomplete alternative law');
  return {expected:[0,1].map(j=>rows.map(t=>answer(t[j]))),
    cells:unique(rows).map(need=>{
      const masks=rows.map(t=>(+t[2].includes(need)*2+ +t[3].includes(need)*4)||1);
      const newOnly=masks.map((m,i)=>rows[i][0].includes(need)||rows[i][1].includes(need)?1:m);
      return {need,masks,newOnly};
    })};
}
export function hypothesize(rows,observations=[]){
  if(observations.length>2||new Set(observations.map(t=>t.j)).size!==observations.length||
    observations.some(t=>![0,1].includes(t.j)||!Array.isArray(t.facts)))throw Error('Isolated observations only');
  const {expected,cells}=table(rows);
  const scores={whole:0,emergent:0,proximity:0,proximityNew:0,unrevised:0,anticipated:0};
  for(const {need,masks,newOnly}of cells){
    const q={masks,need};
    const known=observations.some(t=>t.facts.includes(need));
    const vote=(priority,query=q)=>avg(learnFromTests(query,expected,observations,priority).map(order));
    const directed=vote(true),similarity=vote(false);
    scores.whole+=directed;
    scores.proximity+=similarity;
    const prior=avg(newOnly.map(order));scores.anticipated+=prior;
    if(known)continue;
    scores.unrevised+=avg(masks.map(order));
    scores.emergent+=observations.length===2?directed:vote(true,{need,masks:newOnly});
    scores.proximityNew+=observations.length===2?similarity:vote(false,{need,masks:newOnly});
  }
  return scores;
}
export function symmetric(left,right){
  const scores={};
  for(const k of Object.keys(left)){
    const diff=left[k]-right[k];
    scores[k]=Math.abs(diff)<1e-9?0:diff/2;
  }
  return scores;
}
export function imagineOrder(forward,backward,simple){
  if(!Array.isArray(simple)||simple.length!==2)throw Error('Two simple responses required');
  const score=(a,b,views,entries)=>{
    const local=entries.map(j=>({j,facts:views[j]}));
    const other=local.map(t=>({...t,j:1-t.j}));
    return symmetric(hypothesize(a,local),hypothesize(b,other));
  };
  const [l,r]=simple;
  const none=score(forward,backward,simple,[]);
  const initial=score(forward,backward,simple,[0]).emergent;
  const second=score(forward,backward,simple,[1]).emergent;
  const both=score(forward,backward,simple,[0,1]);
  // Equal mass on the two orientations of each donor row. The effects
  // of the two tests can still disambiguate their alignment.
  const bothWays=[...forward,...backward].flatMap(([a,b,ab,ba])=>[[a,b,ab,ba],[b,a,ba,ab]]);
  const unbound=score(bothWays,bothWays,simple,[0,1]);
  const active=+l.includes('visible change')- +r.includes('visible change');
  return {active,quantity:l.length-r.length,cold:none.anticipated,allCold:none.whole,
    first:initial,second,whole:both.whole,emergent:both.emergent,
    proximity:both.proximity,proximityNew:both.proximityNew,
    unrevised:both.unrevised,unbound:unbound.emergent};
}
