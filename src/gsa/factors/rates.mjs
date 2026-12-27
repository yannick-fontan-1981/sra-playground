// A mark that persists is a hypothesis about future change. Count
// reactivation independently, even when another study selected the move.
import {investigate,judge,constraints,extrapolation} from './glyph-experiments.mjs';
import {opportunities} from './glyph-probe.mjs';
import {decant} from './meters.mjs';
import {PhraseReading} from './compound-signs.mjs';
import {separation,separate} from './emergent-units.mjs';
import {pulses,admissible} from './tides.mjs';
import {horizon} from './horizon.mjs';
import {GlyphDynamics,explanation} from './glyph-dynamics.mjs';
const identity=t=>[t.form,...t.roles].join(':');
const stamp=a=>a.map(identity).sort().join('|');
const same=(a,b)=>a.length===b?.length&&a.every((v,i)=>v===b[i]);

export class Rates{
 constructor(options={}){
   this.observations=new Map();
   if(options.enabled)this.study=new GlyphDynamics(options);
   this.stableOnly=options.stableOnly;
   this.discrimination=options.discrimination&&options.unitCue&&this.study?.factor;
   if(options.experiments)this.experiments={separate:options.separate,noEquations:options.noEquations,observeOnly:options.observeOnly};
 }
 law(t){
   if(this.study)return this.study.forecast(t)??this.study.hypothesize(t);
   const records=this.observations.get(t.form);
   if(records?.size===1)return records.values().next().value;
 }
 see(g,selected,film,next){
   const {evidence,other,final,peak}=pulses(g,this.stableOnly?undefined:film);
   const incoming=g.choices[0][selected],expected=incoming.concat(g.stock);
   const complete=!other.length&&!!final&&stamp(expected)===stamp(evidence);
   let learned=0,opposed=0,repeated=0;
   if(this.study){
     const initial=new Set(expected.filter(t=>!this.study.forecast(t)).map(t=>this.study.key(t)));
     const analysis=this.study.observe(g,selected,next,complete?evidence:undefined);
     const acquired=new Set(expected.filter(t=>initial.has(this.study.key(t))&&this.study.forecast(t)).map(t=>this.study.key(t)));
     return {complete:complete||analysis.paired,learned:acquired.size,changes:evidence.length,
       final:final??(analysis.paired?next.values:undefined),peak,analysis};
   }
   if(complete){
     for(const t of evidence){
       const key=[t.kept,...t.effect].join();
       if(!this.observations.has(t.form))this.observations.set(t.form,new Map());
       const records=this.observations.get(t.form);
       const fact=records.get(key)??{effect:t.effect,kept:t.kept,n:0,replays:0};
       if(!fact.n){if(records.size)opposed++;else learned++}
       fact.n++;
       if(!incoming.some(e=>identity(e)===identity(t))){fact.replays++;repeated++}
       records.set(key,fact);
     }
   }
   return {complete,learned,opposed,repeated,changes:evidence.length,final,peak};
 }
 combined(g,marks,{once=false,onlyDirect=false,resolve}={}){
   const impulse=g.values.map(()=>0),rate=g.values.map(()=>0);
   for(const t of marks){
     const fact=resolve?resolve(t):this.law(t);
     if(!fact||t.roles.length!==fact.effect.length)return;
     const target=fact.kept&&!once?rate:impulse;
     if(onlyDirect&&fact.effect.length>1)continue;
     t.roles.forEach((j,i)=>target[j]+=fact.effect[i]);
   }
   return {impulse,rate};
 }
}
export function quantityModel(g,book,flags={}){
 const active=book.combined(g,flags.ignoreStock?[]:g.stock,{onlyDirect:flags.onlyDirect,resolve:flags.resolve});
 if(!active||active.impulse.some(Boolean))return;
 const state={values:g.values,limits:g.limits,rate:active.rate};
 const sequence=g.choices.map(groups=>groups.flatMap((group,i)=>{
   const result=book.combined(g,group,flags);
   return result?[{i,...result}]:[];
 }));
 return {state,sequence};
}

