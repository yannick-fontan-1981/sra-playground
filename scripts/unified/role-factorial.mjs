// Offline comparison on the 60 accepted development trajectories.
// A population average is not a count of games needing cooperation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {cohort,comparison} from './teacher-views.mjs';
import {factorial,sum,save} from './harness.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

export const full={
  '000':['sameversion','choiceprior'],
  '100':['cohort','rolecontrols'],
  '010':['ablations','jointcontrolswithoutfunctionquestionturnquestion'],
  '001':['ablations','jointcontrolswithoutcoverageinputsfunctionquestion'],
  '110':['ablations','jointcontrolswithoutturnquestion'],
  '101':['ablations','jointcontrolswithoutcoverageinputs'],
  '011':['ablations','jointcontrolswithoutfunctionquestion'],
  '111':['cohort','jointcontrols']
};
const names=['functionInquiry','sparseInputs','turnInquiry'];
export function verifyDesign(arms=full){
  const base=configuration('factoredchoiceprior');
  assert.equal(Object.keys(arms).length,8);
  for(let i=0;i<8;i++){
    const code=i.toString(2).padStart(3,'0'),[,variant]=arms[code];
    const options=configuration('factored'+variant);
    const flags=Object.fromEntries(names.map((k,j)=>[k,code[j]==='1']));
    assert.deepEqual(options,{...base,...flags});
  }
  return names;
}
export function interaction(a,b,c,d){
  const f=factorial(a,b,c,d),get=k=>sum(f.effects,t=>t[k]);
  return {won:get('levels'),finished:get('wins'),gestures:get('gestures'),
    necessary:f.jointWins.length,aboveBoth:f.aboveBoth.length,belowBetter:f.belowBest.length};
}
export function effects(arms){
  const base=arms['000'];
  const pairs={};
  for(let fixed=0;fixed<3;fixed++){
    const [a,b]=[0,1,2].filter(k=>k!==fixed);
    for(const value of [0,1]){
      const key=(x,y)=>[0,1,2].map(t=>t===fixed?value:t===a?x:y).join('');
      const keys=[key(0,0),key(1,0),key(0,1),key(1,1)];
      pairs[names[a]+'+'+names[b]+'/'+value]={keys,...interaction(...keys.map(k=>arms[k]))};
    }
  }
  const triple={};
  for(const k of ['won','finished','gestures']){
    const all=Object.values(pairs);
    const differences=[0,2,4].map(i=>all[i+1][k]-all[i][k]);
    assert(differences.every(d=>d===differences[0]));triple[k]=differences[0];
  }
  const count={necessary:0,onlyOne:0,onlyTwo:0,redundant:0,added:0,dropped:0,uniqueLoss:0};
  const flags=Object.keys(arms).filter(k=>k!=='111'&&k!=='000');
  for(const t of base){
    const game=k=>arms[k].find(z=>z.code===t.code).finished;
    if(!t.finished&&game('111')){
      count.added++;
      const recovered=flags.filter(game);
      const first=recovered.filter(k=>k.split('1').length===2);
      if(!recovered.length)count.necessary++;
      else if(recovered.length===1)count[first.length?'onlyOne':'onlyTwo']++;
      else count.redundant++;
    }
    if(t.finished&&!game('111')){
      count.dropped++;
      if(flags.every(game))count.uniqueLoss++;
    }
  }
  return {pairs,triple,count};
}
export function load(root,view,arms){
  const records={},cases={};
  for(const [code,[folder,variant]]of Object.entries(arms)){
    const policy='counted-factored'+variant;
    const {rows,manifest,summary,receipt}=cohort(join(root,folder),view,policy);
    records[code]={manifest,summary,receipt};cases[code]=rows;
  }
  const first=cases[Object.keys(arms)[0]];
  const deltas=Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,comparison(first,v)]));
  return {view,records,cases,deltas};
}
export function measure(root){
  verifyDesign();
  const {view,records,cases}=load(root,'keyscadb',full);
  for(const key of ['source','fingerprint','node'])
    assert.equal(new Set(Object.values(records).map(r=>r.manifest[key])).size,1);
  const deltas=Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,comparison(cases['000'],v)]));
  return {scope:'Every subset of the three options on a frozen development cohort. An option requiring another option can have zero main effect.',
    view,order:names,records,deltas,...effects(cases)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,path]=process.argv.slice(2),r=measure(root);
  save(path,r);
  console.log(JSON.stringify({pairs:r.pairs,triple:r.triple,count:r.count}));
}
