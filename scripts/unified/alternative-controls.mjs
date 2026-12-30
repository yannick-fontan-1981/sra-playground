// Examiner for action-dependence and hypothesis-dependence. Rearrange
// only the binding, never the menu or the actual response.
import assert from 'node:assert/strict';
import {digest,read,save,sum,evidence} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {split} from './separate-probe.mjs';
import {repertoire,answer,capable,proposeQuestions,interpret} from '../../src/gsa/factors/transfer-questions.mjs';
import {retainedPredictions,positiveChoices,readOptions} from '../../src/gsa/factors/remaining-options.mjs';

const size=a=>{let n=0;while(a){n++;a&=a-1}return n};
const all=n=>((1<<n)-1)<<1;
export function rotate(mask,n,i){
  if(mask===1)return 1;
  const free=mask>>>1;
  return ((free<<i|free>>>(n-i))&((1<<n)-1))<<1;
}
export function controls(q,expected,seen,n){
  const ordinary=interpret(q,expected,seen),{masks}=q;
  const retain=retainedPredictions(expected,seen,q.need);
  const best=readOptions(masks,retain);
  assert.equal(ordinary.combined,best.best);
  const positive=positiveChoices(masks);
  assert(positive.length);
  const present=seen.facts.has(q.need);
  const turns=n===1?[masks]:Array.from({length:n-1},(_,i)=>masks.map(t=>rotate(t,n,i+1)));
  const swaps=Array.from({length:masks.length-1},(_,i)=>masks.map((_,j)=>masks[(j+i+1)%masks.length]));
  const turn=turns.map(a=>readOptions(a,retain)),swap=swaps.map(a=>readOptions(a,retain));
  const uniform=Array.from({length:n},(_,i)=>1<<(i+1));
  return {present,unknown:ordinary.unknown,memory:retain.length,total:masks.length,
    results:{prior:[q.prior],positive:positive.slice(0,1),ties:positive,uniform,
      copy:present?uniform:[1],copyBest:present?positive.slice(0,1):[1],
      revision:[best.best],forced:best.positive.slice(0,1),fair:best.positive,
      rotated:turn.map(t=>t.best),rotatedPositive:turn.map(t=>t.positive[0]),
      swapped:swap.map(t=>t.best),swappedPositive:swap.map(t=>t.positive[0])}};
}
function zero(){return {n:0,yes:0,unanticipated:0,positiveGains:0,positiveLosses:0,means:{},absence:{}}}
export function accumulate(z,r,truth){
  z.n++;z.yes+=+(truth!==1);z.unanticipated+=+r.unknown;
  const test=x=>+!!(truth&x);
  const delta=test(r.results.forced[0])-test(r.results.positive[0]);
  if(delta>0)z.positiveGains++;if(delta<0)z.positiveLosses++;
  for(const [name,v]of Object.entries(r.results)){
    if(!v.length)continue;
    const score=sum(v,test)/v.length;
    const key=truth===1?'absence':'means';z[key][name]=(z[key][name]??0)+score;
  }
}
function empty(){return {sets:0,expected:0,available:0,missing:0,distinct:0,missingDistinct:0,common:0,
  right:0,groups:{},byNeed:{}}}
