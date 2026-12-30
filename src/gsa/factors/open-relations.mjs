// A partial relation can be queried by any of its arguments. A missing
// reading is censored. An empty but observed support is a real response.
import {encoded,sameEncoding as same} from './collections.mjs';
import {distinguish,reconsider} from './contrast-experiments.mjs';

const open=v=>v==null;
export function relationTable(inputs,rules,apply){
  if(!inputs.length||!rules.length)throw Error('An initial condition is needed');
  const rows=inputs.map(x=>rules.map(rule=>apply(x,rule)??null));
  const read=(x,h)=>rows[x]?.[h];
  const witnesses=new Map(),unresolved=[];
  for(const [i,row]of rows.entries())for(const [j,y]of row.entries()){
    if(open(y)){unresolved.push([i,j]);continue}
    const id=encoded(y);
    if(!witnesses.has(id))witnesses.set(id,{effect:y,locations:[]});
    witnesses.get(id).locations.push([i,j]);
  }
  function solve({input,rule,effect}={}){
    const agree=([i,j])=>(input==null||i===input)&&(rule==null||j===rule);
    const accepted=effect==null?[...witnesses.values()]:[witnesses.get(encoded(effect))].filter(Boolean);
    const known=accepted.flatMap(r=>r.locations.filter(agree));
    return {known,unresolved:unresolved.filter(agree)};
  }
  return {rows,inputs,rules,read,witnesses,solve};
}
// The reference operation does not decide between these accounts.
// Keep only experiments distinguishable under both hypotheses.
// The declared procedure is independent of the hidden outcome.
export function question(table,method,j,options={}){
  const {inputs,read}=table;
  const base=read(0,0);
  if(open(base)||!same(base,read(0,j)))return;
  const choices=inputs.map((_,i)=>({i,before:read(i,0),after:read(i,j),
    cost:options.cost?.(i)??1,available:options.available?.(i)??true}));
  const informative=choices.filter(t=>!open(t.before)&&!open(t.after)&&!same(t.before,t.after));
  if(!informative.length)return {status:'unseparated'};
  const available=informative.filter(t=>t.available);
  if(!available.length)return {status:'unavailable'};
  const test=distinguish(method,choices,options);
  if(!test)return {status:'abstained'};
  if(!available.includes(test))throw Error('Uninformative experiment');
  return {status:'asked',i:test.i,before:test.before,after:test.after};
}
export function checkQuestion(q,effect){
  if(q?.status!=='asked'||open(effect))return 'unknown';
  return reconsider(q,effect);
}
// A new vector can just recombine old individual facts. Compare also
// individual memberships, cardinalities or values per ordered slot.
export function facts(value,asSet=false){
  if(open(value))return [];
  if(asSet)return ['size/'+value.length,...value.map(x=>'member/'+x)];
  return ['size/'+value.length,...value.map((x,i)=>'slot/'+i+'/'+x)];
}
export function cross(table,asSet=false){
  const {rows}=table;
  const independent=new Map(),joint=new Map(),interactions=[];
  let openCells=0,checked=0,possible=0;
  for(const [i,row]of rows.entries())for(const [j,y]of row.entries()){
    if(open(y))openCells++;
    if(!i||!j){
      if(!open(y))independent.set(encoded(y),y);
      continue;
    }
    possible++;
    const baseline=rows[0][0],input=row[0],rule=rows[0][j];
    if([y,input,baseline,rule].some(open))continue;
    checked++;
    if(same(input,y)||same(rule,y))continue;
    const key=encoded(y);
    joint.set(key,y);
    const atoms=facts(y,asSet);
    const rivals=new Set([baseline,input,rule].flatMap(v=>facts(v,asSet)));
    const unanticipated=atoms.filter(k=>!rivals.has(k));
    interactions.push({i,j,effect:y,unanticipated,silent:same(input,baseline)&&same(rule,baseline)});
  }
  return {openCells,possible,checked,independent,joint,interactions};
}
