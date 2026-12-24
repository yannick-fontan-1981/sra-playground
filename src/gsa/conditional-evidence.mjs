// A visible surface can be a command, a condition, or the coverage
// of either by a mobile. Compare the two ends of a transition before
// carrying the interpretation into a scene with fewer matching marks.
import { relayAxes, relayGateClosed } from '../sic/observed-relay-plan.ts';

const name=p=>[p%64,p>>6].join();
const index=k=>{const [x,y]=k.split(',').map(Number);return x+64*y;};
const tile=(f,p)=>f.scene.tiles.get(name(p));
const pressed=(s,p)=>s.actors.includes(p)||s.loads.includes(p)||s.reflectors.includes(p)||!!s.subjects?.includes(p);
const pattern=(f,p)=>tile(f,p)?.pixels.join();
const center=t=>t?.pixels[t.pixels.length>>1];


// Test a layered explanation before asking a path search to move an
// apparent box. The visible border may be shared with a control hidden
// under an actor. Its exposed accent may instead be seen in the centre
// of a projection on the opposite arm.
export function activePanels(m,s,f){
  const bindings=[];
  for(const p of s.actors){
    const rim=tile(f,p).pixels.filter((_,i)=>!f.shape.mask.includes(i));
    const accent=rim.find(v=>rim.filter(x=>x===v).length===1);
    const base=rim.find(v=>v!==accent);
    if(accent==null||[base,accent].some(v=>v===f.shape.floor||v===f.shape.backing)||
      rim.filter(v=>v===base).length!==rim.length-1)continue;
    const sites=s.loads.filter(q=>{
      const t=tile(f,q);
      return center(t)===accent&&t.pixels.every((v,i)=>i===(t.pixels.length>>1)||v===base);
    });
    if(!sites.length)continue;
    for(const q of sites){
      const weight=pattern(f,q);
      m.floor.delete(q);
      m.water.add(q);
      s.loads.splice(s.loads.indexOf(q),1);
      bindings.push({cell:q,control:p,activeWhenPressed:true,paint:weight});
    }
    if(!f.scene.plates.includes(name(p)))f.scene.plates.push(name(p));
  }
  return bindings;
}

export function coveredCommand(m,s,f){
  const fluid=new Set([...m.water].filter(p=>tile(f,p)?.uniform).map(p=>center(tile(f,p))));
  const signals=new Map();
  for(const [label,t] of f.scene.tiles){
    const p=index(label);
    if(t.uniform||m.floor.has(p)||m.water.has(p)||t.gate||t.mirror)continue;
    const accent=center(t);
    if(f.scene.plates.some(k=>f.scene.tiles.get(k).plateAccent===accent))continue;
    const marks=t.pixels.filter((_,i)=>f.shape.mask.includes(i)&&i!==(t.pixels.length>>1));
    if(!marks.every(v=>fluid.has(v)))continue;
    const rim=t.pixels.filter((_,i)=>!f.shape.mask.includes(i));
    if(!rim.every(v=>v===rim[0])||fluid.has(rim[0]))continue;
    if(!signals.has(accent))signals.set(accent,[]);
    signals.get(accent).push(p);
  }
  const matches=[];
  for(const [accent,cells] of signals){
    if(!cells.some(p=>relayAxes.some(d=>cells.includes(p+d))))continue;
    const eligible=p=>m.floor.has(p)||m.water.has(p)||cells.includes(p);
    for(const [j,r] of s.reflectors.entries()){
      const arms=m.arms[j];
      for(const [a,b] of [arms,arms.slice().reverse()]){
        for(let n=1;n<64;n++){
          const from=r+a*n,to=r+b*n;
          if(!eligible(from)||!eligible(to))break;
          if(!pressed(s,from))continue;
          if(s.loads.includes(from)&&s.loads.includes(to)&&center(tile(f,to))===accent&&
            center(tile(f,from))!==accent&&pattern(f,from)!==pattern(f,to)){
            matches.push({from,to,cells,accent});
          }
          break;
        }
      }
    }
  }
  if(matches.length!==1)return;
  const h=matches[0];
  for(const cell of h.cells)m.water.add(cell);
  s.loads.splice(s.loads.indexOf(h.to),1);
  if(!f.scene.plates.includes(name(h.to)))f.scene.plates.push(name(h.to));
  return h;
}

