// Ask for the concrete consequence selected by the current planner.
// No table of pairs between reasoning methods and preferred outcomes.
// The recorder never supplies an action, an objective or a hidden state.
import {context,channel,focus,secondary,within} from './case-evidence.mjs';
import {apply,induceCases} from './cases.mjs';
import {opKey} from './effects.mjs';
import {valueOfTests} from './decision-value.mjs';
import {measurable,readings} from './conditions.mjs';

export const questionFields='decisions available historical missing mixed absent unasked requested sparse conflicted fitted composed truncated forecast divided supported protected compared alternatives comparable useful agreed vetoed passive suggested switched issued observed unresolved measured accurate majority recent corrected worsened split refuted hits missed changedRead changedHit changedMiss changedCredit credit occupied learned revisited retested decisive decisiveRight decisiveWrong unseen'.split(' ');
export const questionCounts=()=>Object.fromEntries(questionFields.map(k=>[k,0]));
export const questionLimits=Object.freeze({cases:32,pairTerms:24,programs:32,actions:10,inspection:96});
const evidence=(fields,label,ref)=>({fields,label,ref});
const different=(x,y)=>x!==y;
const opposed=values=>values.includes(true)&&values.includes(false);
const noRoute=p=>!!p&&!p.route&&['activation','responseTo','response'].includes(p.relation);

// Use the same induction grammar and admission rule as case-evidence.
// Only fit a model for a requested measurement. At most one context per
// observation, even if the same action answers many different questions.
export function explain(records,name,{single=false}={}){
  const rows=[];
  const refs=new Set();
  for(let i=records.length-1;i>=0&&rows.length<questionLimits.cases;i--){
    const {fields,ref,facts}=records[i];
    if(typeof facts[name]!=='boolean'||refs.has(ref))continue;
    refs.add(ref);rows.push(evidence(fields,facts[name],ref));
  }
  rows.reverse();
  const yes=rows.reduce((a,r)=>a+Number(r.label),0),no=rows.length-yes;
  const last=rows.at(-1)?.label;
  const answer={yes,no,last,majority:yes===no?last:yes>no};
  if(!yes||!no)return {...answer,status:'uniform'};
  if(Math.min(yes,no)<2)return {...answer,status:'sparse'};
  const sample=within(rows);
  if(!sample){
    const labels=new Map();
    for(const {fields,label}of rows){
      const key=JSON.stringify(fields);
      if(labels.has(key)&&labels.get(key)!==label)return {...answer,status:'alias'};
      labels.set(key,label);
    }
    return {...answer,status:'sparse'};
  }
  const model=induceCases(sample,{bags:['neighbors','contents'],limit:questionLimits.pairTerms,noJoin:single});
  if(!model)return {...answer,status:'unexplained'};
  const first=model.solutions[0],cost=first.cost;
  const programs=[];
  for(const t of model.solutions){
    if(t.cost!==cost)break;
    if(programs.length===questionLimits.programs)return {...answer,status:'limited'};
    programs.push(t);
  }
  return {...answer,status:'fit',programs,terms:model.atoms,paired:model.paired,
    examples:sample.map(t=>t.ref),composed:!!first.join};
}

// A tied rule may disagree about a fact while still choosing the same
// action. Group equivalent behaviours before valuing an observation.
export function discriminate(programs,queries,left){
  if(!programs.length||!queries.length||programs.length>questionLimits.programs||
    queries.length>questionLimits.actions)throw Error('Invalid question budget');
  const predictions=programs.map(h=>queries.map(q=>apply(h,q.fields)));
  const first=predictions.map(r=>r[0]),values=[...new Set(first)];
  const answer={values,divided:opposed(values),classes:new Set(predictions.map(x=>JSON.stringify(x))).size};
  // An unreadable antecedent never contributes a vote. An incomplete
  // comparison cannot justify overriding the incumbent action.
  if(predictions.some(v=>v.some(x=>typeof x!=='boolean')))return {...answer,reason:'unreadable'};
  if(queries.length===1)return {...answer,reason:'alone'};
  const all=queries.findIndex((_,i)=>predictions.every(p=>p[i]));
  if(all===0)return {...answer,reason:'common',selected:0};
  if(all>0)return {...answer,reason:'dominates',selected:all};
  if(left<2)return {...answer,reason:'cost'};
  const ids=queries.map((q,i)=>i);
  const probes=ids.map(index=>({index,cost:1,risk:queries[index].cost}));
  const {best}=valueOfTests({hypotheses:predictions,targets:[ids],probes,remaining:left,reserve:1,
    observe:(row,p)=>row[p.index],achieves:(row,i)=>row[i]});
  if(!best)return {...answer,reason:'irrelevant'};
  return {...answer,reason:'contrast',selected:best.probe.index,gain:best.gain};
}