export function signsForChoice(g,i,book){
 return g.stock.concat(g.choices[0][i]).map(t=>{
   const law=book.law(t),rival=extrapolation(book,t,law),exchange=book.study?.exchange(t);
   return {roles:t.roles,form:t.form,...exchange&&{exchange},...rival&&{unidentified:rival.unresolved},...t.origin&&{origin:t.origin},...book.study?.factor&&{reading:explanation(t,law)},...law&&{effect:law.effect,retained:law.kept,
     observations:law.n,reactivations:law.replays}};
 });
}

function select(g,book,left,avoid){
 const problem=quantityModel(g,book);
 const plans=[];
 const count=g.choices.length;
 if(count<=left&&count<=32&&problem){
   const {state,sequence}=problem;
   for(const candidate of sequence[0]){
     if(avoid.has(candidate.i))continue;
     const path=horizon(state,[[candidate],...sequence.slice(1)]);
     if(path)plans.push(path);
   }
 }
 // A tentative interpretation can propose a plan but cannot cancel
 // the value of an identifying experiment if no such plan works.
 const novelty=g.choices[0].map(group=>new Set(group.filter(t=>{
   const law=book.law(t);
   return !law||!!law.analogy||!!extrapolation(book,t,law);
 }).map(t=>t.form)).size);
 const questions=book.study&&g.choices[0].map(group=>book.study.effects.question(group.concat(g.stock)));
 const opening=book.discrimination&&!book.study.at&&!plans.length&&!g.stock.length?
   opportunities(g.choices[0]):undefined;
 const ideas=g.directions.map((d,i)=>({d,i,novelty:novelty[i],disputed:questions?.[i].disputed??0}))
   .filter(t=>!avoid.has(t.i)&&t.novelty).sort((a,b)=>b.disputed-a.disputed||
      (opening?opening.ranks[b.i]-opening.ranks[a.i]:0)||b.novelty-a.novelty);
 let plan=plans[0];
 const tentative=t=>extrapolation(book,t,book.law(t));
 const conditional=plan&&book.experiments?.separate&&
   g.stock.concat(g.choices[0][plan.choice[0].i]).some(tentative);
 let experiment;
 if((!plan||conditional)&&book.experiments){
   const other=g.directions.flatMap((_,i)=>avoid.has(i)||ideas.some(t=>t.i===i)?[]:[{i}]);
   experiment=investigate(book,g,ideas.concat(other),left,
     resolve=>quantityModel(g,book,{resolve}),book.experiments);
   // Record the conditional route even if it loses the vote. Do not
   // suppress a verifiable rival when a safer probe is available.
   if(conditional&&experiment&&!book.experiments.observeOnly){
     experiment.conditional={choice:plan.choice.map(t=>t.i),forecast:plan.predictions.map(t=>t.values)};
     plan=undefined;
   }
 }
 if(!plan&&!ideas.length&&(!experiment||book.experiments.observeOnly))return;
 const i=plan?plan.choice[0].i:experiment&&!book.experiments.observeOnly?experiment.preferred:ideas[0].i;
 const command={d:g.directions[i]};
 const projection=plan?.predictions[0].values;
 const used=signsForChoice(g,i,book);
 const proof={used,...questions&&{questions,active:g.stock.length,selection:i},law:'viability',phase:plan?'projection':'contrast',values:g.values,limits:g.limits,
   recurring:problem?.state.rate,remaining:count,novelty:novelty[i],viable:plans.map(p=>g.directions[p.choice[0].i]),
   ...opening&&{opening},...experiment&&{experiment},projection,winning:!!plan,forecast:plan?.predictions.map(t=>t.values),nodes:plan?.nodes,reductions:plan?.reductions};
 return {command,proof,projection,terminal:!!plan&&count===1,
   utility:2+Math.log2(1+(plan?count:novelty[i]))+Number(!!plan)};
}
export class Reserves{
 constructor(options){
   this.book=new Rates(options);
   if(this.book.study&&options.unitCue){
     this.cueOptions=options;
     this.failedUnits=new Set();
   }
   if(this.book.study&&(options.grammar||options.unitCue))this.reading=new PhraseReading();
   this.unpack=!!options?.grammar;
   this.boundary();
 }
 boundary(){
   this.active=undefined;this.visited=new Map();this.retry=undefined;
   this.book.study?.orders?.boundary();
   this.derived?.book.study?.orders?.boundary();
 }
 screen(s,menu){return decant(s,menu,!!this.book.study)}
 propose(s,menu,left,g=this.screen(s,menu)){
   this.active=g;
   if(!g)return;
   const id=JSON.stringify([g.values,stamp(g.stock),g.choices.map(t=>t.map(stamp))]);
   if(!this.visited.has(id))this.visited.set(id,new Set());
   g.avoid=this.visited.get(id);
   const input=this.unpack?this.reading?.present(g,this.book)??g:g;
   const direct=select(input,this.book,left,g.avoid);
   if(!this.derived||direct?.projection)return direct;
   const {rule,book}=this.derived;
   const trial=select(separate(g,rule),book,left,g.avoid);
   if(!trial||!trial.proof.used.some(t=>t.origin))return direct;
   trial.proof.writingUnit=rule;
   return trial;
 }
 effect(n,test){
   if(!this.active||!n)return;
   const next=this.screen(n,this.active.directions);
   return !!next&&next.choices.length===this.active.choices.length-1&&
     (!test.projection||same(test.projection,next.values));
 }
 observe(s,n,c,credit,test,film){
   const g=this.active;this.active=undefined;
   if(!g)return;
   const i=g.directions.indexOf(c.d);
   if(i<0)return;
   g.avoid.add(i);
   const next=!credit&&n?this.screen(n,g.directions):undefined;
   let result=this.book.see(g,i,film,next);
   const continued=next?.choices.length===g.choices.length-1;
   const measured=result.final??(continued?next.values:undefined);
   const verification=this.reading?.check(test,measured,continued?next.stock:undefined);
   const forecasting=test?.proof?.writingUnit?this.derived?.book:this.book;
   if(this.cueOptions){
     const induction=continued&&!this.derived&&separation(g.choices[0][i],g.stock,next.stock);
     if(induction&&!this.failedUnits.has(JSON.stringify(induction)))
       this.derived={rule:induction,book:new Rates(this.cueOptions)};
     if(this.derived){
       // Learn the rival from resegmented observations, never from
       // predictions. Keep its equations separate so it can be discarded.
       const {rule,book}=this.derived;
       const study=book.see(separate(g,rule),i,film,separate(next,rule));
       const chosen=!!test?.proof.writingUnit;
       const conflict=chosen&&test.projection&&(verification?.values===false||
         verification?.retained===false||!credit&&n&&!continued);
       const rejected=!!(conflict||induction&&!study.analysis.paired);
       if(chosen)result=study;
       result.writingUnit={rule,chosen,paired:study.analysis.paired,
         equations:study.analysis.equations,rejected};
       if(rejected){
         if(conflict)this.failedUnits.add(JSON.stringify(rule));
         this.derived=undefined;
       }
     }
   }
   const matched=test?.projection&&result.final?same(test.projection,result.final):undefined;
   if(verification)result.phrase=verification;
   if(test?.proof?.experiment&&(credit||next)){
     const experiment=test.proof.experiment;
     const retained=continued?(test.proof.writingUnit?separate(next,test.proof.writingUnit):next)?.stock:undefined;
     result.discrimination=judge(experiment,i,!!(credit||continued),measured,retained);
     result.discrimination.constraints=constraints(forecasting.study,experiment);
   }
   if(test?.projection&&(matched===false||verification?.retained===false||!credit&&n&&!continued)){
     const suspended=forecasting?.study?.suspend(test.proof?.used);
     if(suspended?.length)result.suspended=suspended;
   }
   if(!credit&&n&&result.complete){
     const advanced=next?.choices.length===g.choices.length-1;
     result.continues=advanced;
     if((!advanced||!select(next,this.book,Infinity,new Set()))&&result.learned){
       const alternate=select(g,this.book,Infinity,g.avoid);
       if(alternate?.projection)this.retry=alternate.proof.remaining;
     }
   }
   return {...result,matched,within:result.final&&admissible(result.final,g.limits)};
 }
 recovery(b,initial,previous){
   const length=this.retry;this.retry=undefined;
   if(!length||!previous||!b.canUndo||length>=b.left||b.o.frame_hash===previous.hash)return;
   return {host:'undo',before:previous,rationale:'test an admissible continuation after measuring a new effect'};
 }
}
