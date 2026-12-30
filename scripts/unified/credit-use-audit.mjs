// Pre-registered comparison. The inducer learns credit from other
// universes only. Menu positions, future actions and trial outcomes are
// kept outside the candidate projection and excluded from the features.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {donorsFor,learn,equivalentOpening} from './changed-use-audit.mjs';
import {design} from './credit-experiments.mjs';
import {positions} from './order-experiments.mjs';
import {effects,invite} from '../../src/gsa/factors/changed-use.mjs';
import {prepare,projections,combined} from '../../src/gsa/factors/projected-relations.mjs';
import {sameCommand,scan} from '../../src/gsa/factors/scene.mjs';

const vocabulary={effects,projections,combined};
const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const sum=(a,f)=>a.reduce((s,t)=>s+f(t),0);
const mean=(a,f)=>a.length?sum(a,f)/a.length:0;
const round=v=>Math.round(v*1000)/1000;
const byType=m=>m.includes(6)?m.some(k=>k<6)?'mixed':'click':'other';

export function extract(dir,out){
  const cohorts=read(evidence+'U28-bank.json.gz').cohorts;
  const owners=new Map(cohorts.flatMap(({test},i)=>test.map(c=>[c,i])));
  return successes.map(code=>{
    const source=read(join(out,code+'.json.gz')),cache=read(join(dir,code+'.json.gz'));
    assert.equal(source.code,code);assert.equal(source.design,design.name);
    assert.equal(source.hash,cache.hash);assert.equal(source.fixture,digest(cache.examples));
    const {examples}=cache;
    const basis=equivalentOpening(examples[0].view),fold=owners.get(code);
    assert(Number.isInteger(fold));
    const planned=design.positions(examples);
    const tasks=source.records.map(({i,b,trials,menu})=>{
      assert(planned.includes(i));
      const t=examples[i],n=examples[i+1];
      const prior=input(b);
      assert(!t.credit&&sameCommand(input(t),prior));
      const available=design.options(t.view,t.menu,b,n.view,n.menu);
      assert.deepEqual(trials.map(x=>x.a),available);assert.equal(digest(available),menu);
      const describe=prepare(scan(t.view),prior,scan(n.view));
      const choices=available.map((op,index)=>{
        const a=input(op);
        const {witnesses,...masks}=describe(a);
        const q=trials[index];
        const [x,y,z,ab,ba]=q.witness;
        assert(x&&y&&z&&ba);
        assert(q.after);
        return {index,masks,witnesses:witnesses.length,repeat:sameCommand(a,prior),
          marks:{credit:+(q.after.credit>0),distinct:+(q.jointCredit>0),reverse:+(q.jointCredit<0),
            incomplete:+!!q.incomplete,reset:+(x===ba),activated:+(!q.before.changed&&q.after.changed),
            activatedBeyond:+(!q.before.changed&&q.after.changed&&x!==ba)}};
      });
      return {i,later:examples.slice(0,i).some(t=>t.credit),seen:positions.includes(i),end:n.credit,mode:byType(n.menu),
        teacher:available.some(a=>sameCommand(input(n),input(a))),choices};
    });
    return {code,fold,basis,hash:source.hash,starts:source.starts,actions:source.actions,
      trialHash:digest(source),expected:planned.length,tasks:tasks.filter(t=>t.choices.length)};
  });
}
export function train(donors,metric){
  return Object.fromEntries(Object.entries(vocabulary).map(([k,terms])=>{
    const games=donors.map(g=>({tasks:g.tasks.map(t=>({choices:t.choices.map(c=>({mask:c.masks[k],marks:c.marks}))}))}));
    return [k,learn(games,metric,terms)];
  }));
}

