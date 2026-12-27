// HID-02, delegated review of a *known* trajectory. This is a reader, not
// an author. It cannot vote or generate a reason on the reviewer's behalf.
import assert from 'node:assert/strict';
import { digest } from './episode.mjs';

const hash=x=>digest(JSON.stringify(x));
const plain=(v,key)=>assert(typeof v==='string' && v.trim().length>0,key);
const exact=(o,keys)=>{
  assert(o && Object.getPrototypeOf(o)===Object.prototype);
  assert.deepEqual(Object.keys(o).sort(),keys.split(' ').sort());
};
const fields=(o,keys)=>{exact(o,keys);for(const key of keys.split(' ')) plain(o[key],key);};
const board=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export const signature=b=>hash(board(b));
const command=({action,point})=>point?[action,point.x,point.y]:[action];
export function request([actionId,x,y]) {
  if (typeof actionId==='string') {
    assert(['reset','undo'].includes(actionId));
    return {type:actionId};
  }
  return {type:'action',actionId,...(x===undefined?{}:{data:{x,y}})};
}

// Only display fields computed before execution. Response, outcome, credit,
// subsequent intents and alternate returns are deliberately absent.
export function traceAt(source,i) {
  const {relation,method,inference}=source.intents[i]??{};
  const result={action:command(source.steps[i])};
  if (relation||method) result.origin=relation??method;
  const selected={};
  for (const key of ['law','phase','axes','forecast','step','remaining','sites','capacity','orders','models'])
    if (inference?.[key]!==undefined) selected[key]=inference[key];
  for (const key of ['role','predicted','supportCount','projection','before','action','scale','offset'])
    if (inference?.[key]!==undefined && JSON.stringify(inference[key]).length<=180)
      selected[key]=inference[key];
  if (Object.keys(selected).length) result.reason=selected;
  else result.reason='Raison non consignée';
  return result;
}

export function transition(before,after) {
  const frames=after.frames??[];
  const final=hash(after.frame);
  const index=frames.findLastIndex(t=>hash(t)!==final);
  let changed=0;
  for (const [y,row] of before.frame.entries())
    for (const [x,c] of row.entries()) if (after.frame[y]?.[x]!==c) changed++;
  const credit=after.levelsCompleted>before.levelsCompleted;
  return {after:signature(after),state:after.state,level:after.level,won:after.levelsCompleted,
    credit,changed,images:frames.length,film:hash(frames),final,
    distinct:index<0?null:{image:index+1,hash:hash(frames[index])}};
}

