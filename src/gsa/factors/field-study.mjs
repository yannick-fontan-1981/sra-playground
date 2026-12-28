// Keep alternative causes of motion alive until a PUBLIC observation can
// separate them. A single accepted action can change every occupant. The
// final pose, contacts in transit and the clock are independent variables.
import {digitize} from './cell-field.mjs';
import {interpret} from './field-roles.mjs';
import {placed,complete,keyOf,projectMotion} from './motion-field.mjs';
import {costGoal,alternatives} from './search.mjs';
import {shortestInterruption,interruption} from './interruption.mjs';

const keys=['settle','retain','wrap','autonomous','transmit','release'];
const axes=[1,2,3,4];
const identity=o=>[o.i,o.type];
const location=q=>[q.x,q.y,q.dx,q.dy];
function box(q,fn){
  for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)fn(q.x+x,q.y+y,x,y);
}
export function predictedSurface(g,state){
  const v=g.values.slice();
  for(const t of g.start.objects)v[t.i]=g.ground;
  for(const q of g.start.hazards)box(q,(x,y)=>{v[y*g.w+x]=g.ground});
  for(const t of state.objects)v[t.i]=t.type;
  for(const q of state.hazards)box(q,(x,y,u,w)=>{
    const sign=2*u===q.w-1+q.offsetX*q.dx&&2*w===q.h-1+q.offsetY*q.dy;
    v[y*g.w+x]=sign?q.ink:q.color;
  });
  return v;
}
const agrees=(first,second)=>!!second&&first.length===second.length&&first.every((v,j)=>v===second[j]);
export function candidates(g,menu,experience,cut={}){
  const contacts=g.goals.filter(t=>t.length).length;
  const uniform=g.sides.slice(1).every(x=>x===g.sides[1]);
  // The relative abundance of possible destinations suggests attaching at
  // first contact. A single pocket may instead need a final simultaneous pose.
  const expectation={settle:true,retain:contacts>2*g.start.objects.length||
    g.start.objects.some(t=>placed(g,t)),wrap:uniform,autonomous:true,transmit:true,release:true};
  const options={
    settle:cut.noSettle?[false]:[true,false],
    retain:cut.noRetain?[false]:[false,true],
    wrap:cut.noWrap?[false]:[false,true],
    autonomous:g.start.hazards.some(q=>q.dx||q.dy)&&!cut.noClock?[true,false]:[false],
    transmit:g.paint.size&&!cut.noTransmission?[true,false]:[false],
    release:menu.includes(5)&&!cut.noRelease?[true,false]:[false]
  };
  let programs=[{law:{},support:0,state:g.start}];
  for(const k of keys)programs=programs.flatMap(p=>options[k].map(v=>{
    const confidence=experience[k]??0;
    const preference=expectation[k]===v?.5:-.5;
    return {...p,law:{...p.law,[k]:v},support:p.support+preference+
      (v?1:-1)*Math.max(-2,Math.min(2,confidence))};
  }));
  return programs.sort((a,b)=>b.support-a.support);
}

// Two observable consequences are distinct when they predict different
// credit or different occupied cells. Unobservable forces alone do not
// establish a disagreement. Prefer the nearest competing explanation.
export function dispute(g,programs,selected,d,future){
  const expected=complete(g,future),surface=!expected&&predictedSurface(g,future);
  const kept=selected.state.objects.flatMap((o,j)=>placed(g,o)?[j]:[]);
  const partial=kept.length>0&&kept.length<selected.state.objects.length;
  let other;
  for(const rival of programs){
    if(rival===selected)continue;
    const toggled=keys.filter(k=>rival.law[k]!==selected.law[k]);
    if(other&&toggled.length>=other.toggled.length)continue;
    const v=projectMotion(g,rival.state,d,rival.law);
    if(!v)continue; // a warning is not a different, testable prediction
    const credit=complete(g,v);
    if(credit!==expected)other={toggled,credit};
    else if(!credit){
      const next=predictedSurface(g,v);
      const cell=next.findIndex((c,i)=>c!==surface[i]);
      if(cell>=0)other={toggled,cell,expected:surface[cell],instead:next[cell]};
    }
  }
  const preserved=kept.filter(j=>placed(g,future.objects[j])).length;
  return {...other&&{C13:other},...partial&&{C27:{kept,preserved}}};
}
function operators(g,law,menu){
  return menu.filter(d=>axes.includes(d)||d===5&&law.release).map(command=>({
    command,project:s=>{
      const state=projectMotion(g,s,command,law);
      if(state)return {state};
    }
  }));
}
export function fieldRoute(g,program,menu,left,limit=25000){
  const goal=costGoal(t=>complete(g,t),{worth:1});
  const {paths,expanded,cut}=alternatives(program.state,operators(g,program.law,menu),[goal],{
    identify:keyOf,remaining:left,limit,complete:goal.holds
  });
  return {path:paths[0]?.path,expanded,cut};
}

