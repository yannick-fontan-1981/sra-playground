import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {paintingPanel,panelReading,center,locate} from './press-panel.mjs';
import {arrange,equal,orbitPath,matches,applyLayer,family,imprint} from './directional-layers.mjs';

export function instruction(m,c){
  const d=numberOf(c);
  if(d===6)return locate(m,c.data);
  if(d===5)return {apply:'face'};
  return {d:m.axes.indexOf(d)+1};
}
export function settled(m,n,credit){
  if(!credit||n.o?.state==='WIN')return panelReading(m,n.rows);
  // A public animation can expose the old panel just before the new
  // reference replaces it. Exclude the final frame on level transition.
  const v=n.film?.length>1&&panelReading(m,n.film.at(-2));
  return v&&equal(v.model,m.goal)?v:undefined;
}
const detail=(m,s)=>!!m.detail&&!s.pose.every(Boolean);
const role=t=>t.apply??(t.d?'orbit':'select');
const controlId=(s,t)=>t.apply?family(s.pose,t.apply):role(t);
export class LayeredPress extends Investigation{
  constructor(k){super(k,'layered-press')}
  recognize(b){
    if(![1,2,3,4,5,6].every(id=>licensed(b,id)))return;
    const m=paintingPanel(b.rows);
    if(!m)return;
    m.measured=new Map();m.history=[];
    return m;
  }
  decide(m,b){
    if(m.unknown)return;
    const plan=arrange(m,m.s,b.left),job=plan?.jobs[0];
    if(!job)return;
    const path=orbitPath(m.s.pose,job.pose);
    let command;
    if(m.s.ink!==job.ink)command=click(m.palette.get(job.ink).at);
    else if(path.length)command=act(m.axes[path[0]-1]);
    else if(job.apply==='face')command=act(5);
    else if(m.s.small)command=click(m.point(center(m.s.small)));
    if(!command)return;
    const action=instruction(m,command),z=applyLayer(m,m.s,action);
    m.plan=plan;
    return {command,strength:.99,cost:plan.cost,
      law:job.hidden?'occlusion':plan.jobs.length>1?'independent':'alternative',
      evidence:{pose:m.s.pose,ink:m.s.ink,detail:!!m.s.small,plan,action},
      forecast:{pose:z.pose,ink:z.ink,difference:z.raster.filter((v,i)=>v!==m.goal[i]).length,credit:matches(m,z)}};
  }
  foresee(m,b,c){
    const t=instruction(m,c),z=applyLayer(m,m.s,t);
    m.intent={t,z};
    const laws=['alternative','occlusion','independent'],coherences=['C02','C04','C06','C11','C13','C15','C21','C27'];
    const test={laws,coherences,onCredit:true};
    return [
      {...test,relation:'parts-on-orbit',expect:[z.pose,z.ink,detail(m,z)],prior:this.experience.get(role(t)),
        read:v=>v&&[v.pose,v.ink,!!v.small],
        rival:'the paint command latches a new pose, the handle is inert or travel crosses the center'},
      {...test,relation:'registered-canvas',expect:z.raster,prior:this.experience.get(controlId(m.s,t)),
        read:v=>v?.raster,rival:'a swatch paints directly, the smaller tool shares the same extent or the old color blocks the deposit'},
      {...test,relation:'fixed-reference',expect:m.goal,read:v=>v?.model,
        rival:'the peripheral figure is a copy of the last operation or is itself being painted'},
      {...test,relation:'residual-empty',expect:matches(m,z),read:(_,n,credit)=>credit,
        rival:'visible non-background regions suffice or the paint order itself is prescribed'}
    ];
  }
  perceive(m,b,c,n,credit){return settled(m,n,credit)}
  revise(m,b,c,n,credit,own,v,checks){
    const {t}=m.intent;
    m.history.push({s:m.s,hash:b.o.frame_hash});
    if(checks[0].matched)this.experience.set(role(t),checks[0].proof);
    if(checks[1].matched)this.experience.set(controlId(m.s,t),checks[1].proof);
    if(credit)return {objective:'credited'};
    if(!v||!checks[2].matched){
      m.unknown=true;
      if(own)return {learned:true,blocked:true,back:1,reason:'lost the reference or the tool'};
      return;
    }
    let revised=false;
    if(t.apply&&!checks[1].matched){
      // A matching background is censored, so keep the previous
      // hypothesis there. A contrasting color tests the exact support.
      const before=m.s.raster,old=new Set(imprint(m,m.s.pose,t.apply));
      const learned=[];
      for(const [i,c]of v.raster.entries()){
        if(c===m.s.ink&&(before[i]!==c||old.has(i)))learned.push(i);
      }
      m.measured.set(controlId(m.s,t),learned);
      revised=true;
    }
    const changed=!equal(m.s.raster,v.raster);
    m.s=v;
    if(!checks[1].matched&&!arrange(m,v,n.left??b.left-1)&&own){
      m.unknown=true;
      return {learned:true,blocked:true,back:1,reason:'contradicted layer with no affordable repair'};
    }
    return {learned:true,changed,revised,hidden:own&&t.apply?m.plan.jobs[0].hidden:undefined};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.s=h.s;m.history.length=i;m.unknown=false;
    return true;
  }
}