function study(question,hidden,channels,out){
  const {plan,moves,probes}=question;
  const actual=moves.map(j=>hidden[j]),real=new Set(actual.flat()),predicted=new Set(plan.questions.map(q=>q.need));
  out.sets++;out.expected+=predicted.size;out.available+=real.size;
  for(const k of real){
    const variable=capable(actual,k)!==all(actual.length);
    if(variable)out.distinct++;
    if(!predicted.has(k)){out.missing++;if(variable)out.missingDistinct++}
  }
  for(const q of plan.questions){
    if(q.immediate){out.common++;out.right+=+!!(q.immediate&capable(actual,q.need));continue}
    const j=q.indices.decision,k=probes[j];
    const r=controls(q,plan.expected[j],answer(hidden[k]),moves.length);
    const truth=capable(actual,q.need);
    const category=truth===1?'none':truth===all(moves.length)?'all':'some';
    const qtype=moves.every(i=>channels[i]===channels[k])?'same':moves.every(i=>channels[i]!==channels[k])?'different':'mixed';
    const categories=['every',category,r.present?'seen':'unseen',category+(r.present?'-seen':'-unseen'),
      category+'-'+qtype,qtype,category+(r.unknown?'-surprise':'-anticipated')];
    for(const name of categories)accumulate(out.groups[name]??=zero(),r,truth);
    if(category==='some')accumulate(out.byNeed[q.need]??=zero(),r,truth);
  }
}
export function audit(data,identities){
  const {sets}=exclusions(identities),records=[];
  for(const excluded of new Set(sets.values())){
    const test=data.filter(w=>excluded.has(w.code)),train=data.filter(w=>!excluded.has(w.code));
    const find=repertoire(train.map(w=>w.items.map(({survey,effects})=>({survey,effects}))));
    for(const {code,items}of test){
      const out=empty();
      for(const {survey,effects}of items){
        if(survey.choices.length<2)continue;
        const rows=find(survey).map(t=>t.effects);
        if(rows.length<2)continue;
        for(const group of split(survey.choices.length,true)){
          const plan=proposeQuestions(rows,group);
          study({plan,...group},effects,survey.choices.map(t=>t.channel),out);
        }
      }
      records.push({code,...out});
    }
  }
  return records;
}
function merge(rows){
  const r=zero();
  for(const t of rows)for(const key in r){
    if(typeof r[key]==='number')r[key]+=t[key];
    else for(const [name,v]of Object.entries(t[key]))r[key][name]=(r[key][name]??0)+v;
  }
  const right=(t,k)=>(t.means[k]??0)+(t.absence[k]??0);
  function compare(b,c){
    const delta=rows.map(t=>right(t,b)-right(t,c)),net=sum(delta);
    return {net,withoutBest:net-Math.max(...delta,0),
      better:delta.filter(t=>t>1e-6).length,worse:delta.filter(t=>t< -1e-6).length,
      mean:sum(delta.map((v,i)=>v/rows[i].n))/rows.length};
  }
  r.vsPrior=compare('revision','prior');r.vsCopy=compare('revision','copyBest');
  r.vsPositive=compare('forced','positive');r.withTies=compare('fair','ties');
  r.vsUniform=compare('forced','uniform');r.vsRotated=compare('forced','rotatedPositive');
  r.vsShifted=compare('forced','swappedPositive');
  return r;
}
export function aggregate(records){
  const out=empty();
  for(const k in out)if(typeof out[k]==='number')out[k]=sum(records,t=>t[k]);
  for(const which of ['groups','byNeed']){
    const keys=[...new Set(records.flatMap(t=>Object.keys(t[which])))].sort();
    for(const k of keys)out[which][k]=merge(records.map(t=>t[which][k]).filter(Boolean));
  }
  return out;
}
export function main(){
  const protocol=digest(read(evidence+'U528a-protocol.json'));
  const {data,summary:q}=read(evidence+'U526b-repertoire.json.gz');
  assert.equal(q.proof,digest(data));
  const prior=read(evidence+'U526c-decisions.json'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(prior.parent,q.proof);assert.equal(prior.exclusions,digest(identities));
  const records=audit(data,identities),summary={protocol,parent:prior.proof,proof:digest(records),...aggregate(records)};
  const base=prior.settings[24].half,x=base.all.decision,z=summary.groups.every;
  assert.equal(base.cases,summary.sets);assert.equal(base.n,summary.expected);
  assert.equal(z.n,base.trials);assert.equal(z.means.revision,x.counts.combined[0]);
  assert.equal(z.absence.revision,x.counts.combined[1]);
  assert.equal(z.positiveGains-z.positiveLosses,z.vsPositive.net);
  for(const [k,t]of Object.entries(summary.groups))
    console.log(k,t.n,t.yes,t.vsPrior.net,t.vsCopy.net,t.vsPositive.net,t.vsUniform.net.toFixed(2),t.vsShifted.net.toFixed(2));
  if(process.argv.includes('--save')){
    save(evidence+'U528b-choices.json.gz',{records,summary});save(evidence+'U528b-choices.json',summary);
  }
}
if(import.meta.main)main();
