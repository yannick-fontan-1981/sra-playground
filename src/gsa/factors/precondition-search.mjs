// A relation can change which other interventions are legal. Compile
// one finite world for all of them. A place may be a stage of a process,
// a configuration or a physical stance. Facts can be shared by otherwise
// disjoint processes. Neither positions nor commands have intrinsic names.
import {compileWorld,simulate} from './symbolic-world.mjs';

const unique=items=>[...new Set(items)];
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const join=parts=>unique(parts).join(' ');
const positive=s=>!s.startsWith('!');
const atom=s=>positive(s)?s:s.slice(1);
const binary=(a,b)=>a?'!'+b:b;
const clean=parts=>unique(parts.map(atom)).length===unique(parts).length;

// One input may operate on many sites, including sites that the subject
// will need later. Invariants are properties of the resulting state.
// Regress them through the effects to get preconditions before the action.
export function permissions({sites,start,goal,facts=[],hidden=[],inputs=[],transitions=[],coherences}){
  const entities={},index=new Map(),labels=new Map(),commands=new Map(),laws=[];
  check(sites.length&&new Set(sites.map(s=>s.id)).size===sites.length,'Missing or duplicate site');
  for(const [i,{id}] of sites.entries()){
    const binding='s'+i;
    entities[binding]='place';index.set(id,'at.'+binding);
  }
  function here(id){check(index.has(id),'Unknown site');return index.get(id)}
  function state(name){
    check(name!=null,'Unknown condition');
    if(!labels.has(name)){
      const binding='f'+labels.size;
      entities[binding]='condition';labels.set(name,'holds.'+binding);
    }
    return labels.get(name);
  }
  function op(input){
    check(input!=null,'Missing input');
    if(!commands.has(input)){
      const binding='u'+commands.size;
      entities[binding]='intervention';commands.set(input,'use.'+binding);
    }
    return commands.get(input);
  }
  const requirements=({need=[],avoid=[]}={})=>[...need.map(state),...avoid.map(t=>'!'+state(t))];
  const permits=new Map(sites.map(t=>[t.id,requirements(t)]));
  const initial=[here(start),...facts.map(state)];
  const objective=[...goal.at!=null?[here(goal.at)]:[],...requirements(goal)];
  check(permits.get(start).every(k=>initial.includes(atom(k))===positive(k)),'Invalid starting conditions');
  for(const r of [...transitions,...inputs]){
    const action=op(r.input);
    const pre=requirements(r),write=[];
    const flips=new Set((r.flip??[]).map(state)),yes=new Set((r.add??[]).map(state)),no=new Set((r.drop??[]).map(state));
    check(flips.size+yes.size+no.size===unique([...flips,...yes,...no]).length,'Incompatible assignments');
    write.push(...yes,...[...no].map(k=>'!'+k));
    if(r.from!=null)pre.push(here(r.from));
    if(r.to!=null){
      check(r.from!=null,'A change of place requires a source');
      if(r.from!==r.to)write.push('!'+here(r.from),here(r.to));
    }
    const arrival=r.to??r.from;
    const affected=arrival==null?permits:[[arrival,permits.get(arrival)]];
    for(const [site,conditions] of affected){
      for(const term of conditions){
        const k=atom(term);
        if(arrival==null){
          // Before this operation the occupied site was already legal.
          if(flips.has(k)||positive(term)&&no.has(k)||!positive(term)&&yes.has(k))pre.push('!'+here(site));
        }else if(yes.has(k)||no.has(k)){
          if(positive(term)!==yes.has(k))pre.push('!'+here(r.from));
        }else pre.push(binary(positive(term)===flips.has(k),k));
      }
    }
    if(!clean(pre))continue;
    if(write.length)laws.push([action,join(pre),join(write)]);
    for(const f of flips){
      for(const on of [true,false]){
        const guard=[...pre,binary(!on,f)];
        if(clean(guard))laws.push([action,join(guard),binary(on,f)]);
      }
    }
  }
  if(!laws.length)return;
  const spec={entities,initial:join(initial),hidden:join(hidden.map(state)),
    objective:join(objective),laws,coherences:coherences??['C14','C21','C28']};
  return {world:compileWorld(spec),commands:new Map([...commands].map(([input,op])=>[op,input])),index,labels};
}

// Sparse index of the very same symbolic laws. Avoid a full scan of all
// places for each simulated future. Keep an explicit bound on expansions.
// A witness is always checked with the independent symbolic interpreter.
export function investigate(model,{limit=4096,horizon=Infinity,without=new Set()}={}){
  check(Number.isInteger(limit)&&limit>0&&horizon>=0,'Invalid effort bound');
  if(!model)return {status:'empty',expanded:0};
  const {world:w,commands,index}=model;
  const bits=new Map([...w.atoms].map((k,i)=>[k,1n<<BigInt(i)]));
  const mask=items=>items.reduce((a,t)=>a|bits.get(atom(t)),0n);
  // A disconnected place can be declared but absent from every rule.
  // It has no bit in this hypothesis and cannot become occupied.
  const places=mask([...index.values()].filter(k=>bits.has(k)));
  const all=new Map(),local=new Map();
  const divide=a=>[mask(a.filter(positive)),mask(a.filter(t=>!positive(t)))];
  const fits=(m,yes,no)=>(m&yes)===yes&&!(m&no);
  const goal=divide(w.goal);
  for(const {op,pre,post} of w.rules){
    if(without.has(commands.get(op)))continue;
    const [yes,no]=divide(pre),[add,drop]=divide(post);
    const place=yes&places;
    if(place&&!local.has(place))local.set(place,new Map());
    const group=place?local.get(place):all;
    if(!group.has(op))group.set(op,[]);
    group.get(op).push({yes,no,add,drop});
  }
  const start=mask([...w.start]),seen=new Set([start]),queue=[{m:start,n:0}];
  let truncated=false;
  for(let i=0;i<queue.length;i++){
    if(i>=limit)return {status:'bounded',expanded:i};
    const now=queue[i],{m,n}=now;
    if(fits(m,...goal)){
      const keys=[];
      for(let p=now;p.prev;p=p.prev)keys.push(p.op);
      keys.reverse();
      const replay=simulate(w,keys);
      check(replay.satisfied&&mask([...replay.state])===m,'Symbolic replay mismatch');
      return {status:'found',steps:keys.map(k=>commands.get(k)),expanded:i+1,
        trace:replay.trace,keys};
    }
    if(n>=horizon){truncated=true;continue}
    const nearby=local.get(m&places);
    function extend(op,global,rules){
      let add=0n,drop=0n;
      for(const group of [global,rules])if(group)for(const r of group)if(fits(m,r.yes,r.no)){
        add|=r.add;drop|=r.drop;
      }
      check(!(add&drop),'Simultaneous conflict');
      const future=(m&~drop)|add;
      const occupied=future&places;
      check(occupied!==0n&&!(occupied&(occupied-1n)),'Ambiguous destination');
      if(seen.has(future))return;
      seen.add(future);queue.push({m:future,n:n+1,op,prev:now});
    }
    if(nearby)for(const [op,rules]of nearby)extend(op,all.get(op),rules);
    for(const [op,rules]of all)if(!nearby?.has(op))extend(op,rules);
  }
  return {status:truncated?'bounded':'impossible',expanded:queue.length};
}
