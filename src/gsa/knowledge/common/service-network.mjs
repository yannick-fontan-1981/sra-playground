// Public binary resources with advertised local effects. A conditional
// effect has a contact socket. Whether its history suffices is not given.
import {observe,describe,residual,predicates} from './service-interval.mjs';
import {relationKeys,relevant,testWindow} from './temporal-induction.mjs';
import {reopen,support} from './reopen-condition.mjs';
import {compareRoutes} from './continuation-options.mjs';
import {evaluate} from './credible-alternatives.mjs';

const has=(bits,set)=>(bits&set)===set;
const one=i=>1<<i;
const mask=items=>items.reduce((n,i)=>n|one(i),0);
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
export const allowance=Object.freeze({expansions:3000,edges:60000,searches:8,branches:32});
export function account(limit=allowance){
  const cap={...allowance,...limit};
  for(const [k,x]of Object.entries(cap))
    if(!Object.hasOwn(allowance,k)||!Number.isInteger(x)||x<0||x>allowance[k])throw new RangeError('Invalid capacity');
  const used={expansions:0,edges:0,searches:0,branches:0,comparisons:0,tests:0,limits:0,peakQueue:0};
  return {used,
    pay(k,n=1){
      if(used[k]+n>cap[k]){used.limits++;return false}
      used[k]+=n;
      return true;
    },
    book(n){
      if(n>cap.branches){used.limits++;return false}
      used.branches=Math.max(used.branches,n);
      return true;
    }
  };
}
function checked(fields,count){
  if(!Array.isArray(fields)||new Set(fields).size!==fields.length||
      !fields.every(i=>Number.isInteger(i)&&i>=0&&i<count))
    throw RangeError('Unknown or repeated public register');
  return mask(fields);
}
const holds=(board,bits)=>board.holders.filter(t=>bits&t.bit).map(t=>t.identity);
const enabled=(state,move)=>has(state,move.on)&&!(state&move.off);
const run=(state,move)=>(state&~move.remove)|move.add;

// Work backwards from the announced target to a conditional operation.
// The topology is abstracted from the operator pre/postconditions,
// independently of colours, socket numbers and button positions.
export function derive(view,meter,{unbind=false,unlinked=false}={}){
  const {count,moves,initial,target,signals}=view;
  if(!Number.isSafeInteger(count)||count<1||count>30||!Array.isArray(moves))throw RangeError('Invalid board size');
  if(!Array.isArray(signals)||!meter.book(moves.length)||!meter.book(signals.length))return;
  const goal=checked(target,count),start=checked(initial,count);
  const operations=moves.map((q,id)=>{
    const [on,off,remove,add]=[q.on,q.off,q.remove,q.add].map(t=>checked(t,count));
    if((on&off)||(remove&add))throw TypeError('Inconsistent public operation');
    return {id,on,off,remove,add,read:q.read};
  });
  const required=new Set();
  let previous=0,missing=goal&~start;
  while(missing!==previous){
    previous=missing;
    for(const op of operations){
      meter.used.comparisons++;
      if(!(op.add&missing))continue;
      if(op.read)required.add(op);
      missing|=op.on&~start;
    }
  }
  if(required.size!==1)return;
  const [use]=required;
  if(!(use.add&goal&~start)||operations.some(op=>op!==use&&(op.read||op.add&use.add&goal)))return;
  const possible=signals.filter(x=>unlinked||x.pin===use.read.pin);
  if(possible.length!==1)return;
  const service=possible[0];
  const keys=relationKeys(service.pattern,use.read.pattern);
  if(!Array.isArray(service.contacts)||!meter.book(service.contacts.length))return;
  const seen=new Set(),identities=new Set();
  const holders=service.contacts.map(t=>{
    const bit=checked([t.item],count);
    if(!Number.isSafeInteger(t.identity)||seen.has(bit)||identities.has(t.identity))throw Error('Duplicate or invalid contact');
    seen.add(bit);identities.add(t.identity);return {bit,identity:t.identity};
  });
  if(!holders.length)return;
  const entries=holders.reduce((s,t)=>s|t.bit,0);
  const incidence=operations.filter(t=>!t.read&&(t.add|t.remove)&entries);
  const structure=[pop(entries),incidence.filter(u=>u.add&entries&&u.remove&entries).length,
    incidence.filter(u=>u.add&start&entries).length].join('.');
  return {operations,goal,start,holders,check:use.id,keys:unbind?{}:keys,structure};
}

