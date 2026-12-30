// Optional adapters for AC/v1. They export conditional statements only.
// Extraction of participants, markings and sealed control interpretations
// stays in the existing AC3 / AC5 readers. No identity fields are consumed.
import {move,unit} from '../../factors/scene.mjs';
import {episode} from './episode.mjs';
import {equal} from './contracts.mjs';

export function insert(frame,bindings){
  const add=Object.entries(bindings).map(([term,value])=>({term,value,
    kind:term.startsWith('model.')?'assumption':'observation'}));
  return frame.revise({add}).issued;
}

export function contactProjection(catalogue,settings={}){
  return function project(pending,command,before){
    if(!pending||!move(command.d))return;
    const {group,holder}=pending;
    const frame=episode(catalogue,{rights:before.rights,fixed:true});
    insert(frame,{
      'team.origins':group.map(t=>t.p),'team.strides':group.map(t=>t.size),
      'team.heading':unit[command.d],'team.holders':[holder.p],
      'model.shared':true,'model.stops':true,'inquiry.affordable':false
    });
    const forecast=frame.predict(['team.projected','inquiry.opportunity'],settings);
    const [path,opportunity]=forecast.answers;
    const diagnostics={status:path.status,opportunity:opportunity.value,
      opportunityStatus:opportunity.status,assumptions:['model.shared','model.stops'],
      called:forecast.calls.map(c=>c.id),cost:forecast.cost};
    if(path.status!=='found')return {diagnostics};
    return {items:path.value.map((p,i)=>({expected:p,color:group[i].now})),diagnostics};
  };
}

// Use a private set of facts for each invocation without granting any right
// to act. This convenience adapter is for roles, never an effect or a guard.
export function applyReading(catalogue,id,args,rights,settings={}){
  const rule=catalogue.find('id',id)[0];
  if(!rule||args.length!==rule.inputs.length)throw Error('Reading signature');
  const frame=episode(catalogue,{rights,fixed:true});
  insert(frame,Object.fromEntries(rule.inputs.map((k,i)=>[k,args[i]])));
  const {answers:[answer],cost,calls}=frame.ask(rule.output,settings);
  return {...answer,cost,calls:calls.map(x=>x.id)};
}

// Columns correspond to already supported edges under the given reading.
// Every such edge extends to at least one complete binding. Thus distinct
// possible values for a receiver are a genuine observable contrast. They
// do not license arbitrary joint combinations of the marginal values.
export function measurable(catalogue,reading,rights,limit){
  const predictions=reading.predictions;
  if(!predictions?.length)return;
  const keys=[],values=[];
  for(const {vectors} of predictions)for(const [i,row] of vectors.entries()){
    for(const v of row){keys.push(i);values.push(v)}
  }
  if(keys.length>4096)return {status:'budget',branches:0};
  const result=applyReading(catalogue,'reasoning.abduction.latent',[keys,values],rights,{limit});
  return {status:result.status,branches:result.cost.branches,
    contrast:result.status==='found'?result.value>1:undefined,
    possibleValues:result.value,called:result.calls};
}

// Independent audit on an already judged observation. No second prediction
// can be submitted here. All supported domains in this diagnostic have <=12 rows.
export function auditAssignments(catalogue,reading,observed,rights){
  const individual=[],joint=[];
  let branches=0;
  for(const {index,roles,vectors} of reading.predictions){
    if(roles.length>12||roles.length!==observed.length||roles.some(r=>r.length>12))
      throw Error('Outside assignment diagnostic');
    const ok=roles.map((q,i)=>q.filter((x,j)=>vectors[i][j]===observed[i]));
    if(ok.every(r=>r.length))individual.push(index);
    const test=applyReading(catalogue,'reasoning.constraints.inject',[ok],rights,{limit:32-branches});
    branches+=test.cost.branches;
    if(test.status==='budget')return {status:'budget',branches};
    if(test.status==='found')joint.push(index);
    else if(test.status!=='inapplicable')throw Error('Uninterpretable matching result');
  }
  return {status:'found',branches,individual,joint};
}

const view=({rows,menu,state})=>JSON.stringify([rows,menu,state]);
const eventKey=c=>JSON.stringify([c.d,c.p??null]);
const append=(m,k,value)=>{
  if(!m.has(k))m.set(k,[]);
  m.get(k).push(value);
};

// A repeated public precondition may depend on an invisible preparation.
// Separate memories are scoped to uninterrupted episodes. No prediction is
// emitted from an unobserved context or from contradictory past outcomes.
export function historyReader(catalogue){
  let ids=new Map(),memory=new Map(),silences=0,active;
  const identify=key=>{
    if(!ids.has(key))ids.set(key,ids.size);
    return ids.get(key);
  };
  function choose(before,chosen){
    if(active||before.phase!=='before'||chosen.phase!=='chosen'||before.id!==chosen.id)
      throw Error('Out of phase');
    const {rights,observation}=before,{command}=chosen;
    if(!rights.observe||!rights.predict||rights.propose||rights.act)throw Error('Not AC/v1');
    const snapshot=view(observation),k=identify(snapshot)+':'+eventKey(command);
    const data=memory.get(k)??[],history=data.filter(x=>x.n===silences);
    const direct=rows=>!rows.length?undefined:rows.every(r=>r.y===rows[0].y)?rows[0].y:undefined;
    const stats={branches:0,called:[]};
    function predict(rows){
      if(!rows.length)return {status:'unseen'};
      // Two possible response labels. The response for one repeated context
      // is usable only if there is exactly one observed image-change class.
      const labels=[...new Set(rows.map(x=>x.y))];
      const q=applyReading(catalogue,'reasoning.deduction.unique',
        [labels.map(x=>[0,x]),[0]],rights,{limit:32-stats.branches});
      stats.branches+=q.cost.branches;
      stats.called.push(...q.calls);
      if(q.status!=='found')return {status:q.status};
      return q.value?{status:'found',value:labels[0]}:{status:'ambiguous'};
    }
    const host=command.host!=null;
    active={id:before.id,host,k,snapshot,n:silences};
    if(host)return {host:true,stats};
    return {plain:predict(data),context:predict(history),control:direct(data),matched:direct(history),
      n:silences,stats};
  }
  function observe(after){
    if(!active||after.phase!=='after'||active.id!==after.id)throw Error('Unmatched observation');
    const {host,k,snapshot,n}=active;
    active=undefined;
    const changed=Number(snapshot!==view(after.observation));
    const boundary=host||after.credit||after.observation.state!=='NOT_FINISHED';
    if(boundary){ids=new Map();memory=new Map();silences=0}
    else{
      append(memory,k,{n,y:changed});
      silences=changed?0:n+1;
    }
    return {changed,boundary,utility:'unknown',commitment:'unknown'};
  }
  return {choose,observe};
}
