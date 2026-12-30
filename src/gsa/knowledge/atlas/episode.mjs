import {equal,normalize} from './contracts.mjs';
import {record} from './catalogue.mjs';
import {query} from './resolve.mjs';
import {investigate} from './investigation.mjs';

export const readOnly=Object.freeze({observe:true,predict:true,propose:false,act:false});
const special=k=>k.startsWith('rights.')||k.startsWith('public.');
const stamp=answer=>[answer.status,answer.value];
const freeze=x=>{
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){
    for(const v of Object.values(x))freeze(v);
    Object.freeze(x);
  }
  return x;
};

// No identifier for the game, level or a private policy. Each fresh object
// starts an independent scope; tickets cannot be used across objects.
export function episode(catalogue,options={}){
  record(options,[],['rights','fixed']);
  const {rights=readOnly,fixed=false}=options;
  record(rights,Object.keys(readOnly));
  if(typeof fixed!=='boolean'||Object.values(rights).some(x=>typeof x!=='boolean')||
     rights.propose||rights.act||rights.predict&&!rights.observe)throw Error('AC is read-only');
  return open(catalogue,Object.freeze({...rights}),fixed,false);
}

function open(catalogue,rights,initialFixed,simulation){
  const data=new Map(),tickets=new Map(),observers=new Map(),modified=new Map();
  let revision=0;
  let current=0,serial=0,generation=0,watched=0,pending,fixed=initialFixed;
  const empty=Object.freeze([]);
  const read=key=>data.get(key)??empty;
  const ticket=(key,value,kind,until,deny=false)=>{
    const handle=Object.freeze({id:++serial});
    const t={ticket:serial,handle,term:key,value:freeze(value),kind,at:current,until,deny};
    tickets.set(t.ticket,t);
    if(!data.has(key))data.set(key,[]);
    data.get(key).push(t);
    return handle;
  };
  function authority(){
    for(const [name,value] of Object.entries(rights))ticket('rights.'+name,value,'authority',null);
    ticket('public.fixed',fixed,'authority',null);
  }
  authority();
  function validate(item,date){
    record(item,['term','value'],['kind','deny','until']);
    const {term,value,kind='observation',deny=false,until=date}=item;
    const {type}=catalogue.properties(term);
    if(special(term)||!['observation','assumption','simulation'].includes(kind)||
       kind==='simulation'&&!simulation||typeof deny!=='boolean'||
       !Number.isSafeInteger(until)||until<date)throw Error('Invalid evidence');
    if(term.startsWith('model.')&&kind!=='assumption')throw Error('Declare model as assumption');
    return {term,value:normalize(type,value),kind,until,deny};
  }
  function ask(requests,settings={}){
    if(!rights.observe)throw Error('Observation forbidden');
    if(pending)throw Error('Prediction already fixed');
    if(!rights.predict){
      const goals=Array.isArray(requests)?requests:[requests];
      if(!goals.every(g=>String(typeof g==='string'?g:g.term).startsWith('rights.')))
        throw Error('Prediction forbidden');
    }
    return {...query(catalogue,read,requests,settings),at:current,generation,simulation};
  }
  function watch(requests,settings={}){
    if(observers.size>=32)throw Error('Too many watched goals');
    const result=ask(requests,settings),id=++watched;
    observers.set(id,{requests:structuredClone(requests),settings:structuredClone(settings),result:freeze(result)});
    return {id,result};
  }
  function revise(event){
    record(event,[],['add','retract','advance','fixed']);
    if(!rights.observe||pending)throw Error('Cannot revise in this phase');
    const {add=[],retract=[],advance=false}=event;
    if(!Array.isArray(add)||!Array.isArray(retract)||typeof advance!=='boolean'||
      Object.hasOwn(event,'fixed')&&(!advance||typeof event.fixed!=='boolean'))throw Error('Invalid update');
    const date=current+Number(advance),remove=new Set(retract.map(x=>x?.id));
    if(remove.size!==retract.length||retract.some(x=>!x||tickets.get(x.id)?.handle!==x||special(tickets.get(x.id).term)))
      throw Error('Unknown or protected ticket');
    if(advance)for(const [k,t] of tickets)
      if(t.until!==null&&t.until<date||t.term==='public.fixed')remove.add(k);
    // Validate everything before accepting any part of the update.
    if(tickets.size-remove.size+add.length+Number(advance)>4096)throw Error('Evidence budget');
    const fresh=add.map(row=>validate(row,date));
    const affected=new Set(fresh.map(t=>t.term));
    for(const k of remove)affected.add(tickets.get(k).term);
    for(const key of affected){
      const kept=read(key).filter(t=>!remove.has(t.ticket));
      if(!kept.length)data.delete(key);else data.set(key,kept);
    }
    for(const k of remove)tickets.delete(k);
    current=date;
    if(advance){
      fixed=event.fixed??false;
      ticket('public.fixed',fixed,'authority',null);
    }
    const issued=fresh.map(t=>ticket(t.term,t.value,t.kind,t.until,t.deny));
    revision++;
    for(const term of affected)modified.set(term,revision);
    const revised=[],preserved=[];
    for(const [id,t] of observers){
      const reasons=t.result.dependencies.filter(k=>affected.has(k));
      if(!reasons.length){preserved.push(id);continue}
      const result=ask(t.requests,t.settings);
      const changed=result.answers.flatMap((a,i)=>equal(stamp(a),stamp(t.result.answers[i]))?[]:[a.term]);
      const reopened=result.answers.flatMap((a,i)=>
        a.status!=='found'&&t.result.answers[i].status==='found'?[a.term]:[]);
      revised.push({id,reasons,changed,reopened,previous:t.result,result:freeze(result)});
      t.result=result;
    }
    return {issued,forgotten:[...remove],affected:[...affected],preserved,revised};
  }
  function predict(requests,settings={}){
    if(!rights.predict||!fixed||simulation)throw Error('No fixed public command');
    const result=ask(requests,settings);
    pending=freeze(result);
    return pending;
  }
  function judge(readings){
    if(!pending)throw Error('No frozen forecast');
    if(!Array.isArray(readings))throw Error('Expected public measurements');
    const values=new Map();
    for(const row of readings){
      record(row,['term','value']);
      const {term,value}=row;
      if(values.has(term)||!pending.answers.some(a=>a.term===term))throw Error('Not a predicted term');
      values.set(term,normalize(catalogue.properties(term).type,value));
    }
    const report=pending.answers.map(({term,value,index,status})=>{
      const verdict=status!=='found'?'withheld':!values.has(term)?'unmeasured':
        equal(values.get(term),value)?'confirmed':'refuted';
      const reviews=verdict==='refuted'?pending.proof[index].alternatives[0].supports.flatMap(s=>{
        const f=s.id&&catalogue.find('id',s.id)[0];
        return f?[{id:f.id,term:catalogue.keyFor(f.id,f.revision.pivot),reason:f.revision.check}]:[];
      }):[];
      return {term,verdict,reviews};
    });
    const prediction=pending;
    pending=undefined;
    const transition=revise({advance:true});
    const reopen=[...new Set(report.flatMap(x=>x.reviews.map(r=>r.term)))];
    return {prediction,report,reopen,transition};
  }
  function branch(){
    if(!rights.observe||pending)throw Error('Cannot fork in this phase');
    // A simulation cannot post an observation back to the parent.
    // The command, if already chosen, remains public in the same scope.
    // A simulated episode still cannot register a real prediction.
    const child=open(catalogue,rights,fixed,true);
    const add=[...tickets.values()].filter(t=>!special(t.term)).map(t=>
      ({term:t.term,value:t.value,deny:t.deny,kind:t.kind,until:t.until-current}));
    const issued=child.revise({add}).issued;
    const local=new Map([...tickets.values()].filter(t=>!special(t.term)).map((t,i)=>[t.handle,issued[i]]));
    return {child,issued,translate:handle=>local.get(handle)};
  }
  // A question survives an unrelated change within the same occasion.
  // Even a visually identical replacement invalidates a withdrawn support.
  function lease(terms){
    const at=current,scope=generation,version=revision,keys=[...terms];
    return ()=>!pending&&at===current&&scope===generation&&
      keys.every(k=>(modified.get(k)??0)<=version);
  }
  function investigateGoal(task,options={}){
    if(!rights.predict||pending)throw Error('Investigation forbidden');
    return freeze(investigate(catalogue,{branch,lease},task,options));
  }
  function reset(){
    if(pending)throw Error('Record the missing measurement before reset');
    generation++;current=0;fixed=false;
    tickets.clear();observers.clear();data.clear();modified.clear();authority();
  }
  return Object.freeze({ask,watch,revise,predict,judge,branch,reset,investigate:investigateGoal,
    release:id=>observers.delete(id),
    status:()=>({at:current,generation,simulation,fixed,pending:!!pending,
      observed:tickets.size-5,watched:observers.size})});
}
