import {subject} from './pulse-subject.mjs';
import {initial,credit,advance,render,translate,panels} from './pulse-world.mjs';
import {digest} from './pulse-draw.mjs';
import {exact} from './pulse-limits.mjs';
import {featuresAt} from '../../src/gsa/knowledge/atlas/quantity-links.mjs';
import {permits} from '../../src/gsa/knowledge/atlas/condition-induction.mjs';

export function archive(){
  const rows=new Map();
  // Keep serialized strings in the bank. Future mutations of the learner,
  // its journal or the environment cannot change a previously sealed entry.
  function stamp(value){
    const id=digest(value);
    if(!rows.has(id))rows.set(id,JSON.stringify(value));
    return id;
  }
  function read(id){
    const value=JSON.parse(rows.get(id));
    if(digest(value)!==id)throw Error('Broken seal');
    return value;
  }
  return {stamp,read,rows};
}

function testsBefore(evidence,expect){
  if(!evidence?.issued||evidence.issued.act<0||!expect?.length)return;
  const {proof,issued}=evidence;
  const {facts}=proof;
  const inputs=featuresAt(facts,facts.reading,issued.act);
  return {inputs,expect:expect.map(t=>permits(t,inputs))};
}
function contact(style,i){
  const [x,y,r,s]=panels(style)[i];
  return {d:6,p:[(x+r)/2,(y+s)/2]};
}

function pilotCost(actor,cost,fn){
  const cpu=process.cpuUsage();
  try{return fn(actor)}
  finally{
    const use=process.cpuUsage(cpu);
    cost.us+=use.user+use.system;
  }
}

// Study and target instances are separate. A challenge may carry
// examiner predictions frozen before that challenge, outside the actor.
// A predetermined intervention is allowed only for the development probe.
export function attempt({world:w,style,name,memory,expect,bank,table,force,random}){
  const times=[],steps=[],commands=[],cost={us:0};
  const actor=pilotCost(null,cost,()=>subject(name,memory));
  const ask=fn=>pilotCost(actor,cost,fn);
  let state=initial(w),frame=render(w,state,style),won=false,firstLoss=null,stop;
  if(credit(w,state))throw Error('Already credited');
  for(let at=0;at<w.budget;at++){
    const remaining=w.budget-at,menu=[5,6],input={frame,menu,remaining};
    const before=digest(frame);
    const choice=ask(a=>a.consider(input));
    let command=choice.command;
    if(choice.draw){
      const j=parseInt(digest([random,at]).slice(0,12),16)%choice.draw.length;
      command=choice.draw[j];
    }
    const assigned=at===0&&force!=null;
    if(assigned)command=contact(style,force);
    if(command)ask(a=>a.commit({command}));
    const prior=actor.evidence();
    const pre=bank.stamp({at,before,remaining,menu,choice,command,assigned,prior,
      challenge:testsBefore(prior,expect)});
    if(before!==digest(frame)||menu.join()!=='5,6')throw Error('Observation was mutated');
    if(!command){
      stop=choice.reason??'no-command';
      steps.push({pre});
      times.push(actor.cost());
      break;
    }
    commands.push(command);
    const action=translate(style,command);
    const prev=state;
    state=advance(w,state,action);
    won=credit(w,state);
    frame=won?null:render(w,state,style);
    const observed=won?null:digest(frame);
    const review=ask(a=>a.receive({frame,credit:won}));
    const post=bank.stamp({at,credit:won,observed,review});
    const t=actor.cost();
    if(t.branches>32||t.used?.search>60000||t.used?.edges>300000)
      throw Error('Over budget');
    times.push(t);
    const proof={pre,post};
    if(table){
      const start=table.nodes.get(exact(prev)),next=table.nodes.get(exact(state));
      if(start.edges[action+1]!==next)throw Error('Graph disagrees with command');
      const min=v=>Number.isFinite(v.distance)?v.distance:null;
      proof.distance=[min(start),min(next)];
      if(firstLoss===null&&start.distance<=remaining&&next.distance>=remaining)firstLoss=at;
    }
    steps.push(proof);
    if(won)break;
  }
  const frozen=steps.map(s=>[s.pre,s.post??null]);
  return {steps,won,firstLoss,stop:stop??(won?'credit':'budget'),commands:commands.length,
    transcript:digest(frozen),trajectory:digest(commands),cost,times,
    ...(name==='induce'?{samples:actor.samples()}:{})};
}

export function replay(w,style,run,bank){
  let s=initial(w),done=false;
  const actions=[];
  for(const [i,item]of run.steps.entries()){
    const before=bank.read(item.pre);
    if(done||before.at!==i||before.remaining!==w.budget-i||before.before!==digest(render(w,s,style)))
      throw Error('Opening check failed');
    if(!before.command){
      if(item.post||i!==run.steps.length-1)throw Error('Unissued command');
      break;
    }
    actions.push(before.command);
    s=advance(w,s,translate(style,before.command));
    done=credit(w,s);
    const after=bank.read(item.post);
    if(after.credit!==done||after.at!==i||after.observed!==(done?null:digest(render(w,s,style))))
      throw Error('Event check failed');
  }
  if(done!==run.won||actions.length!==run.commands||digest(actions)!==run.trajectory||
    digest(run.steps.map(s=>[s.pre,s.post??null]))!==run.transcript)throw Error('Broken trajectory');
  return actions.length;
}
