// Controlled, prequential comparison on public effects. The model gets
// exactly one representation at one time, never the counterfactual arms,
// observations from another game, the benchmark frequency or the answer.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {development} from './situated-study.mjs';
import {EffectInquiry} from '../../src/gsa/conditional-effect.mjs';

const configurations=[
  [false,false,0],[true,false,0],[false,true,0],[true,true,0],
  [true,true,1],[true,true,2],[true,true,3]
];
export function testGame(game,[compose,transfer,n],make=opts=>new EffectInquiry(opts)){
  const inquiry=make({compose,transfer});
  const program=new Map(),events=[],counts={formed:0,retired:0,split:0,missing:0,unknown:0};
  const minutes=[];
  for(const t of game.observations){
    const {at,frame,claim,coherence,schema,track,law,facts}=t.basis;
    const description={at,frame,claim,coherence,schema,track,law,facts:facts[n]};
    const q=inquiry.propose(structuredClone(description));
    if(q.status==='disagreement')counts.split++;
    if(q.status==='missing')counts.missing++;
    for(const key of q.source??[]){
      const lesson=program.get(key);
      assert(lesson);
      assert.equal(lesson.coherence,coherence);
      assert(lesson.examples.every(e=>e.at<at));
      assert.equal(lesson.law!==law[0],q.transfer);
    }
    const issued=q.status==='unanimous';
    if(issued)assert.equal(typeof q.expected,'boolean');
    // Reveal the signed result only now.
    const result=t.return;
    const review=inquiry.record(result&&{proof:result.proof,match:result.match});
    const lesson=review.created;
    if(lesson){
      assert(!program.has(lesson.id));
      assert(lesson.examples.some(t=>t.value)&&lesson.examples.some(t=>!t.value));
      assert.equal(lesson.examples.at(-1).at,at);
      program.set(lesson.id,lesson);
      counts.formed++;
    }
    if(review.retired){assert(program.delete(review.retired));counts.retired++}
    if(!result){counts.unknown+=Number(issued);continue}
    const {counts:[yes,no],previous}=t.basis;
    const {match}=result;
    const event={at,coherence,match,majority:yes>=no,last:previous,issued,frame,
      focused:t.basis.focused,law:law[0]};
    if(issued){
      assert.equal(review.matched,q.expected===match);
      Object.assign(event,{expected:q.expected,origin:q.source,transfer:q.transfer,
        versions:q.versions,terms:q.conjuncts});
    }
    events.push(event);
    if(issued||lesson||review.retired)minutes.push({at,claim,law:law[0],q,review});
  }
  return {code:game.code,counts,events,minutes};
}

export function score(runs){
  const rows=runs.flatMap(t=>t.events.map(q=>({...q,code:t.code})));
  const forecasts=rows.filter(t=>t.issued);
  const grade=items=>{
    const hits=method=>items.filter(t=>t.match===t[method]).length;
    const changed=method=>items.filter(t=>t[method]!==t.expected);
    const tally=method=>[changed(method).filter(t=>t.expected===t.match).length,
      changed(method).filter(t=>t.expected!==t.match).length];
    return {issued:items.length,correct:hits('expected'),last:hits('last'),majority:hits('majority'),
      versusLast:tally('last'),versusMajority:tally('majority'),games:new Set(items.map(t=>t.code)).size};
  };
  const changes=new Map();
  for(const t of forecasts){
    const diff=changes.get(t.code)??[0,0];
    for(const [i,comparator]of ['last','majority'].entries())
      diff[i]+=Number(t.expected===t.match)-Number(t[comparator]===t.match);
    changes.set(t.code,diff);
  }
  const result=Object.fromEntries(['last','majority'].map((field,i)=>{
    const raw=rows.filter(t=>t[field]===t.match).length;
    const assisted=rows.filter(t=>(t.expected??t[field])===t.match).length;
    const names=fn=>[...changes].filter(([,t])=>fn(t[i])).map(([code])=>code);
    assert.equal(assisted-raw,[...changes.values()].reduce((sum,t)=>sum+t[i],0));
    return [field,{raw,assisted,gain:assisted-raw,wins:names(x=>x>0),losses:names(x=>x<0)}];
  }));
  const counts=Object.fromEntries(Object.keys(runs[0].counts).map(k=>[k,runs.reduce((s,t)=>s+t.counts[k],0)]));
  return {counts,total:rows.length,all:grade(forecasts),transfer:grade(forecasts.filter(t=>t.transfer)),
    compound:grade(forecasts.filter(t=>t.terms>1)),result};
}

export function compare(data){
  const runs=configurations.map(options=>data.games.map(g=>testGame(g,options)));
  const groups={};
  for(const label of ['all','development','others']){
    const subsets=runs.map(rows=>rows.filter(t=>label==='all'||development.includes(t.code)===(label==='development')));
    const metrics=subsets.map(s=>score(s));
    const effects={};
    for(const field of ['last','majority']){
      const [a,b,c,d]=metrics.map(t=>t.result[field].assisted);
      const joint=[],losses=[];
      for(const [i,game]of subsets[0].entries())for(const [j,e]of game.events.entries()){
        const answers=subsets.slice(0,4).map(list=>{
          const event=list[i].events[j];
          assert.equal(event.at,e.at);
          assert.equal(event.match,e.match);
          return (event.expected??event[field])===e.match;
        });
        if(answers.slice(0,3).every(t=>!t)&&answers[3])joint.push([game.code,e.at]);
        if(answers.slice(0,3).every(Boolean)&&!answers[3])losses.push([game.code,e.at]);
      }
      effects[field]={interaction:d-b-c+a,joint,losses};
    }
    const cuts={};
    for(const [name,filter]of Object.entries({
      focused:t=>t.focused,other:t=>!t.focused,repeat:t=>t.coherence==='C11',
      dependence:t=>t.coherence==='C24',agreement:t=>t.coherence==='C15',
      first:(t,seen)=>{
        const key=t.frame+'/'+t.law;
        if(seen.has(key))return false;
        seen.add(key);
        return true;
      },
    })){
      cuts[name]=subsets.map(runs=>score(runs.map(r=>{
        const seen=new Set();
        return {...r,events:r.events.filter(t=>filter(t,seen))};
      })));
    }
    groups[label]={metrics,effects,cuts};
  }
  const cases=runs[3].map(({code,counts,minutes},i)=>({code,counts,minutes,receipts:runs.map(list=>digest(list[i]))}));
  return {id:data.id,source:digest(data),configurations,groups,cases};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op]=process.argv.slice(2);
  const data=read(evidence+id+'-condition-trials.json.gz');
  assert.equal(digest(read(evidence+id+'-movement.json')),data.movements);
  const out=compare(data),file=evidence+id+'-conditional-effects.json.gz';
  if(op==='--write')save(file,out);
  assert.deepEqual(read(file),out);
  for(const [group,{metrics,effects}]of Object.entries(out.groups)){
    console.log(group,metrics.map(t=>[t.all.issued,t.all.correct,t.result.last.gain,t.result.majority.gain].join('/')).join(' '),
      'interactions',effects.last.interaction,effects.majority.interaction);
  }
}
