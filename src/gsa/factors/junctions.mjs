// Local ports support two kinds of inverse inference. If contacts already
// agree, read ordered branches and ask how far a process should extend.
// If a seam is broken, recover an arrangement with mutual contacts.
// Both are assignments to the same signed conservation constraints.
import {total as full} from './collections.mjs';
import {meshes} from './mesh.mjs';
import {by} from './scene.mjs';
import {solve,minimize} from './balance.mjs';
import {reservePrefixes} from './reserved-prefixes.mjs';
import {prefixDomain,marginalPlan,marginTotals} from './marginal-plan.mjs';
import {cornerFocus,viaFocus} from './propagation.mjs';
import {closure,spin,conduit,operate,delta,reading,feedback} from './propagation.mjs';
export {spin};

const cross=[[0,-1],[1,0],[0,1],[-1,0]];
// A Boolean port at the midpoint can account for at most one
// contiguous contact there. A coarse tiling across a finer lattice
// can otherwise convert unrelated separators into proposed links.
function representable(side,bg,c){
  const first=side.findIndex(v=>v!==bg);
  if(first<0)return true;
  if(side[c]===bg)return false;
  const last=side.findLastIndex(v=>v!==bg);
  for(let i=first+1;i<last;i++)if(side[i]===bg)return false;
  return true;
}
const profile=(lines,v,exact)=>{
  const b=lines.length-1,c=Math.floor(b/2);
  if(exact){
    const sides=[lines[0],lines[b],lines.map(r=>r[0]),lines.map(r=>r[b])];
    if(!sides.every(side=>representable(side,v,c)))return;
  }
  return [lines[0][c],lines[c][b],lines[b][c],lines[c][0]].map(x=>+(x!==v));
};
// A uniform frame can be a cursor drawn over an edge. Strip that
// layer only when it obscures the whole perimeter of the square.
export function measured(s,[x,y,r,b],bg,exact=false){
  let a=s.rows.slice(y,b+1).map(row=>row.slice(x,r+1));
  while(a.length>3&&a[0][0]!==bg){
    const rim=a[0][0];
    if(!a.every((row,i)=>i>0&&i<a.length-1?row[0]===rim&&row.at(-1)===rim:row.every(v=>v===rim)))break;
    a=a.slice(1,-1).map(row=>row.slice(1,-1));
  }
  return profile(a,bg,exact);
}
export function network(g,exact=false){
  const corners=g.cells.flatMap(({lines:a})=>[a[0][0],a[0].at(-1),a.at(-1)[0],a.at(-1).at(-1)]);
  const [bg,ground]=[...by(corners,t=>t)].sort((a,b)=>b[1].length-a[1].length)[0];
  if(ground.length*4<corners.length*3)return;
  const ports=g.cells.map(({lines})=>profile(lines,bg,exact));
  if(ports.some(p=>!p))return;
  const sides=g.indices.map(i=>cross.map(v=>g.neighbor(i,v)));
  if(ports.some(a=>!full(a))||!ports.some(a=>full(a)<3))return;
  const mass=g.cells.map(({lines})=>lines.flat().filter(x=>x!==bg).length);
  const leaks=ports.reduce((sum,a,i)=>sum+full(a.map((n,d)=>n&&ports[sides[i][d]]?.[d^2]!==1?1:0)),0);
  return {bg,ports,sides,mass,leaks,exact};
}

