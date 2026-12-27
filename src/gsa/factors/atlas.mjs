// Believed surfaces are available to simulations only. Locations and
// changes attributed to an intervention must still come from the input.
import {Viewpoints} from './survey.mjs';
import {readings as forms} from './variables.mjs';
import {aperture,sampleWindow} from './aperture.mjs';
import {SurfaceMemory} from './surface.mjs';
import {carriers} from './carrier.mjs';
import {scan,key,contains} from './scene.mjs';
import {readings} from './induction.mjs';
// Carry the current temporal and geometric hypotheses at the instant a
// planner asks for them, including updates made by another planner.
export const inScene=(groups,bodies)=>groups.map(g=>({...g,parts:g.members.map(i=>bodies[i].t)}));
export class Atlas extends SurfaceMemory{
  constructor(s,models){
    super(s.rows,s.observation);
    this.models=models;
    this.vistas=new Viewpoints();
    this.instruments=new Map();
    this.sampling=new Map();
  }
  measure(s){
    if(!this.active)return;
    for(const [k,study]of this.sampling){
      const t=sampleWindow(s,study.t,study.background);
      if(!t)continue;
      const current=forms(s);
      const old=current.findIndex(u=>key(u.p)===k&&u.identity===t.identity&&u.scale===t.scale);
      if(old<0)current.push(t);
      else if(!current[old].measured)current[old]={...current[old],measured:true};
    }
  }
  mark(pair,s){
    const {display,target}=pair;
    if(display.scale<=target.scale)return;
    // A visible instrument reports actual changes in its aperture.
    // Do not fill a newly vacant pixel with its last symbol.
    const k=key(display.p);
    if(!this.instruments.has(k))this.instruments.set(k,display.bbox);
    if(!this.sampling.has(k)){
      const study=aperture(s,display);
      if(study)this.sampling.set(k,study);
    }
  }
  revise(s,ref,old,groups,event){
    const comparison=this.observe(s.rows,ref);
    this.vistas.watch(old,s,this,groups,event.delta,comparison);
    return comparison;
  }
  // One field for all plans, including pure exploration. A proposed
  // intervention still refers to a body in the current observation.
  offer(e,raw,menu,left,original,plans,options){
    const projected=options.noRebuild?undefined:this.project(raw,original);
    const scene=projected?.scene??raw,bodies=projected?.bodies??original;
    const live=this.groups=carriers(original,e.accord?.shapes);
    const groups=projected?inScene(live,bodies):live;
    this.vistas.offer(this,e,scene,original,bodies,groups,menu,left,options,plans);
    return {scene,bodies,live,groups:()=>projected?inScene(live,bodies):live};
  }
  project(s,bodies){
    if(!this.active||!this.hidden.size)return;
    const possible=s.rows.map(row=>row.slice());
    const open=[...this.instruments.values()].filter(([x,y,u,v])=>{
      for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)if(s.rows[j][i]!==this.shade)return true;
    });
    for(const index of this.hidden){
      if(open.some(r=>contains(r,[index%this.w,Math.floor(index/this.w)])))continue;
      possible[Math.floor(index/this.w)][index%this.w]=this.last[index].color;
    }
    const scene=readings(scan(possible),this.models);
    scene.gridAudit=s.gridAudit;
    const mapping=new Map(s.objects.map(x=>[x.signature,x]));
    const keys=new Map(scene.objects.map(x=>[x.signature,x]));
    const moving=bodies.map(x=>({...x,t:keys.get(x.t.signature)}));
    if(moving.some(x=>!x.t))return;
    scene.observation=s.observation;
    scene.original=s;
    scene.mapRole=t=>{
      const current=mapping.get(t.signature);
      if(current)return current;
      return {...t,i:'memory/'+t.i,assumed:true};
    };
    scene.remembered=t=>{
      const refs=new Set(),places=[];
      const [x,y,u,v]=t.bbox;
      for(let j=y;j<=v;j++)for(let i=x;i<=u;i++){
        const k=j*this.w+i;
        if(!this.hidden.has(k)||possible[j][i]===this.shade)continue;
        refs.add(this.last[k].ref);
        places.push([i,j,this.last[k].color]);
      }
      if(refs.size)return {refs:[...refs],places};
    };
    return {scene,bodies:moving};
  }
}
