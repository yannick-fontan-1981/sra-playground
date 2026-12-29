// Replay only existing public fork measurements from admitted trajectories.
// At least three alternatives need a recorded, non-terminal public outcome.
// The fourth key remains in the menu. An absent answer returns no evidence.
// The requested role is the original direction. The external relabelling
// stays in the examiner: the solver sees only effects of the keys it asks for.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {experiments} from './control-contrasts-audit.mjs';
import {contrastInputs} from '../../src/gsa/factors/role-controls.mjs';
import {identifyControls} from '../../src/gsa/factors/control-contrast.mjs';
import {directions} from '../../src/gsa/factors/control-alphabet.mjs';

const permutations=x=>x.length?x.flatMap(v=>permutations(x.filter(w=>w!==v)).map(p=>[v,...p])):[[]];
const symbols=permutations(directions);
const variants=['complete','early','active'];
const sum=()=>({asked:0,answered:0,correct:0,wrong:0,abstain:0,equal:0,earlier:0,later:0,
  differences:0,wrongRecovered:0,newErrors:0,added:0,dropped:0,cost:0});
function result(records,target){
  const {direct,implied,ambiguous}=identifyControls(records,['pose']);
  if(ambiguous)return;
  for(const [key,d]of direct)if(d===target)return key;
  if(implied?.[1]===target)return implied[0];
}
// Inputs are requested sequentially. A repeated origin is obtained before
// every other press. Count the price of the last return as well.
export function interview(target,ask,arm){
  const available=directions.filter(k=>k!==target),records=[{control:target,effects:ask(target)}];
  for(;;){
    const key=result(records,target);
    if(!available.length||arm!=='complete'&&key!=null)return {key,n:records.length};
    let control=available[0];
    if(arm==='active'){
      const q=contrastInputs(records,target,available,2*available.length,0);
      if(!q.next)return {key,n:records.length};
      control=q.next.choice;assert(available.includes(control));
    }
    available.splice(available.indexOf(control),1);
    records.push({control,effects:ask(control)});
  }
}
function annotate(m,x,prior,truth){
  m.asked+=x.n;m.cost+=2*x.n;
  if(x.key==null)m.abstain++;
  else{m.answered++;m[x.key===truth?'correct':'wrong']++}
  if(!prior)return;
  m[x.n===prior.n?'equal':x.n<prior.n?'earlier':'later']++;
  m.differences+=+(prior.key!==x.key);
  m.added+=+(prior.key!==truth&&x.key===truth);
  m.dropped+=+(prior.key===truth&&x.key!==truth);
  m.wrongRecovered+=+(prior.key!=null&&prior.key!==truth&&x.key===truth);
  m.newErrors+=+(x.key!=null&&x.key!==truth&&prior.key===truth);
}
export function evaluate(inputs){
  const study={};
  for(const place of ['all','familiar','changed'])study[place]=Object.fromEntries(variants.map(k=>[k,sum()]));
  let contexts=0,universes=0,experiences=0,completeRows=0;
  const samples=new Map();
  for(const item of inputs){
    let used=false;
    for(const {data,complete}of experiments(item)){
      if(!complete||data.length<3)continue;
      completeRows+=+(data.length===4);
      const seek=data[0].d;
      used=true;contexts++;
      const effects=new Map(data.map(({d,effects})=>[d,new Map([...effects].filter(([k])=>k.startsWith('pose/')))]));
      for(const mapping of symbols){
        const truth=mapping.indexOf(seek)+1;
        const ask=k=>effects.get(mapping[k-1])??new Map();
        // Coalesce isomorphic rehearsal tasks only for timing. The
        // public record can name objects arbitrarily at the same origin.
        const names=new Map();
        const fingerprint=JSON.stringify([seek,directions.map(k=>[...ask(k)].map(([q,d])=>{
          if(!names.has(q))names.set(q,names.size);
          return [names.get(q),d];
        }))]);
        if(!samples.has(fingerprint))samples.set(fingerprint,
          Object.fromEntries(variants.map(k=>[k,interview(seek,ask,k)])));
        const outcomes=samples.get(fingerprint);
        for(const place of ['all',seek===truth?'familiar':'changed']){
          for(const k of variants)annotate(study[place][k],outcomes[k],
            k==='complete'?undefined:outcomes[k==='early'?'complete':'early'],truth);
        }
        experiences++;
      }
    }
    universes+=+used;
  }
  for(const m of Object.values(study.all)){
    assert.equal(m.correct+m.wrong+m.abstain,experiences);
    assert(m.asked<=4*experiences);
  }
  assert(contexts>0);assert.equal(experiences,contexts*24);
  return {scope:'Four-key development contexts with at least three nonterminal answers. Absent responses censored. Repeated states under 24 permutations. Cost is a two-gesture convention per reading, not paid gameplay.',
    input:digest(inputs.map(t=>t.trace.proof)),contexts,completeRows,universes,experiences,patterns:samples.size,study};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=evaluate(approved());
  assert.equal(r.input,read(evidence+'U381a-controls.json').input);
  const file=evidence+'U382d-experiments.json';
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
  console.log(JSON.stringify([r.contexts,r.universes,r.experiences,r.patterns]));console.log(JSON.stringify(r.study.all));
}
