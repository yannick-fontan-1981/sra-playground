import { orientations } from './visual-axes.mjs';

function box(rows,x,y,r=1){
  const c=rows[y-r]?.[x-r];
  if(c==null)return;
  for(let d=-r;d<=r;d++){
    if(rows[y+d]?.[x-r]!==c||rows[y+d]?.[x+r]!==c||
      rows[y-r][x+d]!==c||rows[y+r]?.[x+d]!==c)return;
  }
  return c;
}
function solid(rows,x,y){
  const c=box(rows,x,y);
  if(c!=null&&rows[y][x]===c)return c;
}

// Recognise a repeated binary separator by the shape of its stem
// and the common background. Read both words to their first gap.
function lists(rows){
  const groups=new Map();
  for(let y=1;y+1<rows.length;y++){
    const line=rows[y],up=rows[y-1],down=rows[y+1];
    for(let x=4;x+5<line.length;x++){
      const gate=line[x],paper=line[x-1];
      if(gate===paper||line[x+1]!==gate||line[x+2]!==paper||
        up[x]!==paper||down[x]!==paper||up[x+1]!==gate||down[x+1]!==gate)continue;
      const word=(k,dir)=>{
        const items=[];
        while(line[k-2*dir]===paper){
          const token=solid(rows,k,y);
          if(token==null||token===paper)break;
          items.push(token);
          k+=dir*4;
        }
        return items;
      };
      const from=word(x-3,-1).reverse(),to=word(x+4,1);
      if(!from.length||!to.length)continue;
      const left=x-4*from.length,right=x+4*to.length+1;
      const id=left+'/'+paper;
      if(!groups.has(id))groups.set(id,{left,paper,right,rules:[]});
      const list=groups.get(id);
      list.right=Math.max(list.right,right);
      list.rules.push({from,to,gate,y});
    }
  }
  return [...groups.values()].filter(g=>g.rules.length>=2&&
    new Set(g.rules.map(t=>t.y)).size===g.rules.length);
}

function count(rows,x,y,right,paper){
  let n=0;
  for(let i=x+2;i<right;i++){
    const c=rows[y][i];
    if(c===paper||rows[y-1][i]===c||rows[y+1][i]===c||
      rows[y][i-1]===c||rows[y][i+1]===c)continue;
    n++;
  }
  return n;
}
function catalogue(rows,list){
  const {rules,left,paper}=list;
  const words=new Set(rules.flatMap(r=>r.from));
  for(let x=1;x+1<left;x++){
    const items=[],seen=new Set();
    for(let y=1;y+1<rows.length;y++){
      const c=box(rows,x,y);
      if(c==null||c===paper||rows[y][x-2]===c||rows[y][x+2]===c||
        rows[y+2]?.[x]===c||rows[y-2]?.[x]===c)continue;
      if(rows[y][x]!==c&&rows[y][x]!==paper)continue;
      seen.add(c);
      items.push({x,y,c});
    }
    if(items.length<2||items.length!==seen.size||![...words].every(c=>seen.has(c)))continue;
    const dy=items[1].y-items[0].y;
    if(items.some(({y},i)=>y!==items[0].y+dy*i))continue;
    return items;
  }
}

function apparatus(rows,{paper,right,rules},items){
  const groups=new Map(),goals=[],switches=[];
  const inks=new Set(items.map(t=>t.c));
  for(let y=2;y+2<rows.length;y++){
    for(let x=right+3;x+2<rows[y].length;x++){
      const c=box(rows,x,y);
      if(c==null)continue;
      if(c!==paper&&rows[y][x]===paper){
        (inks.has(c)?goals:switches).push({x,y,c});
      }
      const frame=box(rows,x,y,2);
      if(frame==null||frame===c||frame===paper)continue;
      if(!groups.has(y))groups.set(y,[]);
      groups.get(y).push({x,y,frame,base:c,center:rows[y][x]});
    }
  }
  const slots=[];
  for(const g of groups.values()){
    if(!rules.some(t=>t.from.length===g.length))continue;
    if(g.every(q=>q.frame===g[0].frame&&q.base===g[0].base))slots.push(g);
  }
  if(!goals.length||!slots.length||!switches.length)return;
  for(const rule of rules){
    const matching=slots.filter(g=>g.length===rule.from.length);
    if(matching.length!==1)return;
    rule.slots=slots.indexOf(matching[0]);
    rule.price=2*rule.from.length+1;
  }
  return {slots,goals,switches};
}

export function readProduction(rows){
  // The separator fixes one axis. Resolve the remaining mirror by
  // ordering stations from transformation to delivery when possible.
  const center=ps=>ps.reduce((s,p)=>s+p.y,0)/ps.length;
  let fallback;
  for(const {local,basis}of orientations(rows)){
    for(const list of lists(local)){
      const items=catalogue(local,list);
      if(!items)continue;
      const system=apparatus(local,list,items);
      if(!system)continue;
      const scene={...list,items,basis,...system};
      if(center(system.goals)>center(system.slots.flat()))return scene;
      fallback??=scene;
    }
  }
  return fallback;
}

export function readStock(rows,scene){
  const {local,point}=orientations(rows,scene.basis).next().value;
  const {items,slots,switches,goals,left,paper}=scene;
  const stock=[],positions=new Map(),active=[];
  for(const {x,y}of items){
    const c=box(local,x,y);
    if(c==null||positions.has(c))return;
    positions.set(c,{x,y});
    const chosen=box(local,x,y,2);
    if(chosen!=null&&chosen!==paper)active.push(c);
  }
  if(active.length>1)return;
  for(const {c}of items){
    const t=positions.get(c);
    if(!t)return;
    const n=count(local,t.x,t.y,left,paper);
    stock.push([c,n]);
  }
  const loads=[];
  for(const g of slots){
    const load=[];
    for(const {x,y,frame,base,center}of g){
      if(box(local,x,y,2)!==frame)return;
      const v=solid(local,x,y);
      if(positions.has(v))load.push(v);
      else if(box(local,x,y)===base&&local[y][x]===center)load.push(null);
      else return;
    }
    loads.push(load);
  }
  const given=[];
  for(const {x,y,c}of goals){
    if(box(local,x,y)!==c)return;
    const v=local[y][x];
    if(v!==paper&&v!==c)return;
    given.push(v===c);
  }
  const lit=switches.map(({x,y})=>solid(local,x,y)??null);
  return {state:{stock,hand:active[0]??null,loads,given},positions,lit,point};
}
