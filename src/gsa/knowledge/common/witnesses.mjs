// A candidate alignment links observations with an origin, attributes,
// a reference value and an affected place. No action, task or assigned
// answer enters this induction. Distinct origins, not repeated pixels
// from a single example, must support each equivalence class.
import {directAccount} from '../atlas/direct.mjs';
import {attainable} from './attainable.mjs';

function stable(group,answer){
  const byOrigin=Map.groupBy(group,t=>t.origin);
  if(byOrigin.size<2)return false;
  const masses=new Map();
  for(const {y}of group)masses.set(y,(masses.get(y)??0)+1);
  // Leave out each whole origin, even if it appears at several sites.
  for(const holdout of byOrigin.values()){
    const rest=new Map(masses);
    for(const {y}of holdout)rest.set(y,rest.get(y)-1);
    const support=rest.get(answer);
    if(!support)return false;
    for(const [y,n]of rest)if(y!==answer&&n>=support)return false;
  }
  return true;
}
const signature=t=>JSON.stringify(t);
function select(groups,terms,statistics,controls){
  const pieces=[];
  for(const [id,group]of groups){
    const row=terms.get(id);
    if(!row||!controls.pooled&&!stable(group,row[1]))return;
    pieces.push({value:group[0].key,answer:row[1],lead:row[2]});
  }
  if(new Set(pieces.map(t=>t.answer)).size<2)return;
  const examples=[...groups.values()].flat();
  const common=Math.max(...[...new Set(examples.map(t=>t.y))].map(v=>examples.filter(x=>x.y===v).length));
  const lookup=new Map(pieces.map(t=>[t.value,t.answer]));
  const correct=examples.filter(t=>lookup.get(t.key)===t.y).length;
  const wrong=examples.length-correct;
  const gain=correct-common-(pieces.length-1);
  if(gain<=0)return;
  statistics.qualified++;
  return {gain,correct,wrong,common,pieces:pieces.sort((a,b)=>a.value-b.value)};
}
export function bind(rows,rule,domain,n){
  const table=new Map(rule.pieces.map(p=>[p.value,p.answer]));
  const allowed=Array(n).fill(null);
  const observed=new Set();
  for(const t of rows){
    const index=t.features[rule.attribute];
    if(!table.has(index))return;
    observed.add(index);
    const y=table.get(index);
    const permitted=(allowed[t.at]??domain).filter(v=>
      rule.relative?Number(v===t.reference)===y:v===y);
    // Different observations of the same place are simultaneous.
    if(!permitted.length)return;
    allowed[t.at]=permitted;
  }
  if(observed.size!==table.size)return;
  return allowed;
}
export function formGroups(alignments,values,domain,cost,controls={}){
  const q=cost.q??directAccount({limit:cost.available});
  const query=q.lookup('majorityTable:rows',['examples:seq','outcomes:seq']);
  const log={aligned:0,considered:0,qualified:0,coherent:0,evidence:0};
  const proposals=[],pending=[];
  if(!query)return {log,reason:'unavailable-comparison'};
  for(const {relation,rows}of alignments){
    const origins=new Set(rows.map(t=>t.origin)).size;
    if(rows.length<4||origins<2)continue;
    const variants=[];
    const features=rows[0].features.length;
    for(let attribute=0;attribute<features;attribute++){
      if(attribute===0&&controls.noToken)continue;
      const size=new Set(rows.map(t=>t.features[attribute])).size;
      if(size<2||size*2>rows.length)continue;
      for(const relative of [true,false]){
        if(relative?controls.absolute:controls.relative)continue;
        variants.push({attribute,relative});
      }
    }
    if(!variants.length)continue;
    // Charge both the candidate relation and the held-out comparisons.
    const n=variants.length*rows.length;
    const edges=n*(4+2*origins+domain.length);
    if(n>512||cost.available<5||!cost.assess(1,edges)||!cost.test(n))
      return {log,reason:'grouping-limit'};
    log.aligned++;log.considered+=variants.length;log.evidence+=n;
    const keys=[],answers=[];
    let serial=0;
    for(const v of variants){
      const samples=rows.map(t=>({origin:t.origin,key:t.features[v.attribute],
        y:v.relative?Number(values[t.at]===t.reference):values[t.at]}));
      v.groups=new Map();
      for(const values of Map.groupBy(samples,t=>t.key).values()){
        for(const {y}of values){keys.push(serial);answers.push(y)}
        v.groups.set(serial++,values);
      }
    }
    const [examples,outcomes]=query.inputs;
    const output=q.ask(query.output,{[examples]:keys,[outcomes]:answers},'conditional-correspondence');
    if(!output.value)return {log,reason:'no-comparison'};
    const terms=new Map(output.value.map(t=>[t[0],t]));
    for(const {attribute,relative,groups}of variants){
      const fit=select(groups,terms,log,controls);
      if(!fit)continue;
      const law={relation,attribute,relative,...fit};
      if(controls.deferred){pending.push({law,rows});continue}
      const targets=bind(rows,law,domain,values.length);
      if(targets)proposals.push({law,targets});
    }
  }
  if(controls.deferred){
    const choice=attainable(pending,{cost,reserve:3,exhaustive:!!controls.allGrades,
      grade:t=>t.law.gain,
      charge:t=>values.length+t.law.pieces.length+t.rows.length*(1+domain.length),
      realize:t=>bind(t.rows,t.law,domain,values.length)
    });
    log.activation=choice.stats;
    if(choice.cut)return {log,reason:'hypothesis-limit'};
    for(const {entry,value}of choice.admitted)proposals.push({law:entry.law,targets:value});
    log.coherent=choice.stats.complete;
  }else{
    log.coherent=proposals.length;
    if(proposals.length>cost.available-3||!cost.assess(proposals.length))
      return {log,reason:'hypothesis-limit'};
  }
  if(!proposals.length)return {log,reason:'no-transportable-relation'};
  const gain=Math.max(...proposals.map(t=>t.law.gain));
  const best=proposals.filter(t=>t.law.gain===gain);
  if(new Set(best.map(t=>signature(t.targets))).size>1)return {log,reason:'ambiguous-target'};
  return {log,targets:best[0].targets,rules:best.map(t=>t.law)};
}
