// A source and its function are independent variables. Work with
// indices local to one episode. A constant response is an explicit
// competitor to a one-to-one mapping until another source distinguishes
// them. Do not reject a model on a missing or ambiguous observation.
import {dictionaries} from './permutation.mjs';
import {distinct,indices} from './collections.mjs';
import {derive,preimage} from './finite-relations.mjs';
import {calibrate,isolate,robust} from './inquiry-methods.mjs';

function preferred(row){
  const max=Math.max(...row);
  return max>0?indices(row.length).filter(i=>row[i]===max):undefined;
}
export function bindingSpace(tables){
  if(!tables.length||!tables[0].length||!tables[0][0].length)return;
  const ids=indices(tables[0].length),roles=indices(tables[0][0].length);
  if(tables.some(tab=>tab.length!==ids.length||tab.some(r=>r.length!==roles.length)))
    throw Error('Incompatible evidence');
  const evidence=[],contested=[];
  const allowed=ids.map(i=>{
    const sets=tables.map(tab=>preferred(tab[i])).filter(Boolean);
    let choices=derive('intersection',roles,{sets});
    if(!choices.length){
      contested.push(i);
      choices=derive('collection',[],{sets});
    }
    if(choices.length===1)evidence.push({input:i,observed:choices[0]});
    return roles.map(r=>choices.includes(r));
  });
  const {answers,truncated}=dictionaries(allowed);
  if(truncated||!answers.length)return;
  const repeated=distinct(evidence.map(t=>t.observed));
  const rival=repeated.length===1?ids.map(()=>repeated[0]):undefined;
  const hypotheses=rival?[...answers,rival]:answers;
  const split=isolate({cases:evidence.map(t=>({factors:[t.input],observed:t.observed}))});
  const supported=split.some(t=>t.changed);
  const displaced=evidence.filter(t=>t.input!==t.observed);
  return {ids,roles,allowed,evidence,contested,answers,hypotheses,supported,displaced,
    unknownConstant:!!rival,decided:supported&&answers.length===1&&!contested.length};
}

const project=(p,i)=>p[i];
export function inquiry(space,{remaining,reserve=0,denied=new Set(),attempts=[],seek}={}){
  if(!space||space.decided)return;
  const {ids,hypotheses,evidence}=space;
  const choices=ids.filter(i=>!denied.has(i)).map(input=>({input,reserve,
    cost:1,attempts:attempts[input]??0,forward:hypotheses.filter(h=>h[input]===seek).length}));
  choices.sort((a,b)=>a.attempts-b.attempts||b.forward-a.forward);
  const result=calibrate({choices,hypotheses,record:evidence,project,remaining});
  const q=result.next;
  if(!q)return;
  const i=q.choice.input;
  return {i,possible:distinct(hypotheses.map(p=>p[i])),n:hypotheses.length,
    worst:q.worst,constant:space.unknownConstant,observed:evidence.length};
}
// One input may be identified even if several unused meanings remain
// unresolved. A more complete later observation can retract this answer.
export function recall(space,intent){
  if(!space?.supported||space.contested.length)return;
  const {known}=preimage(space.ids,true,i=>robust({worlds:space.answers,decide:p=>p[i]===intent}));
  if(known.length!==1)return;
  const input=known[0];
  return {input,eliminated:!space.evidence.some(t=>t.input===input),support:space.evidence.length};
}
