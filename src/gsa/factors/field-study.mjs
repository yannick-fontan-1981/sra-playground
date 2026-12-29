// Keep alternative causes of motion alive until a PUBLIC observation can
// separate them. A single accepted action can change every occupant. The
// final pose, contacts in transit and the clock are independent variables.
import {digitize} from './cell-field.mjs';
import {applicableField,fieldDimensions} from './field-laws.mjs';
import {reviewModels} from './widen.mjs';
import {deliberate} from './inquiry.mjs';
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
  if(state.material)for(const [i,c] of Object.entries(state.material))v[i]=c;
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
    const dimensions=new Set([...Object.keys(selected.law),...Object.keys(rival.law)]);
    const toggled=[...dimensions].filter(k=>rival.law[k]!==selected.law[k]&&
      JSON.stringify(rival.law[k])!==JSON.stringify(selected.law[k]));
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
  return menu.filter(d=>axes.includes(d)||d===5&&(law.release||law.wait)).map(command=>({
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

// Replay the entire available prefix. A candidate that explains the
// latest picture while breaking an earlier observation is inadmissible.
export function reopenField(g,programs,menu,history,cut={},budget={}){
  const axes=fieldDimensions(g,menu,cut);
  if(!axes.length||!programs.length)return;
  const seeds=programs.slice(0,6).map(p=>p.law);
  const result=reviewModels({seeds,alternatives:()=>axes,history,
    initial:()=>g.start,transition:(s,d,law)=>projectMotion(g,s,d,law),
    compare:(s,t)=>complete(g,s)===t.credit&&(t.credit||agrees(predictedSurface(g,s),t.values)),
    admissible:applicableField,depth:2,limit:160,work:1536,keep:16,...budget});
  const trials=result.accepted.map(({model:law,patch,state,origin,observed})=>({
    law,state,support:programs[origin].support-Object.keys(patch).length,
    patch:Object.keys(patch),observed
  }));
  return {programs:trials,stats:result.stats};
}

// Select a complete continuation after the state space has been
// widened. The same command sequence is tested across the surviving
// explanations. A risky or unaffordable suffix does not count as a plan.
export function compareFields(g,programs,menu,left,budget=12000){
  const active=programs.filter(p=>!p.exhausted).slice(0,12);
  if(!active.length||left<1)return;
  const paths=new Map();
  let expanded=0;
  for(const [i,p] of active.entries()){
    if(!p.path?.length||p.path.length>left||!menu.includes(p.path[0].command)){
      const limit=Math.floor((budget-expanded)/(active.length-i));
      if(limit<1)continue;
      const trial=fieldRoute(g,p,menu,left,limit);
      expanded+=trial.expanded;
      if(!trial.path?.length){p.cut=!!trial.cut;p.exhausted=!trial.cut;continue}
      p.path=trial.path;
    }
    const commands=p.path.map(t=>t.command),id=JSON.stringify(commands);
    if(!paths.has(id))paths.set(id,{p,commands});
  }
  if(!paths.size)return {expanded};
  const models=active.map(p=>({
    state:p.state,advance:(s,d)=>projectMotion(g,s,d,p.law),
    visible:s=>complete(g,s)?true:predictedSurface(g,s),
    complete:s=>complete(g,s)
  }));
  const [best]=deliberate(models,[...paths.values()].map(t=>t.commands),{remaining:left});
  if(!best)return {expanded};
  return {expanded,chosen:paths.get(best.key).p,proof:{
    paths:paths.size,models:models.length,success:best.success,safe:best.valid,distinction:best.info}};
}

// Before a costly commitment, test variants against the very same
// prospective trajectory. A different path can replace the incumbent
// only if it also succeeds under that incumbent's own assumptions.
export function preflight(g,p,menu,left,history,options={},limit=3600){
  if(!p.path?.length||p.path.length<2||history.length>128||limit<1)return;
  const rival=reopenField(g,[p],menu,history,options,{depth:1,limit:32,keep:16,work:512});
  if(!rival?.programs.length)return;
  const candidates=[p,...rival.programs];
  const commands=p.path.map(t=>t.command);
  const models=candidates.map(q=>({state:q.state,
    advance:(s,d)=>projectMotion(g,s,d,q.law),complete:s=>complete(g,s),
    visible:s=>complete(g,s)?true:predictedSurface(g,s)}));
  const [existing]=deliberate(models,[commands],{remaining:left});
  if(!existing)return;
  const proof={models:models.length,agreed:existing.success,valid:existing.valid,
    variants:0,expanded:0,replaced:false};
  if(existing.success===models.length)return {proof};
  const question=rival.programs.filter((_,j)=>!existing.reports[j+1].success);
  const paths=[];
  for(const [i,q] of question.entries()){
    const budget=Math.floor((limit-proof.expanded)/(question.length-i));
    if(budget<=0)break;
    const trial=fieldRoute(g,q,menu,left,budget);
    proof.expanded+=trial.expanded;
    if(trial.path?.length)paths.push(trial.path.map(t=>t.command));
  }
  const comparisons=deliberate(models,paths,{remaining:left});
  proof.variants=comparisons.length;
  const better=comparisons.find(t=>t.reports[0].success&&t.success>existing.success&&
    t.valid>=existing.valid&&t.score>existing.score);
  if(!better)return {proof};
  const path=[];
  let state=p.state;
  for(const command of better.path){
    state=projectMotion(g,state,command,p.law);
    if(!state)return {proof};
    path.push({command,edge:{state}});
    if(complete(g,state))break;
  }
  // Price the exact suffix actually offered, including early completion.
  const [chosen]=deliberate(models,[path.map(t=>t.command)],{remaining:left});
  if(!chosen||chosen.success<=existing.success||chosen.valid<existing.valid||chosen.score<=existing.score)return {proof};
  return {path,proof:{...proof,replaced:true,instead:chosen.success,old:commands}};
}

export class FieldStudy{
  constructor(options={}){
    this.options=options;
    if(options.expand)this.counts={models:0,reviews:0,tried:0,checked:0,refuted:0,cut:0,offered:0,used:0,verified:0,credit:0};
    if(options.preflight)this.screened={runs:0,models:0,disagreement:0,variants:0,expanded:0,replaced:0,issued:0,verified:0};
    this.learned={};
    this.boundary();
  }
  boundary(){
    this.checked=false;this.g=undefined;this.programs=[];this.focus=undefined;
    this.verifications=0;this.errors=0;
    this.history=[];this.revisions=0;this.review=undefined;this.challenged=false;
  }
  reopen(cause){
    if(!this.options.expand||this.revisions>=3||this.history.length>128)return;
    const review=reopenField(this.g,this.programs,this.menu,this.history,this.options);
    if(!review)return;
    this.revisions++;
    const {stats}=review;
    this.counts.reviews++;this.counts.tried+=stats.tried;this.counts.checked+=stats.tested;
    this.counts.refuted+=stats.refuted;this.counts.cut+=Number(stats.cut);
    this.review={cause,depth:this.revisions,...review.stats};
    if(!review.programs.length)return;
    return review.programs;
  }
  propose(scene,menu,left,budget=30000){
    if(!this.checked){
      this.checked=true;
      if(!axes.some(d=>menu.includes(d)))return;
      const g=this.g=interpret(scene,this.options);
      if(g){
        if(this.counts)this.counts.models++;
        this.menu=menu.slice();
        this.programs=candidates(g,menu,this.learned,this.options);
        if(this.options.expand&&g.start.objects.length>g.goals.filter(c=>c.length).length)
          this.programs=this.programs.map(p=>({...p,law:{...p.law,retain:false,
            retention:{unit:'actor',span:-1}},patch:['retention'],observed:0}));
      }
    }
    const g=this.g;
    if(!g||!this.programs.length)return;
    const pending=this.options.expand&&this.programs.some(p=>p.patch);
    const decision=pending?compareFields(g,this.programs,menu,left,Math.min(12000,budget)):undefined;
    if(pending&&!decision?.chosen)return;
    for(const p of decision?[decision.chosen]:this.programs){
      if(p.exhausted)continue;
      let expanded=decision?.expanded??0;
      if(!p.path?.length||p.path.length>left||!menu.includes(p.path[0].command)){
        if(budget<=0)break;
        const result=fieldRoute(g,p,menu,left,budget);
        expanded=result.expanded;budget-=expanded;
        p.path=result.path;
        if(!p.path?.length){p.exhausted=true;p.cut=!!result.cut;continue}
      }
      let preview;
      if(this.screened&&!this.challenged&&!p.patch&&p.path.length>1){
        this.challenged=true;
        const scan=preflight(g,p,menu,left,this.history,this.options,Math.min(budget,3600));
        if(scan){
          preview=scan.proof;
          const m=this.screened;
          m.runs++;m.models+=preview.models;m.disagreement+=Number(preview.agreed<preview.models);
          m.variants+=preview.variants;m.expanded+=preview.expanded;
          if(scan.path){p.path=scan.path;m.replaced++}
        }
      }
      const protection=this.options.intervals&&guardField(g,p,menu);
      if(protection)p.path=protection.path;
      const {command:d,edge:{state:future}}=p.path[0];
      this.focus=p;
      const reached=future.objects.filter(o=>placed(g,o)).length;
      if(this.counts&&p.patch)this.counts.offered++;
      const proof={law:'field',phase:'projection',shape:[g.w,g.h],scale:g.scale,
        conditions:g.goals.filter(t=>t.length).length,sites:g.pockets.length,
        ...preview&&{preview},tests:dispute(g,this.programs,p,d,future),...protection&&{protection:protection.proof},
        ...p.patch&&{revision:{...this.review,axes:p.patch,verified:p.observed,comparison:decision?.proof}},
        hypothesis:p.law,hypotheses:this.programs.length,learned:{...this.learned},
        observed:p.state.objects.map(identity),projection:future.objects.map(identity),
        clocks:future.hazards.map(location),attached:future.held,forcing:future.force,
        expanded,remaining:p.path.length,reached,verified:this.verifications,revised:this.errors};
      return {command:{d},proof,future,terminal:p.path.length===1,
        utility:2+Math.log2(1+g.start.objects.length+g.start.hazards.length+reached+this.verifications)};
    }
    if(this.options.expand&&budget>0&&!this.review&&this.programs.every(p=>p.exhausted&&!p.cut)){
      const reopened=this.reopen('no-route');
      if(reopened){
        this.programs=reopened;
        return this.propose(scene,menu,left,budget);
      }
    }
  }
  // Collect the visible futures before feedback can modify the
  // population of laws. No path, hidden clock or latent material
  // assignment enters the public comparison.
  publicAlternatives(test){
    if(!this.g||!this.focus||!test?.future)return;
    const g=this.g,{state,law}=this.focus;
    const predict=d=>{
      const future=projectMotion(g,state,d,law);
      if(future&&!complete(g,future))return JSON.stringify(Array.from(predictedSurface(g,future)));
    };
    const read=s=>{
      const v=digitize(s.rows,g)?.values;
      if(v)return JSON.stringify(Array.from(v));
    };
    return {predict,read,expected:JSON.stringify(Array.from(predictedSurface(g,test.future)))};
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
    let survivors=[];
    if(this.options.expand&&this.history.length<=128)
      this.history.push({input:command.d,values:changed?.values,credit:!!credit});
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
    const repaired=!survivors.length&&!credit&&changed&&this.reopen('refuted');
    if(repaired)survivors=repaired;
    if(!repaired&&survivors.length&&!this.options.noRecall){
      for(const k of keys){
        const value=survivors[0].law[k];
        if(typeof value==='boolean'&&survivors.every(t=>t.law[k]===value)&&programs.some(t=>t.law[k]!==value)){
          this.learned[k]=(this.learned[k]??0)+(value?1:-1);learned.push(k);
        }
      }
    }
    this.programs=survivors;
    const ok=!!test&&survivors.includes(this.focus)&&credit===test.terminal;
    if(test?.proof?.preview&&this.screened){
      this.screened.issued++;this.screened.verified+=Number(ok);
    }
    if(test?.proof?.revision&&this.counts){
      this.counts.used++;this.counts.verified+=Number(ok);this.counts.credit+=Number(!!credit&&ok);
    }
    if(ok)this.verifications++;else if(test)this.errors++;
    if(!survivors.includes(this.focus))this.focus=undefined;
    const check=test?.proof.tests;
    const confirmed=check?.C27&&ok?{remaining:check.C27.preserved,prior:check.C27.kept.length}:undefined;
    return {ok,removed:programs.length-(repaired?0:survivors.length),supported:survivors.length,learned,
      ...repaired&&{revision:this.review},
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
