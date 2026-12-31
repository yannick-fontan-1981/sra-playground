// During a commitment a resource cannot pay for a second action. A
// returned unit is usable only after the current obligation is settled.
// The historical stock primitive receives an accounting question, never
// the condition deciding whether the unit will return.
import {canonical} from './knowledge.mjs';
import {releaseWindows} from './release-windows.mjs';
import {calculator} from './endowment.mjs';

const lex=(a,b)=>a<b?-1:a>b?1:0;
const ordered=(v,ids)=>ids.slice().sort((a,b)=>lex(canonical(v.jobs[a].p),canonical(v.jobs[b].p)));
const key=t=>canonical([t.domain,t.facts]);

function buy(r,step,changes,tags=['observable-response']){
  return {steps:[step],scope:[r.id],earliest:1,done:[changes],
    basis:[{id:r.id,remaining:changes,sites:changes}],exposure:0,info:[],
    sideEffects:tags,constraint:'observe-before-release'};
}
export function settle(rs,ctx){
  const r=rs[0],x=r.relation;
  const {index,finish}=x.staged;
  if(!ctx.menu.includes(finish)||!ctx.cost.assess(1,1))return {offers:[],lack:'no-completion'};
  return {offers:[buy(r,{d:finish},[index],['read-committed-change'])]};
}
export function recover(rs,ctx,timing='global'){
  const r=rs[0],x=r.relation;
  const alt=x.open.filter(i=>!x.spent.includes(i));
  const duration=x.durations.length?Math.min(...x.durations):1;
  const reopened=[...x.open,x.last];
  const clock=releaseWindows(x,reopened,[],timing,ctx.cost);
  if(clock?.cut)return {offers:[],cut:'duration-check'};
  const ticks=clock?.applied?reopened.reduce((s,i)=>s+clock.duration[i],0):reopened.length*duration;
  const affordable=1+ticks<=ctx.remaining;
  const attempt={exhausted:true,restoration:1,alternatives:alt,
    ...clock?{clock,ticks}:{minimumDuration:duration},affordable};
  if(!ctx.cost.assess(1,x.open.length+1))return {offers:[],cut:'restoration-check'};
  if(!alt.length||!affordable||!ctx.menu.includes(7))
    return {offers:[],attempts:[attempt],lack:'cannot-reinstate'};
  return {offers:[buy(r,{d:7},[x.last],['undo-debit','reopen-position','test-restoration'])],attempts:[attempt]};
}

// Bind the learned terms after a demand, without asking for a profile by
// its name. Correct an observation locally. Do not erase other contexts.
function lookup(v,ctx,memory,need){
  const terms=Array(v.jobs.length).fill(null),delays=Array(v.jobs.length).fill(null);
  const known=terms.slice(),queries=[];
  for(const event of v.observed)if(v.open.includes(event.index))known[event.index]=event.signal;
  const tested=Map.groupBy(v.observed,t=>key(v.jobs[t.index]));
  const incidence=Map.groupBy(v.open,i=>v.jobs[i].domain);
  for(const [domain,ids]of [...incidence].sort(([a],[b])=>lex(a,b))){
    const demand={
      argument:{incidence:domain},subject:{outstanding:!!need.open},
      stock:{available:need.capacity>0},time:{open:ctx.remaining>0}
    };
    const result=memory.request(demand,ids.map(i=>v.jobs[i].facts),ctx.cost);
    const extension=result.kind==='projected'?{
      inherited:result.definitions,context:domain,appliesUntil:'changed-object-or-rejected-effect',
      restrictions:ids.map((i,k)=>({position:v.jobs[i].p,substitute:v.jobs[i].local,
        from:v.quantity,limit:ctx.remaining,holdsUntil:'position-settled',
        after:result.values[k]==null?null:v.quantity-1+Number(result.values[k])}))
    }:undefined;
    queries.push({demand,ids,...result,...extension&&{extension}});
    for(const [j,i]of ids.entries()){
      const observations=tested.get(key(v.jobs[i]));
      let t=result.values[j]??null;
      if(observations)t=observations.every(a=>a.signal===observations[0].signal)?observations[0].signal:null;
      terms[i]=known[i]??t;
      if(result.durations?.length)delays[i]=Math.min(...result.durations.map(d=>d[0]));
    }
  }
  return {known,terms,delays,queries};
}
const priority=x=>x===true?0:x==null?1:2;