export function session({source,initial,dispatch,oracle,persist}) {
  assert.equal(signature(initial),source.opening);
  assert.equal(initial.levelsCompleted,0);
  assert.equal(initial.level,1);
  assert.equal(source.hash,hash(source.steps));
  assert.equal(source.steps.length,source.intents.length);
  const head={format:'HID-02-guided/1',code:source.code,source:source.hash,opening:source.opening,
    mode:'retrospective',priorExposure:true,delegation:'Codex',blind:false};
  const rules=new Map(),events=[];
  let b=initial,i=0,n=1,phase='proposal',previous=hash(head);
  let first,reading,decision,last,visible,terminal,closed=false;
  function view() {
    return {index:i+1,phase,id:source.code+'/'+(visible?.before.level??b.level)+'/'+n,before:b,terminal,last,
      ...(phase==='proposal'?{trace:traceAt(source,i)}:{}),previous};
  }
  function append(type,body) {
    const entry={index:i+1,type,...body,previous};
    const proof=hash(entry),event={...entry,proof};
    persist?.(event);
    events.push(event);
    previous=proof;
  }
  async function run(input) {
    assert(!closed,'Session closed');
    const {op,index,...args}=input;
    assert.equal(index,i+1,'Stale decision');
    assert.equal(op,phase,'Out of sequence');
    const step=source.steps[i];
    if (op==='proposal') {
      assert.equal(step.level,b.level);
      assert.equal(signature(b),i?source.steps[i-1].after:source.opening);
      if (typeof step.action==='number') assert(b.availableActionIds.includes(step.action));
      exact(args,'action visible interest prediction rival discriminator');
      const {action,...notes}=args;
      fields(notes,'visible interest prediction rival discriminator');
      assert(Array.isArray(action)&&[1,3].includes(action.length));
      if (action.length===3) assert(action.slice(1).every(Number.isInteger));
      if (typeof action[0]==='number') assert(b.availableActionIds.includes(action[0]));
      else assert(['undo','reset'].includes(action[0]));
      append(op,{author:'Codex',level:b.level,step:n,before:signature(b),trace:traceAt(source,i),...args});
      first=previous;phase='oracle';
      return {phase};
    }
    if (op==='oracle') {
      exact(args,'lines');
      const {lines}=args;
      assert(Array.isArray(lines)&&[0,2].includes(lines.length));
      const {excerpt,...ref}=oracle(lines);
      assert.equal(!!lines.length,ref.available,'Record absence explicitly');
      append(op,{parent:first,...ref});
      reading=previous;phase='revision';
      return {...ref,excerpt};
    }
    if (op==='revision') {
      const {action,contribution,stance,forecast,rule,definition}=args;
      exact(args,'action contribution stance forecast rule'+(definition?' definition':''));
      assert(['supports','limits','opposes','open','absent'].includes(stance));
      assert.equal(stance==='absent',!events.at(-1).available);
      for (const s of [contribution,forecast,rule]) plain(s,'revision');
      assert.deepEqual(action,command(step),'Off-path decision requires a separate fork, never substitute a recorded return');
      if (definition) {
        fields(definition,'world principle second exception');
        assert(!rules.has(rule),'Use a new identifier for a revised law');
      } else assert(rules.has(rule),'Undeclared law');
      append(op,{author:'Codex',parent:first,consultation:reading,...args});
      if (definition) rules.set(rule,definition);
      decision=previous;phase='autoAgree';
      return {phase};
    }
    if (op==='autoAgree') {
      exact(args,'author parent');
      assert.equal(args.author,'Codex');
      assert.equal(args.parent,decision);
      append(op,{...args,scope:events.at(-1).stance==='absent'?['codex']:['codex','oracle']});
      phase='execute';
      return {phase};
    }
    if (op==='execute') {
      exact(args,'agreement');
      assert.equal(args.agreement,previous);
      // Record before execution. A dispatcher failure leaves a pending
      // instruction, never a synthetic success or a second click.
      phase='inFlight';
      const action=command(step);
      const after=await dispatch(request(action));
      assert.equal(signature(after),step.after,'Native return diverged');
      if (step.film) assert.equal(hash(after.frames),step.film);
      last=transition(b,after);
      terminal=last.distinct?{frame:after.frames[last.distinct.image-1],palette:b.palette}:undefined;
      visible={before:b,after,terminal};
      append('observation',{agreement:args.agreement,action,...last});
      b=after;phase='assessment';
      return last;
    }
    if (op==='assessment') {
      fields(args,'verdict observation update');
      assert(['supported','refuted','partial','open'].includes(args.verdict));
      append(op,{author:'Codex',evidence:previous,prediction:decision,...args});
      terminal=undefined;visible=undefined;
      n=last.credit?1:n+1;i++;
      if (i===source.steps.length) {
        assert(b.state==='WIN' && b.levelsCompleted===source.levels);
        phase='synthesis';
      } else phase='proposal';
      return {phase};
    }
    assert.equal(op,'synthesis');
    fields(args,'model principles limits experiments');
    append(op,{author:'Codex',...args});
    phase='closed';closed=true;
    return {phase};
  }
  const report=()=>({head,events:[...events],proof:previous});
  return {run,view,report,get previous(){return previous;},get phase(){return phase;},
    get frames(){return visible;}};
}

// Re-execute each stage. Hash chains protect ordering and accidental edits,
// not authenticity of authorship or the scientific validity of the text.
export async function restore(reader,log) {
  assert.deepEqual(reader.report().head,log.head);
  for (const entry of log.events) {
    const {index,type,proof,previous,...rest}=entry;
    assert.equal(reader.previous,previous);
    const omit={proposal:['author','level','step','before','trace'],revision:['author','parent','consultation'],
      autoAgree:['scope'],assessment:['author','evidence','prediction'],synthesis:['author']};
    let op=type,args=rest;
    if (type==='oracle') args={lines:entry.available?[entry.first,entry.last]:[]};
    else if (type==='observation') {op='execute';args={agreement:entry.agreement};}
    else for(const k of omit[type]??[]) delete args[k];
    await reader.run({op,index,...args});
    assert.equal(reader.previous,proof);
  }
  assert.deepEqual(reader.report(),log);
}
