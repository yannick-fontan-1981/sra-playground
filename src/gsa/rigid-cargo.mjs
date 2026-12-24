import {Investigation,numberOf,licensed,act} from './law-program.mjs';
import {depot,weigh,ascending,components} from './load-lattice.mjs';
import {deliveryRoute,interpretations,advance,rotation,loadKey} from './rigid-route.mjs';

const same=(a,b)=>String(a)===String(b);
const cargoCells=s=>s.cargo.flatMap(t=>t.cells).sort(ascending);
const connected=s=>s.held<0?[]:s.cargo[s.held].cells;
const done=s=>s.cargo.every(t=>t.fixed);
const priorId=(kind,ink)=>kind+'/'+ink;

export function reviseGrouping(m,s,v){
  // The mark on actual attachment tests the boundary of an article.
  // Visually touching cells of one material can belong to different bodies.
  const held=[],cargo=[];
  let ink,tint;
  for(const t of s.cargo){
    const still=[];
    for(const q of t.cells){
      if(!v.articles.has(q))return;
      const c=v.articles.get(q);
      if(c===t.ink)still.push(q);
      else{
        if(t.fixed||ink!=null&&(ink!==t.ink||c!==tint))return;
        ink=t.ink;tint=c;held.push(q);
      }
    }
    if(still.length===t.cells.length)cargo.push(t);
    else for(const cells of components(m,still))cargo.push({...t,cells});
  }
  if(!held.length)return;
  cargo.push({ink,cells:held.sort(ascending),fixed:false});
  return {state:{p:v.p,cargo,held:cargo.length-1},ink,tint};
}
export class RigidCargo extends Investigation {
  constructor(k){
    super(k,'rigid-cargo');
    this.pairs=new Map();
    this.rejected=new Set();
  }
  recognize(b){
    if(![1,2,3,4,5].every(d=>licensed(b,d))||licensed(b,6))return;
    const m=depot(b.rows);
    if(!m)return;
    Object.assign(m,{pairs:this.pairs,rejected:this.rejected,forbidden:new Set(),history:[],
      pivot:this.pivot,turn:this.turn});
    if(interpretations(m).length)return m;
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=deliveryRoute(m,m.state,b.left);
    const plan=m.plan;
    if(!plan?.steps.length)return;
    const d=plan.steps[0],a=advance(m,plan.h,m.state,d);
    if(!a)return;
    const {h,jobs}=plan;
    const t=a.id!=null?a.s.cargo[a.id]:null;
    return {command:act(d===5?5:m.axes[d-1]),cost:plan.steps.length,strength:0.986,
      law:a.kind==='pivot'?'match-pose':a.kind==='deposit'?'latch':a.kind==='grasp'?'conditional':'footprint',
      evidence:{purpose:a.kind,goals:jobs.map(j=>[j.i,j.cells,j.grip,j.cost,j.choices]),
        pose:t?.cells,stations:[h.pivot,h.turn],pairing:[...h.pairs],alternatives:plan.alternatives,
        remaining:plan.steps.length,expanded:plan.expanded,verifiedPairs:[...m.pairs],
        currentSupport:m.inkAt.get(m.state.p)??null,confirmedRotation:!!m.turn},
      forecast:{p:a.s.p,cells:cargoCells(a.s),held:connected(a.s),complete:done(a.s)}};
  }
  foresee(m,b,c,own){
    const s=m.state,h=m.plan?.h??interpretations(m)[0];
    const d=m.d=numberOf(c)===5?5:m.axes.indexOf(numberOf(c))+1;
    m.pending=undefined;
    if(!h||!d)return;
    m.h=h;
    const op=m.pending=advance(m,h,s,d)??{kind:'refused',s};
    const t=op.s,ink=s.cargo[op.id]?.ink;
    const held=connected(t);
    const tests=[
      {relation:'joint-footprint',expect:[t.p,cargoCells(t)],
        read:v=>v&&[v.p,[...v.articles.keys()].sort(ascending)],
        prior:this.experience.get('pivot'),laws:['footprint','match-pose'],coherences:['C04','C05','C07','C17','C20'],
        rival:'only the carrier needs a passage or only one square moves'},
      {relation:'conditional-binding',expect:held,
        read:v=>v&&[...v.articles].filter(([,value])=>!m.material.has(value)).map(([p])=>p).sort(ascending),
        prior:this.experience.get(priorId('grasp',ink)),laws:['conditional','footprint'],
        coherences:['C04','C11','C13','C17','C23'],rival:'any activation releases the whole load'},
      {relation:'all-loads-delivered',expect:done(t),onCredit:true,read:(_,n,credit)=>credit,
        prior:this.experience.get(priorId('deposit',ink)),laws:['latch','conditional'],coherences:['C06','C10','C21','C27','C23'],
        rival:'reaching a support with the carrier suffices, or all empty supports must be filled'}
    ];
    if(op.kind==='pivot')tests.push({relation:'pivot-image',expect:held,prior:this.experience.get('pivot'),
      read:v=>v&&[...v.articles].filter(([,value])=>value===m.tint).map(([p])=>p).sort(ascending),
      laws:['match-pose','conditional'],coherences:['C04','C17','C20','C23'],
      rival:'translate, detach, reflect, or use the center of the load'});
    const fixed=s.cargo.filter(t=>t.fixed).flatMap(t=>t.cells.map(p=>[p,t.ink]));
    if(fixed.length)tests.push({relation:'retained-loads',expect:fixed,
      read:v=>v&&fixed.map(([p])=>[p,v.articles.get(p)??null]),
      laws:['latch'],coherences:['C06','C10','C21','C27'],rival:'a delivered load vanishes or follows the next load'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return weigh(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,results){
    const op=m.pending,s=m.state;
    if(!op)return;
    const {kind,id}=op,t=s.cargo[id];
    const notes=[];
    const success=results.every(t=>t.matched!==false);
    if(credit){
      if(kind==='deposit'&&done(op.s)){
        this.pairs.set(t.ink,m.h.pairs.get(t.ink));
        this.experience.set(priorId('deposit',t.ink),results[2].proof);
      }
      return {objective:'credited'};
    }
    if(!v){m.lost=true;return}
    m.history.push({s,tint:m.tint,hash:b.o.frame_hash});
    if(success&&own)m.plan.steps.shift();else m.plan=undefined;
    m.state=op.s;
    if(kind==='grasp'){
      const measured=reviseGrouping(m,s,v);
      if(measured){
        m.tint=measured.tint;
        if(!success){
          m.state=measured.state;
          notes.push({separated:measured.state.cargo.length-s.cargo.length,
            predicted:t.cells,observed:connected(m.state)});
        }
        const claim=this.k.expect({scope:this.name,subject:measured.ink,
          relation:'marked-by-grasp',object:m.tint,alternative:'an arbitrary color change'});
        const proof=this.k.justify(claim,true,{kind:'marked-portions',ref:next.o.observation_ref,
          before:b.o.observation_ref,bound:connected(m.state),at:s.p});
        this.experience.set(priorId('grasp',measured.ink),proof);
        return {learned:true,notes};
      }
    }
    if(kind==='pivot'){
      const actual=[...v.articles].filter(([,value])=>value===m.tint).map(([p])=>p).sort(ascending);
      const turn=[1,-1].find(turn=>same(rotation(m,t.cells,s.p,turn),actual));
      if(turn){
        this.turn=m.turn=turn;this.pivot=m.pivot=m.inkAt.get(v.p);
        m.state=advance(m,{...m.h,turn},s,5).s;
        const claim=this.k.expect({scope:this.name,subject:this.pivot,relation:'quarter-turn',object:turn,
          alternative:'rotate around the object center or release'});
        const proof=this.k.justify(claim,true,{kind:'measured-turn',ref:next.o.observation_ref,
          from:t.cells,to:actual,center:s.p});
        this.experience.set('pivot',proof);
        return {learned:true,turn};
      }
    }
    if(kind==='deposit'){
      if(success&&t.cells.every(q=>v.articles.get(q)===t.ink)){
        this.pairs.set(t.ink,m.h.pairs.get(t.ink));
        this.experience.set(priorId('deposit',t.ink),results[1].proof);
        m.tint=undefined;
      }else if(t.cells.every(q=>v.articles.get(q)===m.tint))m.rejected.add(t.ink+'/'+m.h.pairs.get(t.ink));
    }
    if(!success){
      m.forbidden.add(loadKey(s)+'/'+m.d);
      if(s.p===v.p&&same(cargoCells(s),[...v.articles.keys()].sort(ascending))){
        m.state=s;
        if(kind==='pivot'&&!m.turn)m.turn=-m.h.turn;
        return {learned:true,blocked:false,reason:'refused in this pose'};
      }
      m.lost=true;
      if(own)return {learned:true,blocked:true,back:1,reason:'unexpected footprint'};
    }
    return {learned:true};
  }
  restore(m,b,control){
    const index=control.host==='reset'?0:m.history.length-1;
    const saved=m.history[index];
    if(saved?.hash!==b.o.frame_hash)return false;
    m.history.length=index;m.state=saved.s;m.tint=saved.tint;
    m.lost=false;m.plan=undefined;
    return true;
  }
}
