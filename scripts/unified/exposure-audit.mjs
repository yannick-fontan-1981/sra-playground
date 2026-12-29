// Rank unseen interventions first. Their independently recorded answers
// may grade the predictions but are never included in an opportunity set.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved,stream,compare,measures} from './semantic-choice-audit.mjs';
import {evidence,digest,read,save} from './harness.mjs';
import {ChoiceExposure,actionLabels,available} from '../../src/gsa/factors/choice-exposure.mjs';
import {assess,nextContext} from '../../src/gsa/factors/response-learning.mjs';

const distinguish=a=>Math.min(...a)!==Math.max(...a);
export function rankings(fixed,t,raw){
  const tie=a=>fixed.map((x,i)=>x===Math.max(...fixed)?a[i]:-Infinity);
  const omit=()=>fixed.map(()=>0);
  return {fixed,frequency:tie(raw?.composed??omit()),exposure:tie(t?.general.scores??omit()),
    context:tie(t?.specific.scores??omit()),acquired:t?.composed??omit(),
    together:tie(t?.shared??omit()),last:tie(t?.final.scores??omit()),
    combined:tie(t?.composed??omit())};
}
export function examine(cases,prior){
  const scores={},folds=prior.folds.map(()=>({})),proofs=[],operations={};
  const counts={events:0,eligible:0,options:0,positive:0,credits:0,completed:0,contrasts:0,
    afterSuccess:0,recognized:0,ranked:0,labels:0,distinct:0,claims:0,earned:0,beyond:0};
  for(const source of cases){
    const code=source.source.code;
    const where=prior.folds.filter(f=>f.test.includes(code));assert.equal(where.length,1);
    const [f]=where;assert(!f.donors.includes(code));assert.equal(f.hash,digest(f.models));
    const index=prior.folds.indexOf(f),memory=new ChoiceExposure();
    proofs.push(source.trace.proof);
    let previous;
    stream(source,true,({v,options,menu,n,credit})=>{
      if(!v.previous){previous=undefined;memory.boundary()}
      const c=options[0].c,s=v.scene;
      const items=options.map(q=>actionLabels(v,q.c,previous,q.claims));
      const fixed=items.map(item=>assess(f.models,undefined,item.info).fixed);
      const contextual=memory.rank(items,previous),raw=memory.rank(items,previous,{scaled:false});
      const vectors=rankings(fixed,contextual,raw);
      const scope=available(v,menu,c,previous);
      const values=options.map(q=>q.value);
      counts.events++;
      counts.eligible+=+!!scope;counts.options+=scope?.options.length??0;
      counts.positive+=+(values[0]>0);counts.credits+=+!!credit;
      counts.earned+=+(!!scope&&!!credit);
      if(distinguish(values)){
        const operation=items.every(q=>q.c.p)?'points':items.every(q=>!q.c.p)?'keys':'mixed';
        counts.contrasts++;
        counts.afterSuccess+=+(memory.completed>0);
        counts.claims+=+options.some(q=>q.claims.length);
        counts.recognized+=+!!contextual;
        counts.ranked+=+!!(contextual&&distinguish(contextual.composed));
        counts.beyond+=+distinguish(vectors.combined.filter(Number.isFinite));
        counts.labels+=contextual?.general.considered??0;
        counts.distinct+=contextual?.general.distinct??0;
        for(const [name,vector]of Object.entries(vectors))
          for(const table of [scores,folds[index],operations[operation]??={}])
            compare(table[name]??=measures(),vector,values);
      }
      memory.record(s.rows,c,previous,scope?.options,scope?.chosen,credit);
      previous=n?nextContext(items[0].info,values[0]>0,previous):undefined;
    });
    counts.completed+=memory.completed;
  }
  return {scope:'Previous successful trajectories only. Unplayed options set availability, never outcome labels.',
    input:digest(proofs),scores,folds,operations,counts};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=examine(approved(),read(evidence+'U350a-learning.json.gz'));
  const p=evidence+'U379a-exposure.json',anchor=read(evidence+'U376a-partitions.json');
  assert.equal(r.input,anchor.input);assert.deepEqual(r.scores.fixed,anchor.scores.fixed);
  if(process.argv.includes('--save'))save(p,r);else assert.deepEqual(read(p),r);
  console.log(JSON.stringify(r.counts));
  for(const [name,t]of Object.entries(r.scores))console.log(name,t.top,t.bestTerminal,t.loss);
}