export function loneSurface(m,s,f,known){
  const gaps=new Set([...m.water].filter(p=>tile(f,p)?.uniform).map(p=>center(tile(f,p))));
  const marks=[];
  for(const [k,t] of f.scene.tiles){
    const p=index(k);
    if(m.floor.has(p)||m.water.has(p)||t.gate||t.object||t.uniform||t.mirror||t.plate||pressed(s,p))continue;
    const accent=center(t);
    const control=f.scene.plates.filter(c=>f.scene.tiles.get(c).plateAccent===accent);
    if(control.length!==1)continue;
    const pigment=t.pixels[0];
    if(pigment===f.shape.floor||pigment===f.shape.backing||gaps.has(pigment))continue;
    const mid=t.pixels.length>>1;
    if(!t.pixels.every((v,i)=>i===mid||(f.shape.mask.includes(i)?gaps.has(v):v===pigment)))continue;
    const paint=t.pixels.map((v,i)=>i===mid?v:pigment).join();
    const mark={cell:p,control:index(control[0]),activeWhenPressed:true};
    marks.push({...mark,paint,source:known?'similar pressure':'shape of gap'});
  }
  return marks;
}

export class Switches {
  constructor(k){this.k=k;this.paint=new Map();}
  observe({field:f,prior,before,after,source,ref}){
    for(const label of prior.scene.plates){
      const control=index(label);
      if(pressed(before,control)||!pressed(after,control))continue;
      const accent=tile(prior,control)?.plateAccent;
      if(accent==null)continue;
      for(const [site,t] of prior.scene.tiles){
        const p=index(site);
        if(t.uniform||t.plate||t.gate||t.passable||t.mirror||center(t)!==accent||
          pressed(before,p)||pressed(after,p))continue;
        const next=tile(f,p);
        if(!next||!next.object||pattern(prior,p)===pattern(f,p)||center(next)!==accent)continue;
        const beforeInk=pattern(prior,p),paint=pattern(f,p);
        const id=this.k.expect({subject:beforeInk,relation:'pressure-appearance',object:paint,
          scope:'universe',when:{accent},alternative:'arrival of a similar body'});
        this.k.justify(id,true,{kind:'paint-change',ref,source,control,site:p});
        this.paint.set(beforeInk,{paint,id,accent});
      }
    }
  }
  apply(m,s,f){
    const effects=[];
    for(const [label,t] of f.scene.tiles){
      const cell=index(label);
      if(t.uniform||m.floor.has(cell)||m.water.has(cell)||pressed(s,cell))continue;
      const record=this.paint.get(pattern(f,cell));
      if(!record||this.k.status(record.id).state!=='supported')continue;
      const controls=f.scene.plates.map(index).filter(q=>tile(f,q).plateAccent===record.accent);
      if(controls.length!==1)continue;
      m.platforms??=[];
      const mark={cell,control:controls[0],activeWhenPressed:true};
      m.platforms.push(mark);
      m.water.add(cell);
      effects.push({...mark,id:record.id,paint:record.paint});
    }
    return effects;
  }
}

// An open gate observed while a matching control is occupied has the
// opposite polarity from an open gate observed at rest. Do not assume
// that every initially open gate will close when pressed.
export function restoreControls(m,s,f){
  const restored=[];
  for(const gate of m.gates){
    const seen=tile(f,gate.cell)?.gate;
    if(!seen||gate.opensWhen)continue;
    const direct=f.scene.plates.map(index).filter(p=>tile(f,p)?.plateAccent===seen.accent);
    let origin;
    if(direct.length===1&&pressed(s,direct[0]))origin=direct[0];
    if(!direct.length&&seen.open){
      const matches=s.actors.filter(p=>!f.scene.plates.includes(name(p))&&
        tile(f,p)?.pixels.some((x,i)=>!f.shape.mask.includes(i)&&x===seen.accent));
      if(matches.length===1)origin=matches[0];
    }
    if(origin==null)continue;
    gate.control=origin;
    gate.closedWhenPressed=!seen.open;
    restored.push({cell:gate.cell,control:origin,initiallyOpen:seen.open,hidden:!direct.length});
  }
  return restored;
}