export function assess(menu,trees){
  const {choices}=menu;
  const nominations={first:[choices[0]],uniform:choices,repeat:choices.filter(t=>t.repeat)};
  // Repeating an input that is no longer offered earns no prediction.
  const votes={};
  for(const [k,terms]of Object.entries(vocabulary)){
    const q=invite(trees[k],terms,choices,t=>t.masks[k]);
    nominations[k]=q.map(t=>t.t);
    votes[k]={top:q[0]?.belief,premises:q.map(t=>t.proof),indices:q.map(t=>t.t.index)};
  }
  const expected={};
  for(const label of Object.keys(choices[0].marks)){
    const read=t=>t.marks[label];
    expected[label]={...Object.fromEntries(Object.entries(nominations).map(([k,v])=>[k,mean(v,read)])),
      ceiling:Math.max(...choices.map(read))};
  }
  return {votes,expected};
}

export function summarize(menus){
  const all=menus.flatMap(t=>t.choices);
  const byGame=new Map();
  const totals={};
  for(const menu of menus){
    const {code,expected}=menu;
    const record=byGame.get(code)??{};
    for(const [label,v]of Object.entries(expected)){
      const t=totals[label]??={};
      for(const [name,value]of Object.entries(v)){
        t[name]=(t[name]??0)+value;
        if(label==='credit')record[name]=(record[name]??0)+value;
      }
    }
    byGame.set(code,record);
  }
  for(const t of Object.values(totals))for(const k of Object.keys(t))t[k]=round(t[k]);
  const relative=(k,name='combined')=>{
    const changes=[...byGame.values()].map(t=>t[name]-t[k]);
    const better=changes.filter(t=>t>1e-8).length;
    const worse=changes.filter(t=>t< -1e-8).length;
    return {better,worse,tied:changes.length-better-worse};
  };
  return {games:byGame.size,menus:menus.length,pairs:all.length,teacherOffered:menus.filter(t=>t.teacher).length,
    repeatOffered:menus.filter(t=>t.choices.some(c=>c.repeat)).length,
    count:Object.fromEntries(Object.keys(totals).map(k=>[k,sum(all,c=>c.marks[k])])),
    total:totals,compared:Object.fromEntries(['first','uniform','repeat','effects','projections'].map(k=>[k,relative(k)]))};
}

export function audit(games){
  const details=games.map(t=>{
    const others=donorsFor(games,t);
    assert(others.every(g=>g.fold!==t.fold&&g.code!==t.code&&g.basis!==t.basis));
    const trees=train(others,'credit');
    return {code:t.code,fold:t.fold,stages:t.expected,trialHash:t.trialHash,donors:others.length,trees,
      tasks:t.tasks.map(menu=>({...menu,...assess(menu,trees)}))};
  });
  const menus=details.flatMap(t=>t.tasks.map(m=>({...m,code:t.code})));
  const groups={all:()=>true,near:t=>t.end,earlier:t=>!t.end,later:t=>t.later,
    laterNew:t=>t.later&&!t.seen,novel:t=>!t.seen,click:t=>t.mode==='click',
    mixed:t=>t.mode==='mixed',other:t=>t.mode==='other'};
  const summary={
    scope:'One recommendation after observing B. Every learned score is trained for public credit. Secondary metrics are read on these same recommendations. Expected totals average ties. Earlier menus may admit shorter solutions.',
    protocol:digest(read(evidence+'U436a-protocol.json')),evidence:digest(details.map(t=>t.trialHash)),
    starts:sum(games,t=>t.starts),gestures:sum(games,t=>t.actions),requested:sum(games,t=>t.expected),
    donors:[Math.min(...details.map(t=>t.donors)),Math.max(...details.map(t=>t.donors))],
    groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,summarize(menus.filter(f))]))};
  return {summary,details};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out,tag]=process.argv.slice(2);
  assert(/^U[0-9]+[a-z]$/.test(tag));
  const {summary,details}=audit(extract(dir,out));
  const records=successes.map(code=>read(join(out,code+'.json.gz')));
  save(evidence+tag+'-uses.json.gz',{summary,details,records});
  save(evidence+tag+'-uses.json',summary);
  console.log(summary.starts,summary.gestures,summary.requested);
  for(const [k,q]of Object.entries(summary.groups))console.log(k,q.menus,q.pairs,JSON.stringify(q.total.credit));
}
