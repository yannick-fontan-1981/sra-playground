// Finite programs with exogenous reactions. Explanations are joint
// assignments to observable kinds. The evaluator also works for non-
// spatial inputs when supplied with a different step function.
import {indices,distinct,encoded,total} from './collections.mjs';
import {weightedSeparation} from './opportunity.mjs';
import {actionTable,cascade,origins,executeWord} from './inverse-images.mjs';

const opposite=[0,2,1,4,3];
const clockwise=[0,4,3,1,2];
export function inducedStep(ports,roles,i,d,oriented=false){
  const emit=(j,signal)=>{
    const direct=signal.dir??signal;
    const to=ports[j][direct];
    if(to==null)return;
    return {to,blocked:roles[to]==='barrier'||roles[to]==='repulsor',guard:signal.guard};
  };
  const react=(j,input,arrival)=>{
    const h=roles[j];
    if(h==='sink')return {terminal:true};
    if(h==='carry')return input;
    if(h==='rebound')return opposite[arrival.dir??arrival];
    if(h==='turn')return clockwise[arrival.dir??arrival];
    // A neighbouring field may create an additional impulse.
    for(const dir of [3,4,1,2]){
      const field=roles[ports[j][dir]];
      if(field==='attractor'||field==='repulsor')
        return {dir:field==='attractor'?dir:opposite[dir],guard:true};
    }
  };
  const signature=oriented?(place,signal)=>encoded([place,signal.dir??signal,!!signal.guard]):undefined;
  return cascade(i,d,emit,react,(oriented?8:1)*ports.length+1,signature);
}

export function assignments(kinds,domain,memory=[],limit=4096){
  let rows=[{binding:[],weight:1}];
  for(const k of distinct(kinds)){
    let next=[];
    for(const row of rows)for(const [value,prior]of domain){
      const binding=[...row.binding,[k,value]];
      if(memory.length&&!memory.some(m=>binding.every(([key,v])=>!m.has(key)||m.get(key)===v)))continue;
      next.push({binding,weight:row.weight*prior});
    }
    if(next.length>limit)next=next.sort((a,b)=>b.weight-a.weight).slice(0,limit);
    rows=next;
  }
  return rows.map(t=>({fields:new Map(t.binding),weight:t.weight}));
}
export function learnBindings(memory,patterns,limit=4096){
  const kept=new Map();
  for(const a of patterns)for(const older of memory.length?memory:[new Map()]){
    if(![...a].every(([k,v])=>!older.has(k)||older.get(k)===v))continue;
    const both=new Map([...older,...a]);
    kept.set(encoded([...both].sort(([a],[b])=>String(a).localeCompare(String(b)))),both);
    if(kept.size>limit)return memory;
  }
  return kept.size?[...kept.values()]:patterns;
}

const domain=[['neutral',2],['carry',1],['sink',1],['barrier',1],['repulsor',1],
  ['turn',0.5],['rebound',0.5],['attractor',0.5]];
export function theories(kinds,prior){
  const rows=assignments(kinds,domain,prior);
  return rows.length?rows:assignments(kinds,domain);
}
export function consider({colors,target,word,options,ports,models,open,oriented}){
  const goals=indices(colors.length).filter(i=>colors[i]===target);
  if(!goals.length||!models.length||!options.length)return [];
  const ranked=options.map(start=>({start,votes:new Map(),support:0,danger:0}));
  const mass=total(models.map(t=>t.weight));
  for(const {fields,weight}of models){
    const roles=colors.map(ink=>fields.get(ink));
    const links=open&&fields.get('cycle')===false?open:ports;
    const a=actionTable(colors.length,word,(i,d)=>inducedStep(links,roles,i,d,oriented));
    const proof=origins(a,word,goals);
    const viable=new Set(proof.viable);
    for(const q of ranked){
      const run=executeWord(a,word,q.start);
      const paths=run.path.map(t=>t.path),success=viable.has(q.start);
      const id=encoded([paths,run.end]);
      let vote=q.votes.get(id);
      if(!vote){
        vote={weight:0,paths,success,fields:[...fields],end:run.end,
          reasons:run.path.map(t=>t.stop),widths:proof.frontiers.map(t=>t.length),
          mergers:total(proof.steps.map(t=>t.mergers))};
        q.votes.set(id,vote);
      }
      vote.weight+=weight;
      if(success)q.support+=weight;
      if(run.end==null)q.danger+=weight;
    }
  }
  return ranked.map(q=>{
    const votes=[...q.votes.values()].sort((a,b)=>Number(b.success)-Number(a.success)||b.weight-a.weight);
    const information=weightedSeparation(votes.map(t=>t.weight),mass);
    return {start:q.start,vote:votes[0],coverage:q.support/mass,risk:q.danger/mass,information,
      utility:(q.support-q.danger/2)/mass+information/(word.length+1)};
  }).sort((a,b)=>b.utility-a.utility||a.start-b.start);
}

export function explanation(h,origin,{credit,paths,ends}){
  return h.models.filter(({fields})=>{
    const roles=h.colors.map(c=>fields.get(c));
    let end=origin;
    const links=h.open&&fields.get('cycle')===false?h.open:h.ports;
    for(const [i,d]of h.word.entries()){
      const q=inducedStep(links,roles,end,d,h.oriented);
      if(!q||paths?.[i]&&encoded(paths[i])!==encoded(q.path))return false;
      const point=q.path.at(-1);
      if(ends?.[i]!=null&&ends[i]!==point)return false;
      if(q.end==null)return !credit&&!(ends?.length>i+1||paths?.length>i+1);
      end=q.end;
    }
    return (h.colors[end]===h.target)===credit;
  });
}