// Do not trap the last participant on a side branch with no goal,
// no other body to exchange with and no local control to leave again.
// Constrain planning only. Failure still permits an unrestricted search.
export function keepExits(m,s){
  const retreats=[];
  for(const g of m.gates){
    if(g.closedWhenPressed||g.control==null)continue;
    const reachable=new Set(m.goals);
    for(const p of reachable)for(const d of relayAxes){
      const q=p+d;
      if(q!==g.cell&&m.floor.has(q))reachable.add(q);
    }
    if(!reachable.has(g.control))continue;
    const fringe=relayAxes.map(d=>g.cell+d).filter(p=>m.floor.has(p)&&!reachable.has(p));
    if(!fringe.length)continue;
    const isolated=new Set(fringe);
    for(const p of isolated)for(const d of relayAxes){
      const q=p+d;
      if(q!==g.cell&&m.floor.has(q))isolated.add(q);
    }
    if(s.actors.some(p=>isolated.has(p))||m.gates.some(q=>isolated.has(q.control)))continue;
    retreats.push({g,isolated});
  }
  return t=>retreats.every(({g,isolated})=>!relayGateClosed(g,t.after,m.plate)||
    !t.after.actors.some(p=>isolated.has(p)));
}

// Learn displacement from a change in the visible surface at the
// destination. A predicted support is not itself a witness.
export class Closure {
  constructor(k){this.k=k;}
  observe({model:m,before,after,prior,field,ref,source}){
    for(const [position,d] of Object.entries(m.observedPistons??{})){
      const p=+position,q=p+d;
      const g=m.gates.find(t=>t.cell===p);
      if(!g||g.control==null||!before.loads.includes(p)||
        !relayGateClosed(g,after,m.plate)||relayGateClosed(g,before,m.plate))continue;
      if(pattern(prior,g.control)===pattern(field,g.control))continue;
      const old=tile(prior,q),next=tile(field,q);
      if(!old?.uniform||!next||after.actors.includes(q)||after.reflectors.includes(q))continue;
      const changed=pattern(prior,q)!==pattern(field,q)&&pattern(prior,p)!==pattern(field,p);
      const active=changed&&!next.uniform&&!next.plate&&!next.mirror&&
        !after.loads.includes(p)&&!after.loads.includes(q);
      this.rule=this.k.expect({subject:'closing obstruction',relation:'displaces-to-gap',
        object:'new surface',when:{adjacent:true},scope:'universe',
        alternative:'the obstruction remains covered or the load stays in place'});
      this.k.justify(this.rule,active,{kind:'two-site-displacement',source,ref,from:p,to:q,
        control:g.control,contact:pressed(after,g.control)});
    }
  }
  recover(m,s,f){
    if(!this.rule||this.k.status(this.rule).state!=='supported')return;
    const single=p=>{
      const choices=relayAxes.filter(d=>m.water.has(p+d)&&!s.supports.includes(p+d)&&
        !m.platforms?.some(t=>t.cell===p+d));
      return choices.length===1?choices[0]:undefined;
    };
    const candidates=m.gates.filter(g=>g.control!=null&&tile(f,g.cell)?.gate&&single(g.cell));
    if(candidates.length!==1)return;
    const [gate]=candidates;
    const control=gate.control;
    m.observedPistons={...m.observedPistons,[gate.cell]:single(gate.cell)};
    const blocked=s.loads.filter(p=>!m.gates.some(t=>t.cell===p)&&single(p)&&
      !m.floor.has(p-single(p))&&relayAxes.filter(d=>m.floor.has(p+d)).length<=1);
    const context={proof:this.rule,origin:gate.cell,target:gate.cell+single(gate.cell),control};
    if(blocked.length!==1||!pressed(s,control))return context;
    const [q]=blocked;
    const d=single(q);
    m.gates.push({cell:q,control,closedWhenPressed:!pressed(s,control)});
    m.observedPistons[q]=d;
    return {...context,alternative:{origin:q,target:q+d,control,grounding:this.rule}};
  }
}
