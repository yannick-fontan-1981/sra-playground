// The unknown is an observable value. A pointed choice and an edit
// under a moving focus are two ways to realize a predicted value.
import {intern} from './collections.mjs';
import {reading} from './ribbons.mjs';
import {ink} from './notation.mjs';
import {value,combineFields} from './phrases.mjs';
import {fieldContrasts} from './field-tests.mjs';
import {midpoint} from './scene.mjs';
import {intent,tablet,focusHistory,resolve,viewpoint} from './reconstruction.mjs';
import {same} from './operators.mjs';

function direct(s,options){
  const g=reading(s,options);
  if(!g)return;
  const {index,answers,rivals,score}=g.answer;
  const t=g.options[index].t,p=midpoint(t.bbox);
  const proof={box:g.target.box,axis:g.axis,interior:g.gap<g.xs.length,gap:g.gap,
    observed:g.xs.filter(Boolean).length,choices:g.options.map(t=>t.t.bbox),index,
    answers,opposed:rivals.length,score,done:g.remaining===1,
    ...g.answer.study&&{study:g.answer.study,extended:!!g.answer.extended}};
  if(options.fieldTests)proof.fields=fieldContrasts(g.xs,g.options,g.answer,combineFields);
  const support=answers.filter(t=>t.allowed.includes(index));
  const checks=Math.max(...support.map(t=>t.checks));
  return {direct:g,t,proof,checks,command:{d:6,p},expected:value(g.options[index])};
}
function selected(s,menu,state,history,options){
  const item=intent(s,menu,state,history,options);
  if(!item)return;
  const {z,f,task,d,edit,shift,goals,done}=item;
  const terms=z.words.map(w=>w.members.map(t=>t[task.letter]));
  // Number just the observed symbols in this observation. The names
  // do not carry information to a future episode.
  const symbols=new Map();
  const name=v=>intern(symbols,v);
  const abstract=vs=>vs?.map(name);
  const proof={box:z.words[f.word].bbox,letter:task.letter,focus:[f.word,f.affected],
    axis:z.axis,bands:z.words.map(w=>w.bbox),question:z.question,links:z.links,
    observed:terms.map(abstract),desired:task.targets?.map(abstract),visits:task.visits,
    ...task.proof?.study&&{table:task.proof.study},
    ambiguity:task.proof?.explanations,work:task.proof?.work??task.proof?.stats?.work,
    reciprocal:task.proof?.reciprocal,missing:goals.length,
    change:abstract(edit?.word),probe:edit?.probe,assumed:edit?.assumed,
    ...options.calendarTests&&{periods:item.periods,tour:shift?.tour,
      price:task.proof?.travel!=null?{edits:task.proof.edits,travel:task.proof.travel}:undefined},
    shift:shift&&[shift.next.word,shift.next.affected],done:!!done};
  const checks=task.visits?.flat().length??z.links.length;
  return {item,t:s.all[z.words[f.word].index],proof,checks,command:{d}};
}
export function possibilities(e,s,menu,options){
  const proposals=[];
  if(!options.completion)return proposals;
  const common={...options,credence:e.credence};
  e.pendingFocus=undefined;
  if(menu.includes(6)&&!options.noGap){
    const p=direct(s,common);
    if(p&&!e.blockedValues?.has(JSON.stringify([p.proof.box,p.expected])))proposals.push(p);
  }
  if(!options.noEquations&&menu.some(d=>d>=1&&d<=4)){
    const p=selected(s,menu,e.alphabet??=tablet(),e.attention??=focusHistory(),common);
    if(p){
      if(!options.noSharing)e.pendingFocus=p.item;
      proposals.push(p);
    }
  }
  return proposals;
}
export function proposeValues(e,s,menu,options,plans){
  for(const proposal of possibilities(e,s,menu,options)){
    const {command,t,checks}=proposal;
    // A demonstrated copy to the active gap gives evidence about
    // the pointing contract, independent of a new sequence's law.
    const binding=options.relative!==false&&proposal.direct&&e.alphabet?.filling;
    const earned=binding?Math.max(0,(binding.yes-binding.no)/(2+binding.yes+binding.no)):0;
    if(binding)proposal.proof.binding={...binding,earned};
    const utility=Math.log2(1+checks)+earned;
    plans.push({command,utility,terms:[t],relation:'completeValue',completion:proposal});
  }
}
export function checkEffect(n,proposal){
  const {direct,item,expected}=proposal;
  if(direct)return value(ink(n.rows,direct.target.box,direct.base))===expected;
  const q=viewpoint(n);
  if(!q)return false;
  if(item.shift)return item.shift.next.word===q.focus.word&&same(item.shift.next.affected,q.focus.affected);
  const {f,edit,task,before}=item;
  if(f.word!==q.focus.word||!same(f.affected,q.focus.affected))return false;
  const after=f.affected.map(i=>q.z.words[f.word]?.members[i]?.[task.letter]);
  if(after.includes(undefined))return false;
  return edit.word?same(edit.word,after):!same(before,after);
}
export function bindValue(plan,ask){
  const t=plan.completion;
  if(!t)return;
  ask('completeValue',t.t,true,'a different variable, scope or successor is observed',n=>checkEffect(n,t),undefined,JSON.parse(JSON.stringify(t.proof)));
  if(t.proof.done)ask('allObligations',t.t,true,'a constraint remains unsatisfied',()=>false);
}
export function report(e,proposal,n,credit,ref,command){
  const focus=e.pendingFocus;
  e.pendingFocus=undefined;
  if(!proposal){
    e.trendLedger=undefined;
    if(!credit&&focus&&command?.d>=1&&command.d<=4){
      const other={...focus,d:command.d,edit:null,shift:null,donated:true,done:false};
      const observed=resolve(e.alphabet,e.attention,other,n,false,ref);
      if(observed?.moved||observed?.modified)return {donated:true,...observed};
    }
    return;
  }
  if(proposal.item){
    e.trendLedger=undefined;
    return resolve(e.alphabet,e.attention,proposal.item,n,credit,ref);
  }
  const matched=credit?proposal.proof.done:checkEffect(n,proposal);
  if(e.alphabet&&proposal.direct){
    const evidence=e.alphabet.filling??={yes:0,no:0};
    evidence[matched?'yes':'no']++;
  }
  const tests=proposal.proof.answers.filter(t=>['holding','flux'].includes(t.rule));
  let trends;
  if(tests.length||e.trendLedger){
    const left=proposal.direct.remaining;
    if(!matched)e.trendLedger=undefined;
    else{
      // Copying a choice only shows it was placed. A terminal credit
      // can verify compatibility of the joint answer, not uniqueness.
      if(e.trendLedger?.left!==left+1)e.trendLedger={items:[]};
      e.trendLedger.left=left;
      for(const t of tests)e.trendLedger.items.push({ref,field:t.field,rule:t.rule,
        sources:t.meta.sources?.length??1,compatible:t.allowed.includes(proposal.proof.index)});
      if(credit&&left===1)trends=e.trendLedger.items;
    }
  }
  if(credit)return {credited:true,anticipated:proposal.proof.done,...trends&&{trends}};
  if(!matched)(e.blockedValues??=new Set()).add(JSON.stringify([proposal.proof.box,proposal.expected]));
  return {matched,...proposal.proof.study&&{tested:{position:proposal.proof.gap,
    predicted:proposal.expected,actual:value(ink(n.rows,proposal.direct.target.box,proposal.direct.base)),
    extended:proposal.proof.extended}}};
}
