// Bind a request to reach a distinct enclosure to paths on any
// supported grid. In the absence of direction marks, a fresh field
// between complementary endpoints suggests an obligation to cover it.
import {products,coupled} from './products.mjs';
import {alternateJourney,JourneyStudy} from './journey-study.mjs';
import {meshes} from './mesh.mjs';
import {unit,by,move} from './scene.mjs';
import {bindDirections,navigation} from './path-options.mjs';
import {descent,slices} from './continuations.mjs';
import {expectations} from './itinerary-feedback.mjs';
import {tour,bearing} from './itinerary.mjs';

export function changed(rows,other,b){
  for(let y=b[1];y<=b[3];y++)for(let x=b[0];x<=b[2];x++)if(rows[y][x]!==other[y][x])return true;
  return false;
}
const blank=t=>t.colors[0];
function encircled(t,bg){
  const p=t.lines,n=p.length;
  const k=p[Math.floor(n/2)][Math.floor(n/2)];
  if(k!==bg)return false;
  // Empty centre with a complete contrasting frame inside the cell.
  for(let v=0;v*2<n-1;v++){
    const ink=p[v][v],w=n-1-v;
    if(ink===bg)continue;
    let full=true;
    for(let i=v;i<=w;i++)if([p[v][i],p[w][i],p[i][v],p[i][w]].some(c=>c!==ink))full=false;
    if(full)return true;
  }
  return false;
}
function border(s,g,i,d){
  const {step}=g,[dx,dy]=d,[x,y]=g.cells[i].p;
  return dy?[x,dy>0?g.cells[i].t+step:g.cells[i].t]:
    [dx>0?g.cells[i].l+step:g.cells[i].l,y];
}
export function blocked(s,g,i,d,bg){
  const [x,y]=border(s,g,i,d),[u,v]=d,a=s.rows[y][x];
  if(a===bg)return false;
  for(let k=-1;k<=1;k++)for(let h=-1;h<=1;h++)
    if(s.rows[y+v*k+u*h]?.[x+u*k+v*h]!==a)return false;
  return true;
}
export function describeField(s,g,mixed=false){
  const {cells}=g;
  if(g.fit<.55||cells.length<4)return;
  const [[bg,majority]]=[...by(cells,blank)].sort((a,b)=>b[1].length-a[1].length);
  if(majority.length<cells.length-2)return;
  const exits=cells.filter(t=>encircled(t,bg));
  if(exits.length!==1)return;
  const goal=exits[0].i;
  const way=cells.map(t=>bearing(t.lines));
  const arrows=way.filter(Boolean).length;
  const partial=mixed&&arrows>=2&&arrows<cells.length-1&&!way[goal];
  const directed=arrows===cells.length-1&&!way[goal]||partial;
  if(!directed&&arrows)return;
  const occupied=cells.filter(t=>t.i!==goal&&(directed?blank(t)!==bg:s.rows[t.p[1]][t.p[0]]!==bg));
  if(occupied.length!==1)return;
  const start=occupied[0].i;
  if(!directed){
    if(occupied[0].colors.length<3)return;
    for(const t of cells)if(t.i!==goal&&t.i!==start){
      // A wall can project into a square. Ignore only peripheral ink.
      const k=Math.max(1,Math.floor(g.step/5));
      if(t.lines.slice(k,-k).some(line=>line.slice(k,-k).some(c=>c!==bg)))return;
    }
  }
  const edges=cells.map(t=>{
    const out=[];
    if(t.i===goal)return out;
    const ray=directed&&way[t.i];
    for(const d of ray?[ray]:unit.slice(1)){
      for(let k=1;;k++){
        const to=g.neighbor(t.i,d,k);
        if(to==null||!ray&&blocked(s,g,t.i,d,bg))break;
        const [a,b]=cells[start].p;
        out.push({to,command:{d:6,p:cells[to].p},box:cells[to].bbox,
          ...directed&&{into:s.rows[b][a]}});
        if(!ray)break;
      }
    }
    return out;
  });
  return {edges,start,goal,sites:cells.map(t=>t.p),required:directed?[]:g.indices,box:g.box,step:g.step,
    support:directed?arrows:cells.length,law:directed?'directed':'coverage',...partial&&{partial:true}};
}
export function route(model,left,derive=true,library,exclusive){
  const result=(derive&&library?.recall(model,left))||(derive&&(model.law==='directed'?
    descent(model,left):slices(model,left)))||tour({...model,limit:left,propagate:derive,exclusive});
  if(!result?.path.length)return;
  const {edges,start,goal,required,box,step,support,law}=model;
  return {steps:result.path,support,proof:{law,box,step,places:edges.length,
    edges:edges.reduce((n,t)=>n+t.length,0),start,goal,obligations:required.length,
    ...model.domains&&{domains:model.domains,samples:model.samples},expanded:result.expanded,cuts:result.cuts,
    ...result.exclusive&&{exclusive:result.exclusive},backward:result.backward,forced:result.forced,eliminations:result.eliminations,construction:result.construction}};
}
export function proposals(s,menu,left,options={},library,journeys){
  const point=menu.includes(6);
  if(!point&&(!options.channelTests||!menu.some(move)))return [];
  const out=[];
  const derive=options.relative!==false;
  const propose=m=>{
    const p=route(m,left,derive,library,options.exclusive)||journeys&&point&&alternateJourney(m,left,journeys);
    if(!p)return;
    if(options.channelTests&&derive&&m.sites){
      if(!p.proof.revisits)p.navigation=navigation(m);
      if(!point){
        if(m.law!=='coverage')return;
        const bound=bindDirections(m,p.steps,menu);
        if(!bound)return;
        p.steps=bound;
      }
    }else if(!point)return;
    if(library&&m.domains){
      p.product={edges:m.edges,required:m.required,domains:m.domains};
      p.demonstration=p.steps.map(t=>t.factor);
    }
    if(derive)p.expected=expectations(s,m,p.steps.length);
    if(journeys&&p.expected&&m.edges.length<=128&&p.steps.length<=128)
      p.travel=new JourneyStudy(m,p.expected,journeys);
    if(m.partial)p.proof.localDirections=true;
    out.push(p);
  };
  for(const g of meshes(s)){
    const m=describeField(s,g,!!journeys);
    if(m&&!(m.required.length?options.noCover:options.noRays)){
      propose(m);
    }
  }
  if(!point)return out;
  if(!options.noProduct&&!options.noCover)for(const m of products(s)){
    propose(m);
  }
  if(options.controls&&!options.noProduct&&!options.noCover)for(const m of coupled(s,left)){
    const p=route(m,left,false);if(!p)continue;
    p.trial={requiresExample:m.single,addresses:m.inputs,values:m.inputs.map(([x,y])=>[s.rows[y][x]])};
    Object.assign(p.proof,{role:m.role,feedback:m.feedback,belief:options.noRolesAtControls?0:m.belief});
    out.push(p);
  }
  return out;
}
