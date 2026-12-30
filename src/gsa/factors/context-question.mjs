// Within one parent, an observation is useful only if its possible
// answers lead to different choices. Compare typed public consequences.
// A projection that offers no opinion never votes against a proposal.
import {valueOfTests} from './decision-value.mjs';
import {subsets} from './context-lenses.mjs';

export const questionFields='menus multiple groups ambiguous equivalent families opinions conflict divided opposing separated distinct positive candidates offered issued resolved invisible undetermined interrupted supported refuted';
export const questionCounts=()=>Object.fromEntries(questionFields.split(' ').map(k=>[k,0]));
const truth=t=>t==null||t.probability===.5?null:t.probability>.5;
const channels=['finish','related','local'];

export function contrastRows(rows,choices,remaining,reserve=1){
  return valueOfTests({hypotheses:rows,targets:[choices],probes:choices,
    observe:(r,c)=>r[c.local],achieves:(r,c)=>r[c.local],remaining,reserve});
}
export function assessQuestion(ledger,group,counters,remaining,reserve=1,explain=false){
  counters.families++;
  const matrix=subsets.map(()=>[]);
  let conflict=false;
  const choices=group.map(({claim,channel,at,index,budget},local)=>{
    const {list}=ledger.opinions(claim.path,channel);
    const answers=new Set();
    for(const t of list){
      const v=truth(t);
      if(v==null)continue;
      counters.opinions++;
      matrix[t.k][local]=v;answers.add(v);
    }
    if(answers.size>1){conflict=true;counters.divided++}
    return {...budget,at,index,local};
  });
  if(!conflict)return;
  counters.conflict++;
  // The same mask must describe all options in the comparison.
  const rows=matrix.map(t=>choices.map(c=>t[c.local]??null))
    .filter(t=>t.some(v=>v!=null));
  if(rows.length<2)return;
  let reversed=false;
  for(const v of rows)for(const w of rows){
    if(v.some((a,i)=>a===true&&w[i]===false)&&v.some((a,i)=>a===false&&w[i]===true)){
      reversed=true;break;
    }
  }
  if(!reversed)return;
  counters.opposing++;
  const r=contrastRows(rows,choices,remaining,reserve);
  counters.distinct+=r.classes;
  if(!r.best)return;
  counters.separated++;
  const {probe,gain,cost,absent,outcomes}=r.best;
  const {channel,claim}=group[probe.local];
  const votes=new Set(rows.map(v=>v[probe.local]));
  const alternatives=choices.map(t=>t.at);
  const weight=ledger.expect(claim.path,channel)?.probability;
  return {at:probe.at,index:probe.index,channel,branch:claim.path,
    alternatives,cost,absent,outcomes,gain,classes:r.classes,competing:votes.size,
    expected:weight,value:r.best.value/r.classes,...explain&&{group,rows}};
}
export function askContext(ledger,menu,counters,remaining=Infinity,reserve=1,explain=false){
  counters.menus++;
  if(menu.length<2)return;
  counters.multiple++;
  const parents=new Map();
  for(const [at,{claims,budget}]of menu.entries())for(const [index,claim]of claims.entries()){
    const key=claim.path.slice(0,5).join('/');
    if(!parents.has(key))parents.set(key,new Map());
    const group=parents.get(key);
    // Require an unambiguous link to the measured object.
    if(group.has(at)){group.set(at,null);counters.ambiguous++}
    else group.set(at,{claim,at,index,budget});
  }
  let best;
  for(const group of parents.values()){
    const entries=[...group.values()].filter(Boolean);
    if(entries.length<2)continue;
    counters.groups++;
    if(new Set(entries.map(t=>t.claim.path.join('/'))).size<2){counters.equivalent++;continue}
    for(const channel of channels){
      const family=entries.filter(t=>channel!=='related'||t.claim.other?.length).map(t=>({...t,channel}));
      if(family.length<2)continue;
      const test=assessQuestion(ledger,family,counters,remaining,reserve,explain);
      if(!test)continue;
      counters.candidates++;
      if(!best||test.value>best.value)best=test;
    }
  }
  if(best){counters.positive++;if(best.at)counters.offered++}
  return best;
}
export function checkQuestion(test,choice,measures,counters){
  if(!test)return;
  if(test.at!==choice){counters.interrupted++;return}
  counters.issued++;
  const measured=measures?.[test.index]?.[test.channel];
  if(measured==null){counters.invisible++;return}
  counters.resolved++;
  if(test.expected==null||test.expected===.5)counters.undetermined++;
  else counters[measured===(test.expected>.5)?'supported':'refuted']++;
  return measured;
}