export function rotations(g,{sides,ports,leaks,bg,exact},left,sense=1,contrasts=false,widen=false){
  const n=ports.length,links=full(ports.map(full));
  if(links%2||links<2*(n-1)||!widen&&(!leaks||!ports.some(a=>full(a)===1)))return;
  if(!leaks&&closure(sides,ports).groups.length===1)return;
  const rows=[[0,left]];
  const pairs=sides.map((side,i)=>side.map(j=>j>i?rows.push([0])-1:undefined));
  const domains=ports.map((a,i)=>{
    const orbit=[],seen=new Set();
    for(let k=0;k<4;k++){
      const b=spin(a,k*sense),key=b.join('');
      if(seen.has(key))break;
      seen.add(key);
      if(b.some((v,d)=>v&&sides[i][d]==null))continue;
      const terms=[[0,k]];
      for(let d=0;d<4;d++)if(b[d]){
        const j=sides[i][d];
        terms.push(j>i?[pairs[i][d],1]:[pairs[j][d^2],-1]);
      }
      orbit.push({turns:k,edges:b,terms});
    }
    return orbit;
  });
  const accept=a=>closure(sides,a.map(t=>t.edges)).groups.length===1;
  const result=widen?minimize(domains,rows,{price:t=>t.turns,ceiling:left,accept}):solve(domains,rows,{accept});
  if(!result?.choice)return;
  const {choice,nodes,reductions,balances}=result;
  // Try to separate "sealed" from "connected" without changing the
  // inventory. The same local rotations, port equations and price
  // bound apply. An unsuccessful bounded search proves no implication.
  let comparison;
  if(contrasts){
    const rival=solve(domains,rows,{limit:1024,accept:a=>closure(sides,a.map(t=>t.edges)).groups.length>1});
    if(rival){
      const alt=closure(sides,rival.choice.map(t=>t.edges));
      comparison={turns:rival.choice.map(t=>t.turns),components:alt.groups.length,
        cycles:alt.cycles,leaks:alt.leaks};
    }
  }
  const steps=choice.flatMap(({turns},i)=>{
    const {p,bbox}=g.cells[i];
    return Array.from({length:turns},(_,j)=>({
      command:{d:6,p},to:i,box:bbox,
      ports:{bg,...exact&&{exact},before:spin(ports[i],sense*j),after:spin(ports[i],sense*(j+1))}
    }));
  });
  return {steps,support:links/2,proof:{law:'reciprocity',box:g.box,step:g.step,
    places:n,links:links/2,leaks,nodes,reductions,balances,sense,
    ...widen&&{cost:result.cost,optimal:result.optimal,cycles:links/2-n+1},...comparison&&{comparison}}};
}

// Read a unary scale at either margin. An explicit hollow token can
// denote zero. Require the perpendicular margins to agree on quantity.
function margins(s,g,axis){
  const size=axis?g.m:g.n,start=g.box[axis],o=axis^1;
  const bands=[];
  for(const d of [-1,1]){
    const border=g.box[o+(d>0?2:0)];
    const candidates=s.objects.filter(t=>{
      const offset=d*(t.p[o]-border);
      const along=t.p[axis]-start;
      return t.scale<g.step&&offset>0&&along>0&&along<size*g.step&&
        Math.abs(along%g.step-g.step/2)<=1&&!t.container?.bounded;
    });
    for(const marks of by(candidates.filter(t=>t.rectangular),t=>t.kind).values()){
      const a=Array(size).fill(0);
      for(const t of marks)a[Math.floor((t.p[axis]-start)/g.step)]++;
      const points=a.map((v,i)=>(v?marks:candidates.filter(t=>t.encloses.length)).filter(t=>
        Math.floor((t.p[axis]-start)/g.step)===i).map(t=>t.mask?.length?[t.x+t.mask[0][0],t.y+t.mask[0][1]]:t.p));
      if(points.every(p=>p.length))bands.push({quota:a,points});
    }
  }
  return bands;
}

