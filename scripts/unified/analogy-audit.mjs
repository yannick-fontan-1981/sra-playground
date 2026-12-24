// Reconstruct the projected relation, preserving the direction of the
// incidence. A prediction during an approach has not yet been tested.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { fact } from '../../src/sic/algebra/inference.ts';
import { compile,contact } from '../../src/gsa/structural.ts';
import { digest,evidence,read,sum } from './harness.mjs';
import { compare } from './contrasts.mjs';
import { study } from './treatments.mjs';
import { experiences,induced,guarded,bankKeys,subtractions,treatment } from './restrict.mjs';
import { experiencePacket } from './experience-bank.mjs';
import { packet } from './heritage.mjs';
import { separate } from './withdrawals.mjs';
import { refitted } from './refit.mjs';

import { reliable } from './reliability.mjs';

const bank=bankKeys.episodes;
function witness(analogy,model,source){
  const {effect,distance,...projection}=analogy;
  const {input,stand,body,actor,at}=projection.values;
  assert.equal(effect,'push');
  assert(Number.isInteger(distance)&&distance>0);
  assert.match(input,/^move\/[0-3]$/);
  const d=Number(input.slice(5));
  const [dx,dy]=[[0,-1],[0,1],[-1,0],[1,0]][d];
  const [x,y]=stand.split(',').map(Number);
  assert(Number.isSafeInteger(x)&&Number.isSafeInteger(y));
  assert.equal(body,'cargo/'+stand);
  assert.equal(at,[x+dx,y+dy].join());
  const axis='dir/'+d;
  const facts=contact({rear:[x-dx,y-dy].join(),middle:stand,front:at,axis,actor,body,input},source);
  facts.push(fact(d<2?'vertical':'horizontal',{actor},source));
  const proof=model.project(facts,'displaces',input);
  assert.deepEqual(proof,projection);
  return {action:d+1,proof};
}
function tablesFor(arm,code){
  if(guarded.includes(arm))return reliable(arm,code);
  if(induced.includes(arm))return refitted(arm,code);
  if(experiences.includes(arm))return experiencePacket(arm,code);
  return subtractions.includes(arm)?separate(arm,code):packet(arm,code);
}
export function projected(r) {
  const decisions=r.unified?.decisions??r.decisions;
  const arm=treatment(r.policy,true);
  const tables=tablesFor(arm,r.code);
  assert.equal(digest(tables),r.separation.digest);
  const contactArm=induced.includes(arm)||guarded.includes(arm)?'firsthand':arm;
  const registration=experiences.includes(contactArm)?
    read(evidence+'U59b-register.json').find(x=>x.test.includes(r.code)).arms[contactArm]:null;
  const model=compile(0,tables[bank]);
  const uses=[];
  for(const [i,d]of decisions.entries()){
    if(d.strategy.startsWith('analog-push-'))assert.equal(d.analogy?.effect,'push');
    if(d.analogy?.effect!=='push')continue;
    const {distance,receipt,support,varied,group}=d.analogy;
    const {action}=witness(d.analogy,model,d.localSource??d.source);
    const representative=tables[bank].find(t=>t.from+'>'+t.to===receipt);
    assert(representative&&representative.end===representative.body);
    const same=tables[bank].filter(x=>x.kind==='contact'&&x.group===representative.group&&x.end===x.body);
    assert.equal(same.length,support);
    const axes=[...new Set(same.map(x=>Math.abs(x.end)===1?'horizontal':'vertical'))];
    assert.deepEqual(axes.length===1?[]:axes,varied);
    const sources=registration?same.map(t=>registration.sources[t.ticket-registration.retained]):undefined;
    if(sources)assert(sources.every(x=>x&&x[0]!==r.code));
    const command=Number(d.exchange.command.replace('ACTION',''));
    if(distance===1)assert.equal(command,action);
    const n=i+1,level=r.steps[i].level;
    const entry={n,level,distance,receipt,group,support,varied,action,command,
      ...(sources?{sources}:{}),verdict:d.outcome};
    uses.push(entry);
  }
  const tests=uses.filter(t=>t.distance===1);
  const earliest=uses.filter(t=>t.n===1||r.steps[t.n-2].level<t.level);
  return {uses,first:earliest.map(t=>t.n),tested:tests.length,
    matched:tests.filter(t=>t.verdict==='confirmed').length,
    refused:tests.filter(t=>t.verdict==='refuted').length};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {cases,groups,reference}=study('reacquisition');
  const label='U59b-controls',prefix=evidence+label;
  await compare(label,cases,reference,groups,projected,{allTraces:true});
  const report=read(prefix+'.json'),proof=read(prefix+'-replay.json.gz');
  for(const [i,t]of report.comparisons.entries()){
    const a=report.trace[i];
    console.log(t.view,t.policy,t.won,t.gestures,t.common,a.first.length,a.tested,a.matched,a.refused);
  }
  console.log(proof.distinct,proof.steps,proof.executed,sum(report.comparisons,t=>t.ms),
    Math.round(sum(report.comparisons,t=>t.cpuMs)));
}
