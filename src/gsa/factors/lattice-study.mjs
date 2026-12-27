import {at,grain,key,vector} from './scene.mjs';
import {examples} from './lattice-surface.mjs';
import {infer,sample,projection} from './lattice-projection.mjs';
import {radius,readings} from './lattice-sampling.mjs';
import {compose} from './lattice-growth.mjs';

// Pick a legal seed after simulating the full extent of the build.
function anchor(board,anchors,positions,bounds){
  const [w,h]=bounds,[x,y,r,b]=board;
  const room=point=>{
    let margin=Infinity;
    for(const p of positions){
      const [a,c]=at(point,p);
      margin=Math.min(margin,a-w-x,c-h-y,r-a-w,b-c-h);
    }
    return margin;
  };
  return anchors.filter(p=>room(p)>0).sort((a,b)=>room(b)-room(a))[0];
}
export function plan(input,chart,state){
  const {model,axes}=input;
  const {sides,board,anchors}=model;
  const shifts=state.map(t=>input.space.project(t.address));
  if(state.some((t,i)=>key(shifts[i])!==key(vector(chart.list[state[0].site].p,chart.list[t.site].p))))return;
  if(state.some((t,i)=>input.space.cell(shifts[i],t.depth)?.join()!==t.address.join()))return;
  const start=anchor(board,anchors,shifts,radius(axes));
  if(!start)return;
  const placed=[];
  for(const [j,t]of state.entries()){
    const origin=at(start,shifts[j]),p=j?at(placed[t.parent].origin,t.contact):
      at(origin,sides.reduce((a,b)=>a.cells.length>=b.cells.length?a:b).p);
    placed.push({cell:t.address,origin,p,depth:t.depth,from:t.parent,axis:t.axis,ink:sides[t.axis]?.ink});
  }
  return placed;
}
export function predict(input,layers){
  const colors=new Map();
  for(const {origin:[u,v]}of layers.slice().sort((a,b)=>a.depth-b.depth)){
    for(const [id,[x,y]]of colors)if(input.sample(x-u,y-v)!=null)colors.delete(id);
    for(const t of input.model.sides)for(const [x,y]of t.cells){
      const p=[x+u,y+v];
      colors.set(key(p),[...p,t.ink]);
    }
  }
  return colors;
}
export function matches(s,input,colors){
  const {board:[l,u,r,b],palette,zoom}=input.model;
  if(!s||grain(s)!==zoom)return false;
  let n=0;
  for(let y=u+1;y<b;y++)for(let x=l+1;x<r;x++){
    const c=s.rows[y*zoom]?.[x*zoom];
    if(!palette.has(c))continue;
    if(colors.get(key([x,y]))?.[2]!==c)return false;
    n++;
  }
  return n===colors.size;
}
export function build(s,left,flags={}){
  const models=[...examples(s)];
  if(models.length!==1)return;
  const [model]=models;
  const {sides,target}=model;
  const axes=infer(model);
  if(!axes)return;
  const input={axes,model,target,space:projection(axes),colors:sides.map(t=>t.ink),sample:sample(axes)};
  if(!matches(s,input,new Map()))return;
  for(const chart of readings(input,flags.sizes)){
    const result=compose(input,chart,{max:Math.min(left,12),...flags});
    if(result.incomplete)return;
    if(!result.solutions)continue;
    for(const state of result.solutions){
      const path=plan(input,chart,state);
      if(path&&path.length<=left)return {input,path,chart,result};
    }
  }
}
// Only interior samples of predicted faces are scored. An unpainted
// contour or an off-board legend never counts as confirmation.
export function spans(colors){
  const out=[];
  for(const [x,y,c]of [...colors.values()].sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
    const run=out.at(-1);
    if(run&&run[0]===y&&run[2]===x-1&&run[3]===c)run[2]=x;
    else out.push([y,x,x,c]);
  }
  return out;
}

export class LatticeStudy{
  constructor(flags={}){this.flags=flags;this.confirmed=new Map();this.boundary()}
  boundary(){
    this.path=undefined;this.input=undefined;this.chart=undefined;this.result=undefined;
    this.paused=false;this.i=0;this.resume=undefined;
  }
  propose(s,menu,left){
    if(this.paused||!menu.includes(6))return;
    if(!this.path){
      const ready=build(s,left,this.flags);
      if(!ready){this.paused=true;return}
      Object.assign(this,ready);
    }
    const {input,chart,path,i,result}=this;
    const next=path[i];
    if(!next||left<path.length-i)return;
    const {zoom}=input.model;
    const p=next.p.map(x=>x*zoom+Math.floor(zoom/2));
    const c=s.rows[p[1]]?.[p[0]];
    if(c!==(next.ink??input.model.paper))return;
    const terminal=i===path.length-1;
    const expected=predict(input,path.slice(0,i+1));
    const role=next.axis==null?'origin':key(input.axes[next.axis]);
    const support=this.confirmed.get(role)??0;
    const proof={law:'projectedLattice',phase:'projection',terminal,
      support:input.model.bases[0].basis,anchors:input.model.anchors.length,
      axes:input.axes,colors:input.colors,scale:chart.scale,offset:chart.offset,examined:result.examined,
      alternatives:result.solutions.length,step:i+1,action:next,remaining:path.length-i,
      role,supportCount:support,predicted:expected.size,visible:spans(expected),
      repeated:path.some((t,j)=>path.slice(0,j).some(u=>key(u.origin)===key(t.origin)))};
    const command={d:6,p};
    return {command,proof,terminal,expected,future:path.slice(i+1),utility:2+Math.log2(1+i)+Math.log2(1+support)};
  }
  effect(n,q){return matches(n?.raw??n,this.input,q.expected)}
  observe(s,n,cmd,credit,q){
    if(!q){this.path=undefined;this.i=0;return}
    const ok=credit?!!q.terminal:!q.terminal&&this.effect(n,q);
    if(ok){
      this.i++;
      if(!credit)this.confirmed.set(q.proof.role,q.proof.supportCount+1);
    }else{
      this.confirmed.delete(q.proof.role);
      this.paused=true;
      if(!credit)this.resume={contradiction:q.proof.role};
    }
    return {ok,correctPaint:!credit&&ok};
  }
  recovery(b,initial,previous){
    if(!this.resume||!previous||b.left<2||b.o.frame_hash===previous.hash)return;
    const rationale='retract a construction whose visible faces contradict the projected lattice';
    if(b.canUndo)return {host:'undo',before:previous,rationale};
    if(b.canReset&&b.o.frame_hash!==initial.hash)return {host:'reset',before:initial,rationale};
  }
  restored(){this.paused=true}
}
