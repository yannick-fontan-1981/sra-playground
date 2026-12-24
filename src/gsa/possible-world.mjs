// A finite hypothesis is a partial description of a world. Only the
// enumerated propositions have a closed domain, and only their public
// projection can be used to tell two hypotheses apart. No game identifiers,
// actions, answer keys or teacher data are dependencies of this module.
import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import { scenes } from './world-families.mjs';

const words = s => s.trim().split(/\s+/).filter(Boolean);
const strip = f => f.replace(/^!/, '');
const opposite = f => f.startsWith('!') ? f.slice(1) : '!'+f;
const ordered = values => [...values].sort();
const supported = new Set(Object.values(scenes).flatMap(s=>s.links));
const valid = s => /^[a-z][a-zA-Z0-9-]*$/.test(s);
const check = (x, why) => { if(!x) throw Error(why); };
const holds = (state, literals) => literals.every(f=>state.has(strip(f))!==f.startsWith('!'));
function literals(s) {
  const list=words(s);
  check(new Set(list.map(strip)).size===list.length,'Contradictory or redundant literals');
  return list;
}

// All consequences of a command read the SAME pre-state. A contradiction
// is an inadmissible model, not an implicit priority between the two rules.
export function compileWorld(spec) {
  const {entities,initial,hidden,objective,laws,coherences}=spec;
  const terms=Object.keys(entities);
  check(terms.length && terms.every(k=>valid(k)&&valid(entities[k])),'Bad role');
  check(coherences.length && coherences.every(x=>supported.has(x)),'Expected coherence missing');
  const start=new Set(literals(initial)), latent=new Set(literals(hidden));
  check([...start,...latent].every(f=>!f.startsWith('!')),'State sets require positive atoms');
  const goal=literals(objective);
  check(goal.length && laws.length,'Empty model');
  const rules=laws.map(([op,pre,post])=>({op,pre:literals(pre),post:literals(post)}));
  const actions=new Map();
  const atoms=new Set([...start,...latent,...goal.map(strip)]);
  for(const [i,r] of rules.entries()){
    if(!actions.has(r.op))actions.set(r.op,[]);
    actions.get(r.op).push(i);
    for(const x of [...r.pre,...r.post])atoms.add(strip(x));
  }
  for(const t of [...actions.keys(),...atoms]){
    const [operator,...roles]=t.split('.');
    check(valid(operator)&&roles.length&&roles.every(k=>Object.hasOwn(entities,k)),'Unbound relation '+t);
  }
  function next(state,op) {
    check(actions.has(op),'Unknown intervention '+op);
    const writes=new Set(), used=[];
    for(const i of actions.get(op)){
      const r=rules[i];
      if(!holds(state,r.pre))continue;
      used.push(i);
      for(const f of r.post){
        check(!writes.has(opposite(f)),'Simultaneous conflict on '+f+' for '+op);
        writes.add(f);
      }
    }
    const value=new Set(state);
    for(const f of writes)if(f.startsWith('!'))value.delete(strip(f));else value.add(f);
    return {value,used};
  }
  const complete=s=>holds(s,goal);
  const see=s=>ordered([...s].filter(f=>!latent.has(f)));
  return {entities,coherences,atoms,rules,actions,start,goal,latent,next,complete,see};
}

