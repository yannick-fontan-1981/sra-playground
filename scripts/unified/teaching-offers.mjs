// Independent prospective resimulation on the authorized opening prefix.
// It does not condition path construction on the recorded next command.
// Stop claiming an itinerary as soon as its first gesture differs.
import assert from 'node:assert/strict';
import {read,save,digest,game} from './harness.mjs';
import {reference,archive} from './teaching-sources.mjs';
import {prompt} from './teaching-cycle.mjs';
import {initialMemory} from './teaching-motion.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {goal} from '../../src/gsa/factors/formation.mjs';
import {wins} from '../../src/gsa/factors/processes.mjs';

const same=(x,y)=>digest(x)===digest(y);
const normalize=t=>t.d===6?t.p:t.d;
function forecast(x,b,left){
  const p=x.propose(b.scene,b.menu,left);
  if(!p)return {};
  const joint=x instanceof Formation;
  const g=joint?x.g.m:x.scene;
  const mode=p.proof.phase;
  let path,terminal=false;
  if(x.path?.length&&mode==='projection'){
    let s=x.state;
    path=x.path.map(({command:d,edge})=>{
      const local=d<0?{d:6,p:g.cells[(joint?s.a:s.agents)[-1-d]].source}:{d};
      const cmd=normalize(joint&&x.basis?x.basis.command(local):local);
      s=edge.state;
      return cmd;
    });
    assert.deepEqual(path[0],normalize(p.command));
    terminal=joint?goal(x.g,s):wins(g,s);
  }
  return {p,intention:{command:normalize(p.command),path,mode,terminal,expanded:p.proof.expanded??0}};
}
const location=c=>archive+'offers/'+c+'.json.gz';
export function offers(test){
  const c=test.source.code,source=test.source.hash;
  const memory=initialMemory(c);
  const joint=test.source.intents.some(t=>t.inference?.law==='formation');
  const x=joint?new Formation(memory):new Relative(memory);
  const rows=[],misses=[];
  let last,age=0,requests=0;
  for(let i=0;i<test.trace.events.length;i++){
    const b=prompt(test,i);
    const isFirst=b.level!==last;
    if(isFirst){
      x.boundary();last=b.level;age=0;requests=0;
    }
    const scene=scan(b.frame),left=game.get(c).budgets[last-1]-age++;
    const q=b.message.plan?.inference;
    if(b.command[0]==='reset'){
      if(x.scene){x.state=x.scene.base;x.path=undefined;x.seen.clear()}
      rows.push({i,source:b.before,host:b.command[0]});
      continue;
    }
    // Reopen a search at the start and at observable replans, then
    // at standalone contacts. Reuse the remainder while compatible.
    const launch=joint||isFirst||x.path?.length||q?.expanded>0||q?.phase==='contrast'||q?.phase==='unexplained'||
      !q&&requests<3||q?.remaining===1;
    if(launch&&!x.path?.length)requests++;
    const {p,intention}=launch?forecast(x,{scene,menu:b.menu},left):{};
    const recorded=b.command.length>1?b.command.slice(1):b.command[0];
    const matches=!!p&&same(intention.command,recorded);
    const row={i,source:b.before,left,launch:!!launch,intention,matches};
    rows.push(row);
    if(p&&!matches){x.path=undefined;misses.push(i)}
    const cmd=b.command.length>1?{d:b.command[0],p:recorded}:{d:recorded};
    const credit=test.trace.events[i].credit;
    const next=credit?undefined:scan(prompt(test,i+1).frame);
    x.observe(scene,next,cmd,credit,matches?p:undefined);
  }
  const forecasts=rows.filter(t=>t.intention?.terminal);
  const conclusions=forecasts.map(t=>{
    const l=test.source.steps[t.i].level;
    const expected=t.intention.path;
    const actual=test.source.steps.slice(t.i).filter(z=>z.level===l)
      .map(z=>z.point?[z.point.x,z.point.y]:z.action);
    const i=expected.findIndex((v,j)=>j>=actual.length||!same(v,actual[j]));
    return {i:t.i,l,length:expected.length,observed:actual.length,
      firstDifference:i>=0?i+1:expected.length===actual.length?0:expected.length+1};
  });
  const exact=conclusions.filter(t=>!t.firstDifference);
  const summary={code:c,n:rows.length,proposed:rows.filter(t=>t.intention).length,misses:misses.length,
    toGoal:conclusions.length,exact:exact.length,levels:new Set(exact.map(t=>t.l)).size,
    longest:Math.max(0,...exact.map(t=>t.length))};
  return {source,bank:digest(memory),proof:digest(rows),rows,conclusions,summary};
}
if(import.meta.main){
  const [mode,...codes]=process.argv.slice(2);
  for(const c of codes){
    const test=reference(c);
    assert(test.source.intents.some(t=>t.inference?.law==='formation'||t.inference?.law==='relative'&&!t.inference.scope));
    const result=offers(test);
    if(mode==='--write')save(location(c),result);
    else{assert.equal(mode,'--check');assert.deepEqual(read(location(c)),JSON.parse(JSON.stringify(result)))}
    console.log(JSON.stringify(result.summary));
  }
}
