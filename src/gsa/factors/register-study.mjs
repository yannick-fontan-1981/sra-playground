import {RevisableStudy} from './revisable-study.mjs';
import {views,checkViews,executionTests} from './execution-study.mjs';
import {instructionFields,cards,registerReading} from './actor-registers.mjs';
import {learnUnit,noteRead} from './register-units.mjs';
import {copy,initialState,tick,agreement,success,readout,stamp} from './instructions.mjs';
import {synthesize} from './programs.mjs';
import {obstructionTest,closingTest} from './response-timing.mjs';
import {extensions,reserveTests,reserveForecast,checkVisibility} from './visible-reserves.mjs';
import {turnVariants,programmeControls,announcedMotion,readMotion,landingTests} from './register-contrasts.mjs';

// Distinct controls can affect different state variables. Do not assign
// the meaning of a new radial control from its position, ink or shape.
const radial=['shorten','repel'];
function models(field,memory){
  const free=[...field.vocabulary];
  if(free.length>radial.length)return [];
  const answers=[];
  for(let i=0;i<2**free.length;i++){
    const symbols=new Map(field.symbols);
    const known=new Map([...memory.values()].map(t=>[t.form,t.role]));
    let consistent=true,conflict=0;
    for(const [j,[c,form]]of free.entries()){
      const role=radial[(i>>j)&1];
      if(known.has(form)&&known.get(form)!==role){consistent=false;break}
      if(!known.has(form)&&[...known.values()].includes(role))conflict++;
      known.set(form,role);
      symbols.set(c,{role,form});
    }
    if(consistent)answers.push({...field,symbols,conflict});
  }
  return answers.sort((a,b)=>a.conflict-b.conflict);
}
function hypotheses(s,left,memory,flags){
  const fields=instructionFields(s,memory,flags.tapeTests,flags.unitChecks,flags.partialUnits);
  if(fields.length!==1)return;
  const candidates=models(fields[0],memory);
  let chosen,examined=0,trials=0;
  for(const field of candidates){
    if(chosen&&field.conflict>chosen.field.conflict)break;
    if(!field.risks.size&&![...field.symbols.values()].some(t=>t.role==='shorten'))continue;
    if(flags.noRisks)field.risks=new Set();
    if(flags.noResponses)field.silent=true;
    const result=synthesize(field,left,flags);
    examined+=result.examined;
    trials+=result.trials;
    if(result.best&&(!chosen||result.best.cost<chosen.best.cost))
      chosen={field,best:result.best,cut:result.cut};
  }
  if(!chosen)return;
  const actions=[];
  for(const t of chosen.best.stages){
    actions.push(...t.edits);
    for(let i=0;i<t.calls;i++)actions.push({execute:true});
  }
  return {...chosen,initial:initialState(chosen.field),actions,examined,trials,alternatives:candidates.length};
}
export function advance(field,state,input,s){
  if(input.execute)return {command:{d:5},next:tick(field,state),phase:'execute'};
  const next=copy(state);
  const list=state.word.slice(0,state.h[0]);
  let p;
  if(input.add!=null){
    p=field.source.labels.find(t=>t.c===input.add)?.p;
    list.push(input.add);
  }else{
    p=cards(s,field)[input.remove]?.p;
    list.splice(input.remove,1);
  }
  if(!p||!field.pads.has(state.p[0]))return;
  next.word=list;next.h[0]=list.length;
  return {command:{d:6,p},next,phase:input.add==null?'remove':'append'};
}
function alternatives(field,state){
  // Change one candidate cause at a time, holding the program fixed.
  // A role is only credited if the alternative cannot produce the
  // observation under any admissible response order.
  const tests=[];
  for(const [c,t]of field.symbols){
    if(!t.form)continue;
    const other=[...radial.filter(r=>r!==t.role),'inert'];
    const variants=new Map();
    for(const role of other){
      const symbols=new Map(field.symbols);
      symbols.set(c,{...t,role});
      const rival={...field,symbols};
      for(const n of turnVariants(rival,state)){
        variants.set(stamp(n),n);
      }
    }
    tests.push({c,role:t.role,other,states:[...variants.values()]});
  }
  return tests;
}
function describe(field,n){
  const actors=readout(field,n).map(t=>({...t,p:field.board.field[t.site].p}));
  return {actors,credit:success(n),editable:field.pads.has(n.p[0])};
}
export class RegisterStudy extends RevisableStudy{
  constructor(flags={}){
    super('retract an edit or execution with a contradicted spatial forecast');
    this.flags=flags;this.memory=new Map();this.boundary();
  }
  boundary(){
    this.session=undefined;this.index=0;this.paused=false;this.resume=undefined;
  }
  propose(s,menu,left){
    if(this.paused||!menu.includes(5)||left<1)return;
    if(!this.session){
      if(!menu.includes(6))return;
      this.session=hypotheses(s,left,this.memory,this.flags);
      if(!this.session){this.paused=true;return}
      this.current=this.session.initial;
    }
    const {field,actions,best,examined,trials,alternatives:models,cut}=this.session;
    if(left<actions.length-this.index||this.index>=actions.length||!agreement(field,this.current,s))return;
    const input=actions[this.index];
    const change=advance(field,this.current,input,s);
    if(!change||!menu.includes(change.command.d))return;
    const {next,command,phase}=change;
    const terminal=success(next);
    const tests=input.execute?alternatives(field,this.current):[];
    const proof={law:'orderedResponses',phase,terminal,axes:field.board.map.basis,sites:field.positions.length,
      editable:field.pads.size,risks:field.risks.size,capacity:field.capacity,
      programs:best.stages,orders:best.orders,examined,trials,models,cut,step:this.index+1,
      remaining:actions.length-this.index,forecast:describe(field,next),memory:this.memory.size,
      bindings:[...field.symbols].flatMap(([c,t])=>t.form?[{c,form:t.form,role:t.role,passive:!!t.passive,
        seen:[...this.memory.values()].find(u=>u.form===t.form&&u.role===t.role)?.count??0}]:[]),
      contrasts:tests.map(({c,role,other,states})=>({c,role,other,outcomes:states.map(n=>describe(field,n))}))};
    if(this.flags.tapeTests){
      if(field.units){
        const reading=registerReading(s,field);
        proof.unit=reading.proof;
        if(this.flags.unitCounts)this.flags.unitCounts.proposals++;
        noteRead(this.flags.unitCounts,reading.proof);
        if(this.flags.partialCounts&&reading.proof.partial)this.flags.partialCounts.proposed++;
      }
      if(input.execute)proof.execution=executionTests(field,this.current,s);
      else proof.register={before:views(field,this.current,s),input};
    }
    if(best.supports){
      proof.supports=best.supports;
      if(input.execute)proof.landings=landingTests(field,this.current,best.supports);
    }
    let motion;
    if(input.execute&&this.flags.registerTests){
      motion=announcedMotion(field,this.current,s);
      proof.entries=motion.points;
      if(!actions[this.index-1]?.execute&&field.pads.has(this.current.p[0])){
        let horizon=0;
        while(actions[this.index+horizon]?.execute)horizon++;
        proof.controls=programmeControls(field,this.current,horizon);
      }
    }
    if(this.flags.suffixTests&&input.execute&&!actions[this.index-1]?.execute&&field.pads.has(this.current.p[0])){
      proof.obstruction=obstructionTest(field,this.current);
      proof.closing=closingTest(field,this.current);
    }
    let reserves;
    if(input.execute&&this.flags.occlusionTests){
      reserves=reserveTests(field,this.current);
      proof.projected=extensions(field,this.current,next,s);
      proof.reserves=reserveForecast(reserves);
    }
    return {command,proof,terminal,field,next,tests,motion,reserves,suffix:actions.length-this.index,
      utility:2+Math.log2(1+this.index)+Math.log2(1+best.orders)};
  }
  effect(s,t){return agreement(t.field,t.next,s?.raw??s)}
  observe(s,n,cmd,credit,t,film){
    if(!t){if(this.session)this.paused=true;return}
    const ok=credit?t.terminal:!t.terminal&&this.effect(n,t);
    const learned=[];
    if(ok){
      for(const {c,role,states}of t.tests){
        const ambiguous=states.some(q=>success(q)?credit:!credit&&
          (q.p[0]<0||agreement(t.field,q,n?.raw??n)));
        if(ambiguous||this.flags.noCarry)continue;
        const {form}=t.field.symbols.get(c);
        let prior=0;
        for(const [ink,old] of this.memory)if(old.form===form){
          if(old.role===role)prior+=old.count;
          this.memory.delete(ink);
        }
        this.memory.set(c,{form,role,count:prior+1});
        learned.push({c,role,prior});
      }
      this.current=t.next;this.index++;
    }else{
      for(const test of t.tests){
        const form=t.field.symbols.get(test.c).form;
        for(const [ink,old]of this.memory)if(old.form===form)this.memory.delete(ink);
      }
      this.paused=true;
      if(!credit)this.resume={phase:t.proof.phase};
    }
    const runs=t.motion&&readMotion(t.field,t.motion,film,credit);
    const visible=t.reserves&&checkVisibility(t.field,t.reserves,t.proof.projected,n?.raw??n,credit);
    const observed=t.proof.register;
    const register=observed&&!credit&&n&&checkViews(observed.before,t.field,t.next,n.raw??n,observed.input);
    let unit;
    if(t.field.units){
      const counts=this.flags.unitCounts;
      if(counts){
        counts.selected++;counts.accepted+=Number(!!ok);counts.failed+=Number(!ok);
        counts.credit+=Number(!!credit);
      }
      if(!credit&&n){
        const field=t.field,scene=n.raw??n;
        const {proof}=registerReading(scene,field);
        noteRead(counts,proof);
        // Post-action comparison only. No policy chooses its own exam.
        if(counts&&!t.terminal){
          const prior=agreement({...field,units:undefined},t.next,scene);
          counts.compared++;
          if(ok&&!prior)counts.recovered++;
          if(!ok&&prior)counts.overturned++;
        }
        const local=this.flags.partialCounts;
        if(local&&proof.partial&&!t.terminal){
          const prior=agreement({...field,partialUnits:false},t.next,scene);
          local.compared++;
          if(proof.partialMarks)local.marked++;
          if(proof.unresolved)local.ambiguous++;
          if(ok&&!prior)local.recovered++;
          if(!ok&&prior)local.overturned++;
        }
        if(field.units.size&&(proof.contradicted||!ok)){
          field.units.clear();
          if(counts)counts.invalidated++;
        }
        // The change must have been seen both on the editable panel
        // and on the actor, with no change of clock or other actor.
        const entered=observed?.input.add;
        const lesson=entered!=null&&ok&&register?.verified?learnUnit(field.units,{
          before:{scene:s,field},after:{scene,field},entered,one:true},counts):undefined;
        unit={...proof,...lesson&&{lesson}};
      }
    }
    return {ok,learned,...register&&{register},...unit&&{unit},...runs&&{runs},...visible&&{visible}};
  }
}