// Breadth first over the product of possible worlds. Stop on the first
// public distinction, including a different answer to a verifiable objective.
// A failed bounded search is kept distinct from an exhaustive negative.
export function seek(worlds,task='reach',budget=4096,initial=worlds.map(w=>w.start)) {
  check(worlds.length>0 && ['reach','separate'].includes(task),'Unknown inquiry');
  check(initial.length===worlds.length && Number.isSafeInteger(budget)&&budget>=1,'Bad horizon');
  const actions=ordered(worlds[0].actions.keys());
  check(worlds.every(w=>JSON.stringify(ordered(w.actions.keys()))===JSON.stringify(actions)),'Different controls');
  const key=states=>JSON.stringify(states.map(ordered));
  const seen=new Set([key(initial)]), queue=[{states:initial,path:[]}];
  for(let n=0;n<queue.length;n++){
    if(n>=budget)return {status:'bounded',expanded:n};
    const {states,path}=queue[n];
    const results=worlds.map((w,i)=>({visible:w.see(states[i]),satisfied:w.complete(states[i])}));
    const done=task==='reach'?results.every(r=>r.satisfied):new Set(results.map(r=>JSON.stringify(r))).size>1;
    if(done)return {status:'found',path,expanded:n+1,results};
    for(const op of actions){
      const next=worlds.map((w,i)=>w.next(states[i],op).value);
      const token=key(next);
      if(seen.has(token))continue;
      seen.add(token);
      queue.push({states:next,path:[...path,op]});
    }
  }
  return {status:'impossible',expanded:queue.length};
}

export function simulate(w,steps,start=w.start){
  let state=start;
  const trace=[];
  for(const op of steps){
    const {value,used}=w.next(state,op);
    state=value;
    trace.push({op,used,visible:w.see(state),satisfied:w.complete(state)});
  }
  return {state,trace,satisfied:w.complete(state)};
}

// A candidate is an edit of a relation, not an action label. We can
// withdraw the edit and recompute the entire hypothesis without mutation.
export function revise(spec,{rule,side,remove,add}){
  const laws=structuredClone(spec.laws);
  const idx=side==='condition'?1:side==='effect'?2:-1;
  check(idx!==-1&&Number.isInteger(rule)&&laws[rule]&&(add||remove),'Bad revision');
  const prior=literals(laws[rule][idx]);
  if(remove)check(prior.includes(remove),'Missing premise '+remove);
  const changed=prior.filter(l=>l!==remove);
  if(add)changed.push(add);
  laws[rule][idx]=changed.join(' ');
  return {...spec,laws};
}

// Generate simpler explanations and possible missing prerequisites from
// the actual graph. Only diagnostic public observations can select one.
// Test partial interventions as well as omissions. Never change the goal.
export function* revisions(spec,{interference=true}={}) {
  const w=compileWorld(spec);
  const cues=new Set(w.coherences);
  const condition=cues.intersection(new Set(['C05','C06','C07','C08','C09','C13','C14',
    'C15','C21','C23','C24','C25','C26','C28'])).size;
  const changes=new Set([...w.start,...w.rules.flatMap(r=>r.post.map(strip))]);
  const joint=['C07','C14','C21','C22','C23','C24','C28'].some(x=>cues.has(x));
  for(const [rule,r] of w.rules.entries()){
    for(const remove of r.post)yield {rule,side:'effect',remove};
    if(cues.has('C11')||cues.has('C17')||cues.has('C25')){
      for(const f of r.pre){
        if(r.post.some(g=>strip(g)===strip(f)))continue;
        // An inverse already observed in the other phase licenses
        // testing whether the missing phase writes the opposite value.
        if(w.rules.some(s=>s.op===r.op&&s.pre.includes(opposite(f))&&s.post.includes(f)))
          yield {rule,side:'effect',add:opposite(f)};
      }
    }
    // Regress the next operation to its necessary conditions. It is
    // possible for a previous intervention to make a condition false:
    // e.g. using the last place, losing a support, or letting a timer run.
    // This edit can invent an effect even if the preceding event was
    // previously believed to leave the scene completely unchanged.
    if(interference && ['C06','C10','C25','C27'].some(x=>cues.has(x))){
      const protectedFacts=new Set(w.rules.filter(q=>q.op!==r.op).flatMap(q=>q.pre));
      if(cues.has('C27')||cues.has('C10'))for(const t of w.goal)protectedFacts.add(t);
      for(const f of protectedFacts){
        if(r.post.some(g=>strip(f)===strip(g))||r.pre.includes(opposite(f)))continue;
        if(r.pre.includes(f)&&w.rules.some(q=>q.op===r.op&&q.pre.includes(opposite(f))&&q.post.includes(f))
          &&['C11','C17','C25'].some(x=>cues.has(x)))continue;
        yield {rule,side:'effect',add:opposite(f)};
      }
    }
    if(!condition)continue;
    for(const remove of r.pre)yield {rule,side:'condition',remove};
    const participants=new Set([r.op,...r.pre,...r.post].flatMap(t=>t.split('.').slice(1)));
    for(const term of changes){
      if(r.pre.some(f=>strip(f)===term))continue;
      if(!joint&&!term.split('.').slice(1).some(x=>participants.has(x)))continue;
      // A command can consume its own precondition. Only exclude
      // an added guard when the entire clause would be a no-op.
      if(r.post.some(f=>f!==term))yield {rule,side:'condition',add:term};
      if(r.post.some(f=>f!==opposite(term)))yield {rule,side:'condition',add:opposite(term)};
    }
  }
}