// Any permutation consistent with the predicted return times could be
// examined. For equal prepayments, nonnegative delay and no consumable
// shared by two releases, exchanging a loss before a gain never helps.
// Check the resulting schedule forward; the exchange argument alone
// cannot establish the resource balance at the last operation.
function schedule(v,ids,first,signals,delays,balance,clock){
  const tail=ids.filter(i=>i!==first).sort((i,j)=>priority(signals[i])-priority(signals[j]));
  const sequence=[first,...tail],events=[];
  const duration=v.durations.length?Math.min(...v.durations):null;
  let stock=v.quantity,known=stock,at=0,unresolved=0;
  for(const [j,i]of sequence.entries()){
    const before=stock;
    if(!stock)return {lost:i,events,unresolved};
    const signal=signals[i];
    const price=clock?.applied?clock.duration[i]:duration??delays[i]??1;
    const end=at+price;
    const vector=balance(signal===false?'spent':'dependent',[stock,1,j],1);
    if(!vector)return {cut:true};
    stock=vector[0];
    if(known<=0){known++;unresolved++}
    if(signal!==true)known--;
    events.push({role:i,from:at,due:end,before,held:1,signal,optimistic:stock});
    at=end;
  }
  const certain=v.quantity>=ids.length,firstSignal=signals[first];
  // Count unconfirmed renewals required somewhere in the prefix. On an
  // exact tie retain the larger early margin, without assuming ownership.
  const exposure=3*unresolved+(certain?0:priority(firstSignal));
  return {sequence,events,unresolved,exposure,at};
}
export function acquireTerms(rs,ctx,memory,settings,book,timing='global',compete){
  delete book.next;
  const r=rs[0],v=r.relation,ids=ordered(v,v.open);
  const work=ids.length,need=r.measure;
  const item={need,current:v.quantity,remaining:ctx.remaining,obligations:ids,queries:[],attempts:[]};
  const offers=[];
  const stop=(lack,cut)=>({offers,attempts:[item],lack,cut});
  if(!ctx.menu.includes(6)||!work||!v.quantity)return stop('no-operation');
  if(work>ctx.remaining)return stop('unaffordable-outstanding-work');
  if(!ctx.cost.budget.walks||!ctx.cost.open())return stop(null,'searches');
  ctx.cost.budget.walks--;
  const {terms,known,queries,delays}=lookup(v,ctx,memory,need);
  item.queries=queries;
  item.observed=known;
  item.predicted=terms;
  item.kind=queries.some(t=>t.kind==='local')?'specific':queries.some(t=>t.kind==='projected')?'extension':'prior';
  // The same estimate is observable in either authorization control.
  book.next={terms,remaining:ctx.remaining,need,confirmed:v.observed.map(t=>t.index)};
  const apply=calculator(ctx.cost,true);
  const sameLength=v.jobs.map(()=>null);
  const read=queries.some(t=>t.offers>0);
  const arms=[{signals:known,delays:sameLength,active:false}];
  if(read)arms.push({signals:terms,delays,active:true});
  for(const a of arms){
    const clock=releaseWindows(v,ids,a.delays,timing,ctx.cost);
    if(clock?.cut)return stop(null,'duration-check');
    if(clock)(item.clocks??=[]).push({active:a.active,...clock});
    const starts=ids.filter(i=>!v.blocked.includes(i)||ids.length===1);
    if(ctx.cost.budget.search<starts.length||ctx.cost.available<starts.length+2||
      !ctx.cost.assess(starts.length,starts.length*work*6))return stop(null,'plan-limit');
    ctx.cost.budget.search-=starts.length;
    for(const i of starts){
      const witness=schedule(v,ids,i,a.signals,a.delays,apply,clock);
      if(witness.cut)return stop(null,'resource-equation');
      const reason=witness.lost!=null?'premature-exhaustion':
        witness.at>ctx.remaining?'release-too-late':null;
      item.attempts.push({first:i,active:a.active,reason,...witness});
      if(reason)continue;
      // An abstract suffix is a sequence of bound obligations and time
      // windows. Future controls are unknown until the menu is observed.
      const p=buy(r,{d:6,p:v.jobs[i].p},[i],['pay-before-return','test-replacement','other-positions-still-due']);
      p.basis=[{id:r.id,remaining:ids,sites:witness.sequence,settlements:witness.events,
        at:witness.at,unconfirmed:witness.unresolved}];
      p.exposure=witness.exposure;
      if(a.active){p.conditioned=true;if(settings.readOnly)p.watch=true}
      offers.push(p);
    }
  }
  if(compete)item.contested=compete(item,v,offers,ctx);
  item.offers=offers.length;
  return stop(offers.length?null:'no-sustainable-order');
}