// Independent definition of the same observable predicates.
export function directly(samples){
  const first=samples[0],last=samples.at(-1);
  return {available:last.length>0,continuous:!samples.some(s=>!s.length),
    linked:samples.every((s,j)=>s.some(v=>(samples[j-1]??s).includes(v))),
    constant:first.some(v=>samples.every(s=>s.includes(v))),returns:last.some(v=>first.includes(v)),
    fresh:last.some(v=>!first.includes(v)),shared:samples.some(s=>s.length>1)};
}
export function signature(x){return predicates.map(k=>x[k]?'1':'0').join('')}
function partition(node,needs,mode){
  if(mode==='forget')return node.state;
  if(mode==='full')needs=predicates;
  if(!needs.some(k=>k==='continuous'||k==='linked'||k==='constant'||k==='shared'))return node.state;
  return node.state+'|'+residual(node.span,needs);
}
function route(n,final){
  const path=[final];
  for(let p=n;p?.previous;p=p.previous)path.push(p.op);
  return path.reverse();
}
function trace(board,node){
  const series=[];
  for(let p=node;p;p=p.previous)series.push(holds(board,p.state));
  return series.reverse();
}
const tester=(terms,x,options)=>options.direct?
  terms.every(t=>t[0]==='!'?!x[t.slice(1)]:x[t]):testWindow(terms,x)===true;

export function plan(board,horizon,terms,meter,options={},rejected=[]){
  if(!board||horizon<1||!meter.pay('searches'))return {reason:'capacity'};
  const first=options.held?{state:options.held.state,span:options.held.span,depth:0}:
    {state:board.start,span:observe(null,holds(board,board.start)),depth:0};
  const rivals=options.compare??[];
  const revision=options.revision;
  if(revision&&!rejected.length)throw Error('No measured contradiction');
  if(!meter.book(rivals.length+1))return {reason:'capacity'};
  const needs=rejected.length?predicates:relevant([...terms,...rivals.flat()]);
  const key=x=>partition(x,needs,options.representation);
  const todo=[first],visited=new Set([key(first)]),sizes=new Map([[first.state,1]]);
  meter.used.peakQueue=Math.max(meter.used.peakQueue,1);
  let terminal=0,merged=0,splits=0,cut=false,choice;
  let last=horizon;
  for(let j=0;j<todo.length;j++){
    const n=todo[j];
    if(n.depth>=last)break;
    if(!meter.pay('expansions')){cut=true;break}
    for(const move of board.operations){
      if(!meter.pay('edges'))return choice?{...choice,cut:true,terminal,merged,splits}:
        {reason:'capacity',terminal,merged,splits};
      if(!enabled(n.state,move))continue;
      const state=run(n.state,move);
      if(move.read){
        // A check is a hypothesis about a release, never a free probe.
        if(!has(state,board.goal))continue;
        terminal++;
        const samples=options.direct?(options.held?.prefix??[]).concat(trace(board,n)):undefined;
        if(samples)meter.used.comparisons+=samples.length;
        const properties=samples?directly(samples):describe(n.span);
        meter.used.tests+=terms.length;
        if(!tester(terms,properties,options)||rejected.includes(signature(properties)))continue;
        const ops=route(n,move.id);
        if(options.visit){
          if(options.visit({ops,properties,at:n.state},options.edge?key(n):undefined)===true)
            return {terminal,merged,splits,cut,saturated:true};
          continue;
        }
        if(revision){
          const vote=support(revision,properties);
          const weight=v=>v.reduce((total,h)=>total+h.length,0);
          meter.used.tests+=weight(revision.siblings)+weight(revision.novel);
          if(!vote.priority)continue;
          if(!choice||vote.priority>choice.vote.priority)
            choice={ops,properties,at:n.state,vote};
          if(vote.previous===revision.siblings.length&&vote.fresh===revision.novel.length)
            return {...choice,terminal,merged,splits,cut};
          continue;
        }
        if(!rivals.length)return {ops,properties,terminal,merged,splits,at:n.state};
        const contrary=rivals.filter(h=>!tester(h,properties,options)).length;
        meter.used.tests+=rivals.reduce((v,x)=>v+x.length,0);
        const contrast=contrary*(rivals.length+1-contrary);
        // Only compare plans the leading explanation allows, within one
        // extra step of the least expensive plan.
        if(!choice)last=Math.min(horizon,ops.length+1);
        if(!choice||contrast>choice.contrast)
          choice={ops,properties,at:n.state,contrast,contrary};
        continue;
      }
      if(n.depth+1>=last||state===n.state)continue;
      const next={previous:n,state,depth:n.depth+1,op:move.id,span:observe(n.span,holds(board,state))};
      const k=key(next);
      if(visited.has(k)){
        options.edge?.(key(n),k,move.id);
        merged++;continue;
      }
      const size=sizes.get(state)??0;
      if(!meter.book(size+1)){cut=true;continue}
      if(size)splits++;
      options.edge?.(key(n),k,move.id);
      visited.add(k);sizes.set(state,size+1);
      todo.push(next);
      meter.used.peakQueue=Math.max(meter.used.peakQueue,todo.length-j-1);
    }
  }
  if(options.visit)return {cut,terminal,merged,splits};
  if(choice)return {...choice,cut,terminal,merged,splits};
  return {reason:cut?'capacity':'no-admissible-continuation',terminal,merged,splits};
}

