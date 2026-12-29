import {RevisableStudy} from './revisable-study.mjs';
import {at,grain,key,vector} from './scene.mjs';
import {examples} from './lattice-surface.mjs';
import {infer,sample,projection} from './lattice-projection.mjs';
import {radius,readings} from './lattice-sampling.mjs';
import {visibleFaces,faceColors,faceTests,contour,clearance} from './lattice-faces.mjs';
import {scaffold} from './lattice-supports.mjs';
import {compatibleAxes,inspectStep,unequalReadings,workspace,retarget,resolutionGroups} from './lattice-views.mjs';
import {rebuild,reveal,hiddenTests} from './lattice-history.mjs';
import {compose} from './lattice-growth.mjs';

// Pick a legal seed after simulating the full extent of the build.
function anchor(board,anchors,positions,bounds){
  const room=point=>{
    let margin=Infinity;
    for(const p of positions){
      margin=Math.min(margin,clearance(at(point,p),board,bounds));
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
  const room=input.views&&workspace(input,state,shifts);
  const original=anchor(board,anchors,shifts,radius(axes));
  const start=room&&(!original||room.fits.some(t=>t.origin===original&&t.blocked))?room.choice:original;
  if(room)input.views.rejected+=room.fits.filter(r=>r.blocked).length;
  if(!start)return;
  const placed=[];
  for(const [j,t]of state.entries()){
    const origin=at(start,shifts[j]),p=j?at(placed[t.parent].origin,t.contact):
      at(origin,sides.reduce((a,b)=>a.cells.length>=b.cells.length?a:b).p);
    placed.push({cell:t.address,origin,p,depth:t.depth,from:t.parent,axis:t.axis,ink:sides[t.axis]?.ink});
  }
  return placed;
}
export function predict(input,layers,order){
  return faceColors(visibleFaces(input,layers,order));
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
  let axes=infer(model);
  if(!axes&&flags.views){
    const hypotheses=compatibleAxes(model);
    if(hypotheses.length===1){axes=hypotheses[0];flags.views.cropped++}
    if(hypotheses.length>1)flags.views.ambiguous++;
  }
  if(!axes)return;
  const input={axes,model,target,space:projection(axes),colors:sides.map(t=>t.ink),sample:sample(axes)};
  if(!matches(s,input,new Map()))return;
  if(flags.faceTests)input.contour=contour(input,s);
  if(flags.views)input.views=flags.views;
  function* charts(){
    yield* readings(input,flags.sizes);
    if(flags.views)yield* unequalReadings(input,flags.sizes,flags.views);
  }
  for(const chart of charts()){
    if(flags.views)flags.views.charts++;
    const result=compose(input,chart,{max:Math.min(left,12),...flags});
    if(result.incomplete)return;
    if(!result.solutions)continue;
    for(const state of result.solutions){
      const path=plan(input,chart,state);
      if(path&&path.length<=left){
        if(!flags.views)return {input,path,chart,result};
        let corrected=retarget(input,path);
        if(!corrected){
          const fixed=rebuild(input,path,{budget:left});
          if(!fixed.complete)flags.views.cut++;
          if(!fixed.path)continue;
          flags.views.reordered++;
          corrected={placed:fixed.path,replaced:[],reordered:true};
        }
        const {placed,replaced}=corrected;
        const scale=Array.isArray(chart.scale)?chart.scale:[chart.scale,chart.scale];
        const root=chart.list[state[0].site].p;
        const points=[...visibleFaces(input,placed).values()].map(({point,axis})=>({
          p:point.map((x,k)=>x-placed[0].origin[k]+root[k]-chart.offset[k]+scale[k]/2),signature:axis}));
        const unresolved=resolutionGroups(points,scale).filter(t=>t.distinct>1).length;
        flags.views.admitted++;flags.views.remapped+=replaced.length;flags.views.obscured+=unresolved;
        return {input,path:placed,chart,result,evidence:{replaced,unresolved,reordered:!!corrected.reordered}};
      }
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

export class LatticeStudy extends RevisableStudy{
  constructor(flags={}){
    super('retract a construction whose visible faces contradict the projected lattice');
    this.flags=flags;this.confirmed=new Map();this.boundary();
  }
  boundary(){
    this.path=undefined;this.input=undefined;this.chart=undefined;this.result=undefined;
    this.evidence=undefined;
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
    if(this.flags.views){
      this.flags.views.requested++;
      if(this.evidence)proof.resolution=this.evidence;
      if(!i){
        const test=hiddenTests(input,path);
        this.flags.views.unseen+=test.orders.length;
        this.flags.views.cut+=test.orders.filter(t=>!t.complete).length;
        if(test.exchange){
          this.flags.views.exchanged++;
          this.flags.views.distinct+=Number(!test.exchange.equal);
        }
        proof.futureTests=test;
      }
      if(i){
        const check=reveal(input,path.slice(0,i+1),i);
        this.flags.views.restored+=check.returned;
        proof.peel=check;
      }
    }
    if(!i&&this.flags.scaffolds)proof.scaffold=scaffold(input,path);
    if(this.flags.faceTests){
      const test=faceTests(input,path.slice(0,i),next);
      if(!test)return;
      proof.faces=test;
    }
    const command={d:6,p};
    return {command,proof,terminal,expected,future:path.slice(i+1),utility:2+Math.log2(1+i)+Math.log2(1+support)};
  }
  effect(n,q){return matches(n?.raw??n,this.input,q.expected)}
  observe(s,n,cmd,credit,q){
    if(!q){this.path=undefined;this.i=0;return}
    const ok=credit?!!q.terminal:!q.terminal&&this.effect(n,q);
    const v=this.flags.views;
    const shift=v&&!credit&&inspectStep(this.input,this.path.slice(0,this.i),this.path[this.i],s,n);
    if(v)v[credit?'terminal':shift.status==='joint'?'observed':shift.status]++;
    if(ok){
      this.i++;
      if(!credit)this.confirmed.set(q.proof.role,q.proof.supportCount+1);
    }else{
      this.confirmed.delete(q.proof.role);
      this.paused=true;
      if(!credit)this.resume={contradiction:q.proof.role};
    }
    return {ok,correctPaint:!credit&&ok,...shift&&{shift}};
  }
}