function menuOf(s,initial,plans,seen,actual,history){
  const first=initial.command,identity=opKey(first),domain=channel(first);
  const series=[{plan:initial,id:identity,cost:0,fields:context(s,first,history)}];
  const distinct=new Set([identity]);
  if(!noRoute(initial)||opKey(actual(first,initial))!==identity)return series;
  for(const plan of (plans??[]).slice(0,questionLimits.inspection)){
    if(series.length===questionLimits.actions)break;
    if(plan.relation!==initial.relation||!noRoute(plan)||channel(plan.command)!==domain)continue;
    const cost=initial.utility-plan.utility;
    if(!(cost>=0&&cost<.05)||seen(plan.command))continue;
    const id=opKey(plan.command);
    if(distinct.has(id)||opKey(actual(plan.command,plan))!==id)continue;
    distinct.add(id);
    series.push({plan,id,cost,fields:context(s,plan.command,history)});
  }
  return series;
}

export class EffectQuestions{
  constructor(m=questionCounts(),options={}){
    this.stats=m;this.options=options;
    this.memory=new Map();
    this.lessons=new Map();
    this.boundary();
  }
  boundary(){
    this.pending=undefined;
  }
  consider(s,main,plans,left,tried,actual,history,protectedPlan=false){
    if(this.pending)throw Error('Question awaiting its public reading');
    const m=this.stats,config=this.options,c=main.command;
    const name=main.forecast.focus,id=opKey(c),domain=channel(c);
    const legacy=focus(c)===name||secondary(c)===name;
    const known=(main.forecast.b.tests??[]).some(x=>x.name===name&&x.answer);
    const supported=readings.includes(name)&&measurable(name,c);
    const draft={effect:name,original:id,legacy,known};
    const rows=this.memory.get(domain)??[];
    m.decisions++;m.historical+=+legacy;m.missing+=+!known;
    const source=domain+'/'+name;
    const send=(status,plan=main,fields=context(s,plan.command,history))=>{
      const chosen=opKey(plan.command),input=opKey(actual(plan.command,plan));
      const proof={...draft,status,chosen,input};
      this.pending={proof,fields,domain,source};
      return {choice:plan,proof};
    };
    // The same opportunity detector runs in the withdrawal arm too.
    // It reports where the producer is absent, rather than inferring
    // this absence from a lack of proposals after a run.
    if(!supported){m.absent++;return send('outside')}
    const conflicting=opposed(rows.map(x=>x.facts[name]));
    draft.contrast=conflicting;
    if(conflicting)m.mixed++;
    if(!config.generate||!legacy&&!config.expand){m.absent++;return send('absent')}
    m.available++;
    if(!conflicting){m.unasked++;return send('no-contrast')}
    m.requested++;
    const result=explain(rows,name,config);
    const {yes,no,last,majority,programs,examples,composed}=result;
    Object.assign(draft,{yes,no,last,majority});
    if(!programs){
      if(result.status==='sparse')m.sparse++;
      if(result.status==='alias')m.conflicted++;
      if(result.status==='unexplained')m.unseen++;
      if(result.status==='limited')m.truncated++;
      return send(result.status);
    }
    m.fitted++;m.composed+=+composed;
    const locked=protectedPlan||!noRoute(main);
    if(locked)m.protected++;
    const options=menuOf(s,main,locked?undefined:plans,tried,actual,history);
    const t=discriminate(programs,options,left);
    m.divided+=+t.divided;
    const values=t.values;
    if(values.length===1&&typeof values[0]==='boolean'){m.supported++;draft.forecast=values[0]}
    if(values.every(v=>typeof v==='boolean'))m.forecast++;
    // Local attribution on the next readable use only. Remove one
    // disambiguating observation while holding every other fact fixed.
    // This query cannot vote for a plan or create its own training data.
    const previous=this.lessons.get(source);
    if(previous!=null&&typeof draft.forecast==='boolean'){
      this.lessons.delete(source);
      if(examples.includes(previous)){
        m.revisited++;
        const control=explain(rows.filter(x=>x.ref!==previous),name,config);
        if(control.programs){
          m.retested++;
          const before=control.programs.map(p=>apply(p,options[0].fields));
          if(before.every(x=>typeof x==='boolean')&&(opposed(before)||before[0]!==draft.forecast)){
            draft.omission={ref:previous,values:[...new Set(before)]};
          }
        }
      }
    }
    Object.assign(draft,{count:programs.length,composed,classes:t.classes,values,
      cases:examples.length,opposed:t.divided,locked,reason:t.reason,alternatives:options.length});
    if(options.length>1){m.compared++;m.alternatives+=options.length-1}
    if(t.reason!=='unreadable'&&options.length>1)m.comparable++;
    if(t.reason==='contrast')m.useful++;
    if(t.selected==null){m.vetoed++;return send('deferred',main,options[0].fields)}
    const candidate=options[t.selected];
    draft.proposed=candidate.id;
    if(t.gain)draft.gain=t.gain;
    if(t.selected===0){m.agreed++;return send('aligned',main,options[0].fields)}
    m.suggested++;
    const expected=programs.map(r=>apply(r,candidate.fields));
    const unique=[...new Set(expected)];
    Object.assign(draft,{wouldRead:unique,charge:candidate.cost,
      support:examples,criteria:[programs[0],programs.find((p,i)=>different(expected[i],expected[0])||
        different(apply(p,options[0].fields),values[0]))].filter(Boolean)});
    if(!config.act){m.passive++;return send('passive',main,options[0].fields)}
    if(locked||left<3||t.reason==='contrast'&&!config.explore){
      m.vetoed++;return send('veto',main,options[0].fields);
    }
    delete draft.forecast;delete draft.omission;
    if(unique.length===1)draft.forecast=unique[0];
    m.switched++;
    return send('changed',candidate.plan,candidate.fields);
  }
  observe(c,facts,credit,ref){
    const pending=this.pending;
    this.pending=undefined;
    if(!pending)return;
    const {proof,fields,domain,source}=pending,m=this.stats;
    const {status,effect}=proof,changed=status==='changed';
    if(proof.input!==opKey(c)){m.occupied++;return {issued:false}}
    m.issued++;
    if(credit){m.credit++;m.changedCredit+=+changed;return {issued:true,credit:true}}
    if(!facts||typeof facts[effect]!=='boolean'||proof.input!==proof.chosen){
      m.unresolved++;return {issued:true,measured:false};
    }
    const actual=facts[effect],last=proof.last,majority=proof.majority;
    m.observed++;
    if(changed){m.changedRead++;m[actual?'changedHit':'changedMiss']++}
    const cases=this.memory.get(domain)??[];
    cases.push({fields,ref,facts});if(cases.length>questionLimits.cases)cases.shift();
    this.memory.set(domain,cases);
    const result={issued:true,measured:true,actual};
    if(typeof proof.forecast==='boolean'){
      const right=proof.forecast===actual,base=majority===actual;
      m.measured++;m.accurate+=+right;
      m.majority+=+base;m.recent+=+(last===actual);
      m.corrected+=+(right&&!base);m.worsened+=+(!right&&base);
      result.matched=right;
      if(proof.omission){
        m.decisive++;m[right?'decisiveRight':'decisiveWrong']++;
        result.reused=proof.omission.ref;
      }
    }
    const predictions=changed?proof.wouldRead:proof.values;
    if(predictions&&opposed(predictions)){
      m.split++;m.learned++;
      this.lessons.set(source,ref);
      result.discarded=!actual;
    }
    if(predictions&&!predictions.includes(actual)&&!predictions.includes(undefined))m.refuted++;
    if(proof.count)m[actual?'hits':'missed']++;
    return result;
  }
}