const clause=terms=>terms.filter(k=>k!=='available').map(t=>t.startsWith('!')?[t.slice(1),false]:[t,true]);
function reassess(options,receipts,terms,board,store,meter,budget,rejected){
  if(!options.rethink||!receipts.length)return;
  const policy=options.rethink;
  if(!['suspend','transfer','derive','both'].includes(policy))throw Error('Unknown revision');
  const measurements=receipts.map(r=>({facts:r.features,observed:r.success}));
  const siblings=['transfer','both'].includes(policy)?store.relatives(board.structure).map(clause):[];
  const vary=['derive','both'].includes(policy)?predicates.slice(1):[];
  const revision=reopen(clause(terms),measurements,{siblings,vary,limit:options.cap?.branches});
  meter.used.tests+=revision.work.terms;
  meter.used.comparisons+=siblings.length;
  if(!meter.book(revision.work.examined)||revision.cut){
    if(revision.cut)meter.used.limits++;
    return {policy,revision,applied:false};
  }
  if(revision.active)return {policy,revision,applied:false};
  const candidates=revision.siblings.length+revision.novel.length;
  const recovery=candidates?plan(board,budget,['available'],meter,{...options,revision},rejected):null;
  return {policy,revision,recovery,applied:!options.shadow};
}

// Validate the projected rejection branch from the actual live state.
// Recompute each effect, including the holder set and the exact release.
// If any premise is absent, allow a fresh search with the remaining cost.
export function validateFollow(board,{follow,canReset,left,state,span,rejected},meter){
  if(!follow?.ops?.length||follow.ops.length+Number(follow.restart)>left)return;
  if(follow.restart){
    if(!canReset)return;
    state=board.start;
    span=observe(null,holds(board,state));
  }
  for(const [i,k]of follow.ops.entries()){
    if(!meter.pay('edges'))return;
    const op=board.operations[k];
    if(!op||!enabled(state,op))return;
    const next=run(state,op);
    if(op.read){
      if(i!==follow.ops.length-1||!has(next,board.goal))return;
      const properties=describe(span);
      const signal=signature(properties);
      meter.used.tests+=predicates.length;
      if(!properties.available||follow.signal!==signal||rejected.includes(signal))return;
      return {ops:[...follow.ops],properties,at:state,restart:follow.restart};
    }
    state=next;
    span=observe(span,holds(board,state));
  }
}