// Test a release immediately before committing to it. A command may
// suspend adhesion without a displacement, or displace a supported body
// while the mode is unchanged. The two interruptions have different ends.
export function guardField(g,p,menu,limit=16000){
  const path=p.path,next=path[0].edge.state;
  const protectedRoles=p.state.objects.flatMap((o,j)=>placed(g,o)?[j]:[]);
  const aims=[
    {kind:'enabled',holds:s=>s.held},
    {kind:'placements',roles:protectedRoles,holds:s=>protectedRoles.every(j=>placed(g,s.objects[j]))}
  ];
  const questions=aims.filter(a=>a.holds(p.state)&&!a.holds(next));
  if(!questions.length)return;
  const goal=t=>complete(g,t),actions=operators(g,p.law,menu);
  const tests=questions.map(({holds,...a})=>{
    const r=shortestInterruption(p.state,path,{goal,holds,identify:keyOf,operators:()=>actions,
      limit:Math.floor(limit/questions.length)});
    return {...a,...r,commands:r.path.map(t=>t.command)};
  });
  const maxima=seq=>aims.map(a=>interruption(seq,a.holds).peak);
  const limits=maxima(path);
  const alternatives=tests.filter(t=>{
    const peaks=maxima(t.path);
    return peaks.every((v,i)=>v<=limits[i])&&peaks.some((v,i)=>v<limits[i]);
  });
  const chosen=alternatives.sort((a,b)=>a.path.length-b.path.length)[0];
  return {path:chosen?.path??path,proof:{tested:tests.map(({path,...rest})=>rest),
    original:path.map(t=>t.command),replaced:!!chosen}};
}

export class FieldStudy{
  constructor(options={}){
    this.options=options;
    this.learned={};
    this.boundary();
  }
  boundary(){
    this.checked=false;this.g=undefined;this.programs=[];this.focus=undefined;
    this.verifications=0;this.errors=0;
  }
  propose(scene,menu,left){
    if(!this.checked){
      this.checked=true;
      if(!axes.some(d=>menu.includes(d)))return;
      const g=this.g=interpret(scene);
      if(g)this.programs=candidates(g,menu,this.learned,this.options);
    }
    const g=this.g;
    if(!g||!this.programs.length)return;
    let budget=30000;
    for(const p of this.programs){
      if(p.exhausted)continue;
      let expanded=0;
      if(!p.path?.length||p.path.length>left||!menu.includes(p.path[0].command)){
        if(budget<=0)break;
        const result=fieldRoute(g,p,menu,left,budget);
        expanded=result.expanded;budget-=expanded;
        p.path=result.path;
        if(!p.path?.length){p.exhausted=true;continue}
      }
      const protection=this.options.intervals&&guardField(g,p,menu);
      if(protection)p.path=protection.path;
      const {command:d,edge:{state:future}}=p.path[0];
      this.focus=p;
      const reached=future.objects.filter(o=>placed(g,o)).length;
      const proof={law:'field',phase:'projection',shape:[g.w,g.h],scale:g.scale,
        conditions:g.goals.filter(t=>t.length).length,sites:g.pockets.length,
        tests:dispute(g,this.programs,p,d,future),...protection&&{protection:protection.proof},
        hypothesis:p.law,hypotheses:this.programs.length,learned:{...this.learned},
        observed:p.state.objects.map(identity),projection:future.objects.map(identity),
        clocks:future.hazards.map(location),attached:future.held,forcing:future.force,
        expanded,remaining:p.path.length,reached,verified:this.verifications,revised:this.errors};
      return {command:{d},proof,future,terminal:p.path.length===1,
        utility:2+Math.log2(1+g.start.objects.length+g.start.hazards.length+reached+this.verifications)};
    }
  }
  effect(n,test){
    return !!n&&agrees(predictedSurface(this.g,test.future),digitize(n.rows,this.g)?.values);
  }
  continuation(menu){
    const path=this.focus?.path;
    if(path?.length&&menu.includes(path[0].command))return {complete:true,cost:path.length,next:{d:path[0].command}};
  }
  observe(s,n,command,credit,test){
    const g=this.g,programs=this.programs;
    if(!g||!programs.length)return;
    const changed=n&&digitize(n.rows,g);
    const survivors=[];
    for(const p of programs){
      const future=projectMotion(g,p.state,command.d,p.law);
      if(!future||complete(g,future)!==credit)continue;
      if(!credit&&!agrees(predictedSurface(g,future),changed?.values))continue;
      p.state=future;
      if(p.path?.[0].command===command.d)p.path=p.path.slice(1);
      else {p.path=undefined;p.exhausted=false}
      survivors.push(p);
    }
    // Log only discriminations: no evidence if both mechanisms survive,
    // or if the opposite hypothesis had already been refuted earlier.
    const learned=[];
    if(survivors.length&&!this.options.noRecall){
      for(const k of keys){
        const value=survivors[0].law[k];
        if(survivors.every(t=>t.law[k]===value)&&programs.some(t=>t.law[k]!==value)){
          this.learned[k]=(this.learned[k]??0)+(value?1:-1);learned.push(k);
        }
      }
    }
    this.programs=survivors;
    const ok=!!test&&survivors.includes(this.focus)&&credit===test.terminal;
    if(ok)this.verifications++;else if(test)this.errors++;
    if(!survivors.includes(this.focus))this.focus=undefined;
    const check=test?.proof.tests;
    const confirmed=check?.C27&&ok?{remaining:check.C27.preserved,prior:check.C27.kept.length}:undefined;
    return {ok,removed:programs.length-survivors.length,supported:survivors.length,learned,
      ...check?.C13&&ok&&{distinguished:check.C13.toggled},...confirmed&&{preservation:confirmed}};
  }
}

import {separatingTrial} from './opportunity.mjs';
// Hold other laws fixed. A different internal assignment or a collision
// warning alone cannot distinguish the two public predictions.
export function fieldTrial(g,state,law,revision,menu,budget){
  const pair=[law,{...law,...revision}].map(law=>({state,law}));
  const choices=menu.filter(d=>axes.includes(d)||d===5);
  return separatingTrial(pair,()=>choices,(q,d)=>{
    const future=projectMotion(g,q.state,d,q.law);
    if(!future)return null;
    if(complete(g,future))return {credit:true,reading:null};
    return {credit:false,reading:predictedSurface(g,future),next:{state:future,law:q.law}};
  },{identify:t=>keyOf(t.state),...budget});
}