export function explainWorld(spec,knowledge,scope,graph=new WorldGraph(scope,0,ontology)){
  const w=compileWorld(spec);
  const term=x=>scope+'/entity/'+x, atom=f=>scope+'/relation/'+strip(f);
  const claims=[];
  for(const [name,role] of Object.entries(w.entities))
    graph.node(term(name),'entity',{role});
  for(const f of w.atoms){
    const [predicate,...roles]=f.split('.');
    const id=graph.node(atom(f),'relation',{predicate,latent:w.latent.has(f),initial:w.start.has(f)});
    roles.forEach((role,i)=>graph.link(id,'argument/'+i,term(role),'hypothesis'));
  }
  const goal=graph.node(scope+'/objective','satisfaction',{scope});
  for(const f of w.goal)graph.link(goal,f.startsWith('!')?'excludes':'requires',atom(f),'objective');
  for(const cue of w.coherences)graph.node(scope+'/'+cue,'concept',{cue});
  for(const [i,r] of w.rules.entries()){
    const event=graph.node(scope+'/event/'+i,'intervention',{op:r.op});
    for(const [j,x] of r.op.split('.').slice(1).entries())graph.link(event,'role/'+j,term(x),'hypothesis');
    for(const f of r.pre)graph.link(event,f.startsWith('!')?'excludes':'requires',atom(f),'hypothesis');
    for(const f of r.post)graph.link(event,f.startsWith('!')?'clears':'establishes',atom(f),'hypothesis');
    const id=knowledge.expect({scope,subject:r.op,relation:'conditional-change',
      when:{all:ordered(r.pre)},object:ordered(r.post),alternative:'different guard or response'});
    knowledge.bind(graph,event,id);
    for(const cue of w.coherences)graph.link(event,'motivatedBy',scope+'/'+cue,'expectation');
    claims.push(id);
  }
  return {world:w,claims,graph};
}

// Infer repairs without seeing the proposed edit. A negative outcome alone
// never proves a missing condition. All retained repairs must also reproduce
// every positive example; contradictory simultaneous writes eliminate a model.
export function identify(spec,samples,options) {
  const rows=samples.map(({steps,start,observed})=>{
    check(typeof observed==='boolean' && Array.isArray(steps),'Missing supervised observation');
    return {steps,start:start===undefined?undefined:new Set(start),observed};
  });
  check(rows.length>0,'Missing contrasts');
  function explains(w) {
    for(const {steps,start,observed} of rows){
      try{
        if(simulate(w,steps,start).satisfied!==observed)return false;
      }catch(e){
        if(!e.message.startsWith('Simultaneous conflict'))throw e;
        return false;
      }
    }
    return true;
  }
  const source=compileWorld(spec);
  if(explains(source))return {status:'compatible',tested:0,edits:[]};
  const edits=[];
  let tested=0;
  for(const edit of revisions(spec,options)){
    tested++;
    if(explains(compileWorld(revise(spec,edit))))edits.push(edit);
  }
  const status=!edits.length?'unexplained':edits.length>1?'ambiguous':'single';
  return {status,tested,edits};
}