// Enumerate the cheapest accessible path for each history summary
// on both roots. Removal of either right happens only after this scan.
function seekRecourse({store,options,board,state,span,prefix,left,receipts,rejected,
  meter,canReset,request,prepared}){
  const {recourse}=options;
  const scope=recourse.reuse===false?'reset':recourse.reuse==='only'?'local':'both';
  const mode=recourse.simple?'simple':recourse.open?'explore':'ordinary';
  const terms=options.fixed??request.terms;
  const condition=clause(terms);
  const measurements=receipts.map(r=>({facts:r.features,observed:r.success}));
  const siblings=store.relatives(board.structure).map(clause);
  const revision=reopen(condition,measurements,{
    siblings,compare:true,limit:options.cap?.branches
  });
  meter.used.tests+=revision.work.terms;
  meter.used.comparisons+=siblings.length;
  if(!meter.book(revision.work.examined)||revision.cut)return {stop:'capacity'};
  if(prepared){
    const proposal=validateFollow(board,{follow:prepared,canReset,left,state,span,rejected},meter);
    if(proposal){
      const {restart,properties}=proposal;
      const compatible=testWindow(terms,properties);
      const score=support(revision,properties);
      meter.used.tests+=terms.length+revision.siblings.reduce((n,h)=>n+h.length,0);
      const backed=!!score.priority;
      const old=revision.active&&compatible;
      const forecast={source:compatible,backed,tentative:!old,
        predicted:!!(old||backed||!revision.active&&properties.available),rivals:[]};
      return {proposal,restart,forecast,analysis:{revision,validated:true}};
    }
  }
  const offers=[],scans=[];
  const rules=revision.siblings;
  const price=condition.length+rules.reduce((n,r)=>n+r.length,0);
  for(const restart of [true,false]){
    if(restart&&!canReset)continue;
    const seen=new Set();
    const visit=candidate=>{
      const code=signature(candidate.properties);
      if(seen.has(code)||!meter.book(offers.length+1))return;
      seen.add(code);
      meter.used.tests+=price;
      offers.push({restart,...candidate});
    };
    const remaining=left-Number(restart);
    const search=plan(board,remaining,['available'],meter,{direct:options.direct,visit,
      held:restart?null:{state,span,prefix}},rejected);
    scans.push({restart,remaining,...search});
  }
  const truncated=scans.some(t=>t.cut||t.reason==='capacity')||meter.used.limits>0;
  const choice=compareRoutes(offers,condition,measurements,revision,{truncated});
  const selected=choice.result[scope][mode];
  const c=choice.options[selected],proposal=c?.route;
  const analysis={revision,scans,choice,selected,scope,mode,truncated};
  if(!proposal)return {stop:truncated?'capacity':'no-admissible-continuation',analysis};
  const {restart}=proposal;
  const current=choice.result[scope];
  const old=choice.active&&c.compatible;
  const backed=current.candidate===selected&&!!c.backing.priority;
  const forecast={source:c.compatible,backed,tentative:!old,
    predicted:!!(old||backed||!choice.active&&proposal.properties.available),rivals:[]};
  return {proposal,forecast,analysis,restart};
}

