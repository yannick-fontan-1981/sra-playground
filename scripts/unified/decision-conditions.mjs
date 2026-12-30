// One decision at a time on complete autonomous development prefixes.
// Unplayed gestures have no outcome. Precision is measured only for
// decisions where a prediction for the actual gesture can be checked.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations,representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {fitEnds,contribution,expectedTerms} from '../../src/gsa/factors/required-observations.mjs';
import {rank} from './independent-menu.mjs';

const input=x=>({d:x.action,...x.point&&{p:[x.point.x,x.point.y]}});
const frac=n=>Math.round(10000*n)/10000;
const names=['repeat','local','match','prioritize','enable'];
const tags=['sure','enabled','impossible','single','unique'];
const claims=x=>Number(x.sure)+2*Number(x.enabled)+4*Number(x.impossible);
export function decision(s,menu,memory,model,prior){
  const candidates=representatives(s,menu),read=memory.read(s);
  const scores=candidates.map(c=>{
    const f=read(c),local=memory.scores(f).combined;
    const v=contribution(model,f,prior?.read(c));
    return {local,repeat:+(!!prior&&sameCommand(c,prior.action)),match:v.score,
      prioritize:100*Number(v.sure)+local,enable:100*Number(v.enabled)+local,flags:claims(v)};
  });
  return {candidates,scores};
}
export function record({candidates,scores},c){
  const which=candidates.findIndex(t=>sameCommand(t,c));
  const hits=scores[which]?.flags??0;
  const sure=scores.filter(t=>t.flags&1).length;
  const enabled=scores.filter(t=>t.flags&2).length;
  const metrics=Object.fromEntries(names.map(k=>[k,rank(scores,which,k).one]));
  return {present:which>=0,sure:!!(hits&1),enabled:!!(hits&2),impossible:!!(hits&4),
    single:sure===1&&!!(hits&1),unique:enabled===1&&!!(hits&2),suggest:sure===1,proposal:enabled===1,metrics};
}
export function follow(rows){
  const memory=new CreditedRelations(),events=[],lessons=[];
  let s=scan(rows[0].view),prior,model=fitEnds([]);
  for(const [i,t]of rows.entries()){
    const choice=decision(s,t.menu,memory,model,prior);
    const c=input(t),next=rows[i+1]&&scan(rows[i+1].view);
    if(!Number.isInteger(c.d)||c.d<1||c.d>6){
      memory.restart();s=next;prior=undefined;continue;
    }
    events.push({i,episodes:memory.episodes.length,credit:t.credit,click:!!c.p,...record(choice,c)});
    prior=t.credit?undefined:{action:c,read:memory.read(s)};
    memory.advance(s,c,next,t.credit);
    if(t.credit){
      model=fitEnds(memory.episodes);
      lessons.push({i,common:model.common.status,requirements:model.available.map(expectedTerms)});
    }
    s=next;
  }
  return {events,lessons};
}
function summarize(records){
  const rows=records.flatMap(t=>t.events);
  const metrics=q=>({decisions:q.length,offered:q.filter(t=>t.present).length,
    suggestions:q.filter(t=>t.suggest).length,proposals:q.filter(t=>t.proposal).length,
    ...Object.fromEntries(tags.map(k=>[k,q.filter(t=>t[k]).length])),
    rank1:Object.fromEntries(names.map(k=>[k,frac(sum(q,t=>t.metrics[k]))]))});
  const groups={all:()=>true,terminal:t=>t.credit,warm:t=>t.credit&&t.episodes,
    directions:t=>t.credit&&t.episodes&&!t.click,click:t=>t.credit&&t.episodes&&t.click,
    intermediate:t=>!t.credit&&t.episodes,available:t=>t.episodes&&t.present};
  return Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,metrics(rows.filter(f))]));
}
export function study(dir){
  const prior=read(evidence+'U445c-menu.json.gz');
  assert.equal(prior.summary.proof,digest(prior.records));
  assert.deepEqual(prior.records.map(t=>t.code),successes);
  const records=prior.records.map(({code,input,obs})=>{
    const data=read(join(dir,code+'.json.gz'));
    assert.equal(input,digest(data.examples));
    const {events,lessons}=follow(data.examples);
    assert.equal(events.length,obs.length);
    for(const [j,t]of events.entries()){
      const b=obs[j];
      assert(t.i===b.i&&t.credit===b.credit&&t.present===b.present);
      assert.equal(t.metrics.local,b.metrics.combined.one);
    }
    return {code,input,events,lessons};
  });
  return {records,summary:{scope:'Terminal expectation scored before reading the recorded next gesture. All control decisions from 60 development histories, no labels for unplayed actions. Positive and negative conditioned on the immediate public event only.',
    previous:prior.summary.proof,proof:digest(records),groups:summarize(records)}};
}
if(import.meta.main){
  const data=study(process.argv[2]);
  save(evidence+'U449d-prospects.json.gz',data);
  save(evidence+'U449d-prospects.json',data.summary);
  console.log(data.summary.groups.warm,data.summary.groups.intermediate);
}
