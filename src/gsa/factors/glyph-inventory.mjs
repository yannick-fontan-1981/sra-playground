// Link a printed relation to independently visible quantities and
// vacancies. Derive the unit, positions and number of arguments from
// repeated structures. A selected item and a free unit are different.
import {by} from './scene.mjs';
import {printed,alignedView,rim} from './printed-relations.mjs';

const single=items=>items.length===1?items[0]:undefined;
const center=(rows,t)=>rows[t.p[1]][t.p[0]];
const span=t=>[t.r-t.x,t.b-t.y];
const token=t=>[t.ink,...span(t)].join('/');
const empty=(rows,t,v)=>center(rows,t)===v&&rim(rows,t)===t.ink;
function solid(rows,t){
  const c=rows[t.y][t.x];
  for(let y=t.y;y<=t.b;y++)for(let x=t.x;x<=t.r;x++)if(rows[y][x]!==c)return;
  return c;
}
const inside=(s,t,left)=>s.solid&&s.x>t.r&&s.r<left&&s.y>=t.y&&s.b<=t.b&&
  s.r-s.x<t.r-t.x&&s.b-s.y<t.b-t.y;

// A count reading has to account for filled and vacant entries using
// the same tally shape in the same relative region of each row.
function* inventories(g){
  const {left,paper,rows,badges,symbols,rules}=g;
  for(const entries of by(badges.filter(t=>t.r<left),t=>t.x).values()){
    const types=new Set(entries.map(t=>t.ink));
    if(types.size!==entries.length||entries.length<2||types.has(paper))continue;
    if(!rules.every(r=>r.from.every(v=>types.has(v))))continue;
    if(!entries.every(t=>t.solid||empty(rows,t,paper)))continue;
    const candidates=symbols.filter(t=>t.ink!==paper&&entries.some(e=>inside(t,e,left)));
    const ticks=[...by(candidates,token)].filter(([,items])=>
      entries.every(e=>items.some(t=>inside(t,e,left))===e.solid));
    const unique=single(ticks);
    if(unique)yield {entries,types,tally:unique[0]};
  }
}
function* arrangements(g){
  const {paper,rows,rules}=g;
  for(const {entries,types,tally}of inventories(g)){
    const goals=[],controls=[],ports=[];
    for(const t of g.badges)if(t.x>g.right){
      const surround=rim(rows,t,1);
      if(types.has(t.ink)){
        if(empty(rows,t,paper))goals.push(t);
      }else if(surround!=null&&surround!==paper&&surround!==t.ink){
        ports.push({...t,surround,center:center(rows,t)});
      }else if(empty(rows,t,paper))controls.push(t);
    }
    if(!goals.length||!controls.length||!ports.length)continue;
    const stations=[...by(ports,t=>[t.y,t.surround,t.ink].join('/')).values()]
      .map(group=>group.sort((a,b)=>a.x-b.x));
    const binding=rules.map(r=>single(stations.map((group,k)=>({group,k}))
      .filter(t=>t.group.length===r.from.length))?.k);
    if(binding.includes(undefined))continue;
    const vocabulary=new Set([...types,...rules.flatMap(t=>t.to)]);
    const links=rules.map((r,i)=>({...r,slots:binding[i],price:2*r.from.length+1}));
    yield {paper,frame:g.frame,left:g.left,rules:links,types:[...vocabulary].sort((a,b)=>a-b),
      entries,tally,goals:goals.map(t=>({...t,c:t.ink})),controls,stations};
  }
}
export function readLedger(s){
  const models=[];
  for(const table of printed(s))for(const g of arrangements(table)){
    const v=balances(s,g);
    if(v&&v.state.hand==null)models.push({g,...v});
  }
  return single(models);
}

export function balances(s,g){
  const view=alignedView(s,g.frame);
  if(!view)return;
  const {rows,symbols,point}=view;
  const ticks=symbols.filter(t=>t.solid&&token(t)===g.tally);
  const positions=new Map(),stock=Array(g.types.length).fill(0),carried=[];
  for(const t of g.entries){
    const c=rim(rows,t),k=g.types.indexOf(c);
    if(k<0||positions.has(c))return;
    const border=rim(rows,t,1);
    if(border!=null&&border!==g.paper)carried.push(c);
    positions.set(c,t.p);
    stock[k]=ticks.filter(d=>inside(d,t,g.left)).length;
  }
  if(carried.length>1)return;
  const loads=[];
  for(const group of g.stations){
    const row=[];
    for(const t of group){
      if(rim(rows,t,1)!==t.surround)return;
      const fill=solid(rows,t);
      if(g.types.includes(fill))row.push(fill);
      else if(rim(rows,t)===t.ink&&center(rows,t)===t.center)row.push(null);
      else return;
    }
    loads.push(row);
  }
  const satisfied=[];
  for(const t of g.goals){
    if(rim(rows,t)!==t.ink)return;
    const ink=center(rows,t);
    if(ink!==g.paper&&ink!==t.ink)return;
    satisfied.push(ink===t.ink);
  }
  const available=g.controls.map(t=>solid(rows,t)??null);
  return {point,positions,available,state:{stock:g.types.map((c,i)=>[c,stock[i]]),
    hand:carried[0]??null,loads,given:satisfied}};
}