// A conditional obligation is a hypothesis on the interval before the
// last public operation. No simulated terminal event can teach a lesson.
export function undertake(view,store,options={}){
  const meter=account(options.cap);
  const board=derive(view,meter,options);
  const {horizon}=view;
  if(!Number.isSafeInteger(horizon)||horizon<1||horizon>64)throw TypeError('Invalid horizon');
  let state=board?.start,left=horizon,previousMark=horizon,route,offset=0,command,stop,segment;
  let accumulated=board?observe(null,holds(board,state)):null;
  const prefix=[];
  const proposals=[],receipts=[],rejected=[];
  if(!board)stop=meter.used.limits?'capacity':'missing-roles';
  function prepare(restart){
    const budget=left-Number(restart);
    if(budget<1){stop='deadline';return}
    const request=store.seek(board.structure,board.keys);
    if(!meter.book(request.cost)){stop='capacity';return}
    meter.used.comparisons+=request.cost;
    const terms=options.fixed??request.terms;
    if(!restart&&options.preview){
      if(!options.recourse?.open||options.recourse.reuse===false||options.recourse.simple)
        throw Error('Continuation rights must agree with the preview');
      const scan=(visit,edge)=>plan(board,budget,['available'],meter,
        {visit,edge,representation:'full',direct:options.direct});
      if(options.economy&&options.preview!=='defer')throw Error('Unproved shortcut for policy');
      const preview=evaluate({scan,meter,limit:budget,reset:view.reset&&!options.noRestart,
        economy:!!options.economy,
        primary:clause(terms),siblings:store.relatives(board.structure).map(clause),encode:signature});
      const chosen=preview.options?.[options.preview];
      if(preview.ready&&!chosen)throw Error('Unknown comparison policy');
      const recommended=chosen?.candidate;
      const forecast=recommended?{predicted:testWindow(terms,recommended.properties),rivals:[]}:null;
      proposals.push({terms,learned:request.learned,scope:board.structure,keys:board.keys,
        budget,restart:false,preview,forecast,inferred:recommended??null,
        applied:!!recommended,charge:{...meter.used}});
      if(!recommended){stop=meter.used.limits?'capacity':'no-admissible-continuation';return}
      route=recommended;
      offset=0;
      segment='follow';
      return;
    }
    if(restart&&options.recourse){
      const result=seekRecourse({store,options,board,state,span:accumulated,prefix,left,
        receipts,rejected,meter,canReset:view.reset&&!options.noRestart,request,
        prepared:options.continueProof&&receipts.length===1?
          proposals[0].preview?.options?.[options.preview]?.follow:undefined});
      const {proposal,forecast,analysis}=result;
      proposals.push({budget:left-Number(!!result.restart),restart:!!result.restart,terms,
        learned:request.learned,scope:board.structure,keys:board.keys,
        recourse:analysis,forecast:forecast??null,inferred:proposal??null,
        applied:!!proposal,charge:{...meter.used}});
      if(result.stop){stop=result.stop;return}
      route=proposal;
      offset=0;
      segment=result.restart?'reset':'follow';
      return;
    }
    const cold=plan(board,budget,['available'],meter,options,rejected);
    const compare=options.challenge?request.alternatives:[];
    const inherited=terms.length===1?cold:plan(board,budget,terms,meter,{...options,compare},rejected);
    const review=reassess(options,receipts,terms,board,store,meter,budget,rejected);
    const inferred=review?.applied?(review.recovery?.ops?review.recovery:cold):inherited;
    const preferred=!options.withdraw&&(inferred.ops||options.abstain)?inferred:cold;
    const a=preferred===inferred&&inferred!==cold;
    const forecast=preferred.ops?{
      predicted:review?.applied?preferred.properties.available:testWindow(terms,preferred.properties),
      ...review&&{source:testWindow(terms,preferred.properties),
        tentative:review.applied,backed:!!preferred.vote},
      rivals:compare.map(h=>testWindow(h,preferred.properties))
    }:null;
    if(forecast)meter.used.tests+=terms.length+compare.reduce((n,h)=>n+h.length,0);
    const summary={budget,restart,terms,learned:request.learned,scope:board.structure,
      forecast,...review&&{review,inherited},
      keys:board.keys,cold,inferred,applied:a,charge:{...meter.used}};
    proposals.push(summary);
    if(!preferred.ops){
      stop=preferred.reason;
      return;
    }
    route=preferred;
    offset=0;
    if(restart)segment='reset';
    else segment='follow';
  }
  function next(){
    if(stop)return;
    if(command!==undefined)return command;
    if(!route)prepare(receipts.length>0);
    if(stop)return;
    command=segment==='reset'?'reset':route.ops[offset];
    return command;
  }
  function feedback({active,status}){
    if(stop||command===undefined)throw Error('Unpaired receipt');
    const actual=checked(active,view.count),selected=command;
    left--;command=undefined;
    if(selected==='reset'){
      if(status!=='ready'||actual!==board.start)throw Error('Reset did not restore the opening');
      state=actual;
      accumulated=observe(null,holds(board,state));
      prefix.length=0;
      segment='follow';
      return;
    }
    const move=board.operations[selected];
    if(!enabled(state,move))throw Error('Stale project');
    const expected=run(state,move);
    if(move.read){
      if(board.check!==selected||offset!==route.ops.length-1||
        route.at!==state||signature(describe(accumulated))!==signature(route.properties))
        throw Error('Projection and actual prefix disagree');
      if(!['refused','credited'].includes(status))throw Error('Unmeasured release');
      const success=status==='credited';
      if(actual!==(success?expected:state)||success!==has(actual,board.goal))
        throw Error('Unconfirmed release');
      const props=describe(accumulated);
      const {forecast}=proposals.at(-1);
      receipts.push({structure:board.structure,keys:board.keys,features:props,
        predicted:forecast.predicted,cost:previousMark-left,success});
      previousMark=left;
      if(success){stop='credit';return}
      rejected.push(signature(props));
      if(left<=1||!options.recourse&&(options.noRestart||!view.reset)){stop='denied';return}
      route=undefined;
      return;
    }
    if(status!=='ready'||actual!==expected){stop='transition-mismatch';return}
    if(options.recourse&&options.direct)prefix.push(holds(board,state));
    state=actual;
    accumulated=observe(accumulated,holds(board,state));
    offset++;
  }
  function report(){
    return structuredClone({stop,proposals,receipts,left,attempts:receipts.length,cost:{...meter.used}});
  }
  return Object.freeze({next,feedback,report});
}
