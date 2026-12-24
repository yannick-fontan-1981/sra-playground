// Propose an intervention on a remote glyph from a visible carrier, then
// reconcile the carrier, glyph, moving supports and reserve independently.
import {Investigation,act,licensed,numberOf} from './law-program.mjs';
import {readDisplay,seeBoard} from './symbolic-display.mjs';
import {makeBoard,makeLexicon,assimilate,position,learnEffect,equalFace,residual,axesOfChange,toolIcon} from './symbolic-transitions.mjs';
import {prepare,now,step,itinerary} from './display-route.mjs';

export class RemoteDisplay extends Investigation {
  constructor(k){
    super(k,'remote-display');
    this.lex=makeLexicon();
  }
  recognize(b){
    if(![1,2,3,4].every(i=>licensed(b,i))||licensed(b,6))return;
    const w=readDisplay(b.rows,this.previous);
    if(!w)return;
    const m=makeBoard(w.m,w.read,this.lex);
    this.previous={floor:m.floor,skin:m.skin};
    prepare(m);
    return m;
  }
  decide(m,b){
    if(!m.current?.face||m.invalid)return;
    if(!m.plan?.path.length)m.plan=itinerary(m,b.left);
    if(!m.plan)return;
    const {path,purpose}=m.plan,d=path[0],before=now(m),prediction=step(m,before,d);
    if(!prediction||path.length>b.left)return;
    const {out,contact,force,device,change}=prediction;
    const forecast={at:out.p,contact,force,quantity:out.quantity,
      mask:out.mask,paint:out.paint,acquired:out.acquired,assumed:!!change?.assumed};
    const law=device?(device.dynamic?'phase':'retrigger'):force?'transport':
      out.used!==m.used?'budget':out.acquired!==m.acquired?'latch':
      purpose==='discover'?'occlusion':'match-pose';
    const evidence={purpose,at:before.p,mask:before.mask,paint:before.paint,
      demands:m.goals.map(g=>[g.at,residual(before,g.face)]),open:m.limit&~m.acquired,
      quantity:before.quantity,remaining:m.supply.size,expanded:m.expanded,planned:path.length,
      prior:device?.prior,effect:change?.proof,role:device?.role};
    return {command:act(m.axes[d-1]),cost:path.length,law,forecast,evidence,
      strength:purpose==='fulfil'?0.98:0.8};
  }
  foresee(m,b,action){
    const d=m.axes.indexOf(numberOf(action))+1;
    const s=now(m);
    const prediction=step(m,s,d);
    m.prediction=prediction;
    m.action=d;
    if(!prediction)return [];
    const {out,device,change,force}=prediction;
    const predictedFace={mask:out.mask,paint:out.paint};
    const facts=[
      {relation:'arrival',expect:out.p,read:v=>v?.pos,laws:[force?'transport':'passage'],
        coherences:force?['C05','C22']:['C05'],rival:'blocked or different landing'},
      {relation:'reserve',expect:out.quantity,read:v=>v?.quantity,laws:['budget'],
        coherences:['C11','C18'],rival:'unmeasured cost, exhausted store or replenishment'},
      {relation:device?'device-effect':'remote-persistence',expect:predictedFace,
        read:v=>v?.face,laws:device?['retrigger','independent','match-pose']:['independent'],
        coherences:device?['C01','C11','C27']:['C04'],rival:'coupled change or no contact',
        prior:change?.proof??device?.prior},
    ];
    if(out.acquired!==s.acquired)facts.push({
      relation:'joint-acceptance',expect:out.acquired===m.limit,onCredit:true,
      read:(_,next,credit)=>credit,laws:['credit','latch','match-pose'],
      coherences:['C10','C14'],rival:'another demand or asymmetric comparison'});
    // Predict what the carrier may expose after leaving. The alternative
    // "ordinary floor" is as testable as a previously missing instrument.
    if(s.p!==out.p){
      const missing=m.goals.map(g=>residual(s,g.face));
      const lacks=role=>missing.some(q=>role==='turn'?q.twist:q[role])&&!m.tools.some(t=>t.role===role);
      const inferred=[...this.lex.meaning.values()].filter(t=>lacks(t.role));
      if(!m.tick&&!m.fog&&new Set(inferred.map(t=>t.role)).size===1){
        facts.push({relation:'uncovered-instrument',expect:inferred[0].role,prior:inferred[0].proof,
          read:v=>{
            if(v?.pos===s.p)return;
            const t=v?.tiles[s.p];
            return t?.type==='tool'?this.lex.meaning.get(toolIcon(t.signature))?.role:t?.type;
          },laws:['occlusion'],coherences:['C02','C13'],rival:'a bare origin or an unknown remote site'});
      }
      const active=m.tools.find(t=>position(t,m.tick)===s.p&&!t.dynamic);
      if(active)facts.push({relation:'uncovered-device',expect:active.icon,
        read:v=>v?.pos===s.p?undefined:v?.tiles[s.p]?.type==='tool'?
          toolIcon(v.tiles[s.p].signature):v?.tiles[s.p]?.type,
        laws:['occlusion','retrigger'],coherences:['C04','C11'],rival:'consumed or moving support'});
    }
    for(let i=0;i<m.goals.length;i++){
      const target=m.goals[i],at=target.at;
      if((m.acquired&(1<<i))&&(s.p===at||device)){
        facts.push({relation:'cleared-demand',expect:'walk',read:v=>v?.pos!==at?v?.tiles[at]?.type:undefined,
          laws:['latch'],coherences:['C10','C27'],rival:'renewed demand after departure or alteration'});
      }else if(m.fog&&m.current.tiles[at]?.type!=='goal'&&out.p!==at&&!(m.acquired&(1<<i))){
        facts.push({relation:'reappearing-demand',expect:target.face,
          read:v=>v?.tiles[at]?.type==='goal'?v.tiles[at].face:undefined,
          laws:['occlusion','match-pose'],coherences:['C04','C20'],
          rival:'different or incomplete symbol in the returning view'});
      }
    }
    for(const t of m.tools.filter(t=>t.dynamic)){
      const p=position(t,out.time);
      facts.push({relation:'patrol',subject:t.icon,expect:p,read:v=>{
        const choices=v?.supports.filter(x=>x.signature===t.signature);
        if(choices?.length===1)return choices[0].at;
      },laws:['phase','occlusion'],coherences:['C12','C23'],rival:'stationary or phase-altered'});
    }
    return facts;
  }
  perceive(m,b,action,next,credit){
    if(!credit)return seeBoard(m,next.rows);
  }
  revise(m,b,action,next,credit,own,seen,results){
    if(credit)return {objective:'credited'};
    if(!seen?.face||next.o.state==='GAME_OVER'){
      m.invalid=true;
      return {objective:'unreadable'};
    }
    const start=now(m),prediction=m.prediction;
    const {pos,face,quantity}=seen;
    const ref=next.o.observation_ref;
    const moved=pos!==start.p;
    const refreshed=quantity>start.quantity;
    const corrected=results.some(t=>t.matched===false);
    const notes=[];
    m.tick++;
    if(moved&&quantity<start.quantity){
      m.measurements.push(start.quantity-quantity);
      const ordered=m.measurements.slice().sort((a,b)=>a-b);
      m.rate=ordered[Math.floor(ordered.length/2)];
    }
    if(!moved&&prediction&&prediction.to!==start.p){
      const demand=m.goals.find(g=>g.at===prediction.to);
      if(demand&&!equalFace(face,demand.face)){
        // A denied attempt in an incompatible pose is evidence for a
        // conditional entry, not for an everlasting wall.
        demand.guarded=true;
        notes.push('conditional-entry');
      }else{
        m.denied.add(start.p+'/'+m.action);
        notes.push('blocked-edge');
      }
    }
    if(moved&&prediction&&pos!==prediction.to){
      if(prediction.force&&prediction.contact===pos)m.bands.delete(pos);
      notes.push('unexpected-arrival');
    }
    if(refreshed&&m.supply.has(pos)){
      m.used|=m.supply.get(pos);notes.push('recharge');
    }
    const change=assimilate(m,seen);
    if(change||notes.length)prepare(m);
    const touched=m.tools.filter(t=>position(t,m.tick)===pos);
    const role=axesOfChange(start,face);
    if(role&&touched.length===1){
      const device=touched[0];
      m.sampled.add(device.icon);
      const claim=this.k.expect({scope:this.name,subject:device.icon,
        relation:'contact-changes-feature',object:role,when:{contact:'coincidence'},
        alternative:'coincident change of another carrier'});
      const proof=this.k.justify(claim,true,{kind:'observed-feature',ref,before:b.o.observation_ref,
        old:[start.mask,start.paint],current:[face.mask,face.paint]});
      learnEffect(m,device,start,face,proof);
      notes.push({role,claim,proof});
    }
    for(let i=0;i<m.goals.length;i++){
      const g=m.goals[i];
      if(pos===g.at&&equalFace(face,g.face)&&m.goals.length>1)m.acquired|=1<<i;
    }
    m.visits.set(pos,1+(m.visits.get(pos)??0));
    m.current=seen;
    if(m.plan)m.plan.path.shift();
    if(!own||change||corrected||role||refreshed||!moved)m.plan=undefined;
    return {notes,learned:!!role||corrected};
  }
}
