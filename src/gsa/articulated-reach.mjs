import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {linkages} from './bar-readout.mjs';
import {wiring,response,matching,tips,stateId,reviseBorder} from './linked-rods.mjs';
import {depict,measure,projection} from './bar-images.mjs';
import {corridor,residual} from './bar-path.mjs';

const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const opAt=(m,c)=>m.operations.find(o=>{
  const [x,y]=m.point([o.x,o.y]);
  return Math.abs(c.data.x-x)<=3&&Math.abs(c.data.y-y)<=3;
});
const owing=(m,s)=>tips(m,s).filter(([x,y])=>!m.targets.some(([a,b])=>a===x&&b===y));
const relation=op=>op.sign?(op.sources.length>1?'joint':'footprint'):'match-pose';
function demands(m,s){
  const out=[];
  for(const o of m.operations){
    if(!o.direct)continue;
    const a=response(m,s,o);
    if(a.blocked&&a.blocked.category!=='short')out.push([o.idx,a.blocked]);
  }
  return out;
}
export class ArticulatedReach extends Investigation {
  constructor(k){super(k,'articulated-reach')}
  recognize(b){
    if(!licensed(b,6)||[1,2,3,4,5].some(i=>licensed(b,i)))return;
    const model=linkages(b.rows);
    if(!model)return;
    const m=wiring(model);
    if(!m)return;
    projection(m);
    if(!equal(measure(m,b.rows),depict(m,m.rods)))return;
    m.history=[];m.refused=new Set();
    m.flip=this.flip??false;
    m.turn=m.flip?-1:1;
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=corridor(m,m.rods,b.left);
    const {steps,expanded,clearance,envelope}=m.plan;
    if(!steps?.length)return;
    const op=m.operations[steps[0]];
    const a=response(m,m.rods,op);
    if(a.blocked)return;
    const s=m.rods,v=a.s;
    const old=owing(m,s),required=owing(m,v);
    const purpose=required.length>old.length?'borrow-clearance':required.length<old.length?'close-relation':
      !op.direct?'prepare-other-receivers':residual(m,v)>residual(m,s)?'detour':'approach';
    return {command:click(m.point([op.x,op.y])),strength:0.988,cost:steps.length,law:relation(op),
      evidence:{purpose,expanded,clearance,envelope,remaining:steps.length,required,
        alternatives:demands(m,s),channel:op.ink,carriers:op.sources,propagation:op.affected,
        attachment:s.map(t=>t.parent),targets:m.targets,quarters:a.quarters,increment:a.delta},
      forecast:{tips:tips(m,v),complete:matching(m,v)}};
  }
  foresee(m,b,c,own){
    if(numberOf(c)!==6)return;
    m.op=own?m.operations[m.plan.steps[0]]:opAt(m,c);
    if(!m.op)return;
    const op=m.op,a=m.issued=response(m,m.rods,op),img=m.image=depict(m,a.s);
    const geometry=op.sign?'propagated-extent':'rotated-assembly';
    const prior=this.experience.get(geometry);
    return [
      {relation:geometry,expect:img.spans,read:v=>v?.spans,prior,
        laws:op.sign?['footprint','joint','bridge']:['match-pose','joint','bridge'],
        coherences:['C04','C07','C11','C06','C22','C23','C13','C24','C28'],
        rival:'independent displacement, a new contact acting as an attachment, or rotation of one receiver only'},
      {relation:'transported-marks',expect:img.markers,read:v=>v?.markers,
        laws:['footprint','joint','bridge','retrigger'],coherences:['C04','C07','C10','C17','C21','C27'],
        rival:'the marker belongs to the screen or an aligned marker cannot leave its goal'},
      {relation:'all-references',expect:matching(m,a.s),onCredit:true,read:(_,n,credit)=>credit,
        laws:['bridge','retrigger'],coherences:['C04','C10','C17','C21','C27','C28'],
        rival:'success requires an additional orientation or a particular history'}
    ];
  }
  perceive(m,b,c,next,credit){
    if(!credit)return measure(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {op,issued:a,rods:s}=m;
    if(!op){m.plan=undefined;return}
    m.history.push({hash:b.o.frame_hash,s});
    if(checks.every(t=>t.matched===true)){
      if(a.s!==s)this.experience.set(checks[0].relation,checks[0].proof);
      m.rods=a.s;
      if(own)m.plan.steps.shift();else m.plan=undefined;
      return {learned:true};
    }
    m.plan=undefined;
    const reflected={...m,turn:-m.turn,flip:!m.flip};
    const alt=response(reflected,s,op);
    if(equal(v,depict(m,alt.s))&&alt.s!==s){
      m.rods=alt.s;
      m.turn=reflected.turn;
      this.flip=m.flip=reflected.flip;
      return {learned:true,reflected:true};
    }
    const border=reviseBorder(m,s,op,t=>equal(v,depict(m,t)));
    if(border){
      m.rods=border.s;
      return {learned:true,mount:border.root,permeable:border.open};
    }
    m.refused.add(stateId(s)+'/'+op.idx);
    if(equal(v,depict(m,s)))return {learned:true,reason:'rolled back',frames:next.film?.length};
    m.lost=true;
    if(own)return {learned:true,blocked:true,back:1,reason:'unresolved attachment or pose'};
  }
  restore(m,b,control){
    const index=control.host==='reset'?0:m.history.length-1;
    const saved=m.history[index];
    if(!saved||saved.hash!==b.o.frame_hash)return false;
    m.history.length=index;m.rods=saved.s;
    m.lost=false;m.plan=undefined;
    return true;
  }
}