export function branches(s,g,{sides,ports,leaks,mass},left,observe=false,widen=false,exclusive){
  if(leaks||ports.some(a=>full(a)>2))return;
  const domains=[];
  for(const path of closure(sides,ports).groups){
    const ends=path.filter(i=>full(ports[i])===1).sort((i,j)=>mass[j]-mass[i]);
    if(ends.length!==2||mass[ends[0]]===mass[ends[1]])return;
    const seq=[ends[0]];
    for(const i of seq)for(let d=0;d<4;d++)if(ports[i][d]&&!seq.includes(sides[i][d]))seq.push(sides[i][d]);
    if(widen){
      domains.push(prefixDomain(seq,i=>{
        const [x,y]=g.coord(i);
        return [[x,1],[g.n+y,1]];
      }));
      continue;
    }
    const a=[{terms:[],prefix:[]}];
    const terms=[[g.n+g.m,1]],prefix=[];
    for(const i of seq){
      const [x,y]=g.coord(i);
      terms.push([x,1],[g.n+y,1]);prefix.push(i);
      a.push({terms:[...terms],prefix:[...prefix]});
    }
    domains.push(a);
  }
  for(const horizontal of margins(s,g,0))for(const vertical of margins(s,g,1)){
    const x=horizontal.quota,y=vertical.quota;
    if(!marginTotals([x,y]).possible)continue;
    const limits=x.concat(y).map(k=>[k]);
    const fresh=widen&&exclusive&&observe&&new Set(g.cells.map(({p:[a,b]})=>s.rows[b][a])).size===1;
    const reduced=fresh?reservePrefixes(domains,g.coord,x,y,exclusive):undefined;
    if(reduced?.impossible)continue;
    const result=widen?marginalPlan(reduced?.open??domains,limits,left):solve(domains,[...limits,[0,left]]);
    if(!result?.choice)continue;
    const {choice,nodes,reductions,balances}=result;
    const priority=reduced?.proof.priority;
    const order=priority?choice.slice():choice;
    if(priority)order.unshift(...order.splice(priority.k,1));
    const steps=order.flatMap(({prefix})=>{
      if(!prefix.length)return [];
      const i=prefix.at(-1),{p,bbox}=g.cells[i];
      return [{command:{d:6,p},to:i,box:bbox,sites:prefix.map(j=>g.cells[j].p)}];
    });
    if(steps.length)return {steps,support:full(x)+domains.length,
      ...observe&&{structure:{x,y,paths:domains.map(a=>a.at(-1).prefix),
        marks:horizontal.points.concat(vertical.points)}},proof:{
      law:'marginals',box:g.box,step:g.step,x,y,chains:domains.length,nodes,reductions,balances,
      ...reduced&&{exclusive:reduced.proof},...widen&&{margins:result.proof}}};
  }
}

export function project(s,g,net,p){
  const cfg=conduit(s,g,net,p.structure??{sense:p.proof.sense});
  if(!cfg||!p.structure&&p.proof.sense==null)return;
  const route=[];
  let prior=cfg.initial;
  cfg.calibration=new Map();
  if(cfg.paths)feedback(prior.show.compare,reading(cfg,s,measured)?.inks,cfg.calibration,true);
  for(const step of p.steps){
    const next=operate(cfg,prior,step.command);
    if(!next||next.show.complete!==(step===p.steps.at(-1)))return;
    route.push({before:prior,after:next,effect:delta(prior,next)});
    prior=next;
  }
  return {cfg,route,goal:prior};
}
export function proposals(s,menu,left,options={}){
  const widen=!!options.networkLaws;
  if(!menu.includes(6)&&!(widen&&menu.includes(5)))return [];
  const out=[];
  const enabled=options.relative!==false&&!options.noFlow;
  for(const g of meshes(s)){
    const net=network(g,options.exactSides);if(!net)continue;
    const add=p=>{
      if(!p)return;
      if(enabled)p.process=project(s,g,net,p);
      if(widen&&p.process)p.process.cfg.scope=[];
      if(!menu.includes(6)){
        const cfg=p.process?.cfg;
        if(!cfg)return;
        const focus=cornerFocus(g.cells,net.bg,s.rows);
        if(focus===null)return;
        cfg.menu=menu.slice();
        cfg.initial={...cfg.initial,focus};
        const bound=viaFocus(cfg,cfg.initial,p.steps,menu,left);
        if(!bound)return;
        p.proof.selectionCost=bound.steps.length-p.steps.length;
        p.process={cfg,route:bound.route,goal:bound.goal};p.steps=bound.steps;
      }
      out.push(p);
    };
    if(!options.noMargins){
      add(branches(s,g,net,left,enabled,widen,
        options.exclusive&&{prefer:options.exclusive.prefer&&menu.includes(6)&&enabled}));
    }
    if(!options.noPortAgreement){
      for(const sense of [1,-1]){
        add(rotations(g,net,left,sense,options.comparisons,widen));
      }
    }
  }
  return out;
}
