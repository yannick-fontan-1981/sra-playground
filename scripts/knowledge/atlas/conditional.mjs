import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {evaluateCases} from '../../../src/gsa/knowledge/atlas/scenarios.mjs';
import {inquire,follow} from '../../../src/gsa/knowledge/atlas/inquiry.mjs';
import {applyForm} from '../../../src/gsa/knowledge/atlas/contracts.mjs';

export function fixture(optical=false) {
  const cases=[],panels=[];
  for (const visible of optical?[false,true]:[false])
    for (const active of [0,1]) for (const a of [0,1]) for (const b of [0,1]) {
      cases.push({
        'team.origins':[[0,0],[0,1]], 'team.strides':[1,1], 'team.heading':[1,0],
        'team.holders':[[1,0],[1,1]], 'team.targets':[[1-a,0],[1-b,1]],
        'team.open':[1-active,active], 'team.dependencies':[[0,1]],
        'model.shared':true,'model.stops':true
      });
      const row=[active,a,b];
      if (optical) row.push(...(visible?[a+b,2*active+a,2*active+b]:[-1,-1,-1]));
      panels.push(row);
    }
  return {cases,panels};
}

// Direct physical control with the same four operations and local reuse.
// No registry lookup, archived scenario labels or hidden answer table.
export function directValues(cases,{reuse=true,limit=32}={}) {
  const cache=new Map(),labels=[];
  let branches=0,attempts=0;
  function use(label,args,compute) {
    attempts++;
    const key=JSON.stringify([label,args]);
    if (reuse&&cache.has(key)) return cache.get(key);
    if (branches===limit) return;
    branches++;
    const value=compute();
    cache.set(key,value);
    return value;
  }
  const pair=(p,q)=>p[0]===q[0]&&p[1]===q[1];
  for (const r of cases) {
    if (!r['model.stops']||!r['model.shared']) return {status:'missing'};
    const pos=r['team.origins'],heading=r['team.heading'],stride=r['team.strides'];
    const blocks=r['team.holders'],wanted=r['team.targets'],open=r['team.open'],bars=r['team.dependencies'];
    const free=use('step',[pos,stride,heading],()=>pos.map((p,i)=>p.map((x,j)=>x+stride[i]*heading[j])));
    if (!free) break;
    const final=use('stop',[pos,free,blocks],()=>free.map((p,i)=>blocks.some(q=>pair(p,q))?pos[i]:p));
    if (!final) break;
    const gains=use('gains',[free,final,wanted],()=>wanted.map((p,i)=>+pair(p,final[i]) - +pair(p,free[i])));
    if (!gains) break;
    const roles=use('role',[gains,open,bars],()=>bars.map(ids=>{
      const kept=new Set(ids.filter(i=>open[i]&&gains[i]).map(i=>gains[i]));
      return kept.size===2?2:kept.size===1?[...kept][0]:0;
    }));
    if (!roles) break;
    assert.equal(roles.length,1);
    labels.push(roles[0]);
  }
  return {status:labels.length===cases.length?'found':'budget',labels,branches,attempts};
}

const indices=x=>x.map((_,i)=>i);
const split=(rows,panels,q)=>{
  const groups=new Map();
  for (const i of rows) {
    const x=panels[i][q];
    if (!groups.has(x)) groups.set(x,[]);
    groups.get(x).push(i);
  }
  return groups;
};
const pure=(group,labels)=>group.every(i=>labels[i]===labels[group[0]]);
function majority(rows,labels) {
  const hist=new Map();
  for(const i of rows) hist.set(labels[i],(hist.get(labels[i])??0)+1);
  return Math.max(...hist.values());
}
const accuracy=(groups,labels)=>[...groups.values()].reduce((s,r)=>s+majority(r,labels),0);

// Direct recursive search. With shortcut=true rederive mandatory probes without
// calling any atlas operator. Score ordering is offered to the control for free
// in branches; its inspections are still tracked separately.
export function directPlan(panels,labels,{limit=32,horizon=2,shortcut=false,rank=false}={}) {
  const questions=indices(panels[0]),all=indices(panels),memo=new Map();
  const cost={branches:0,preparations:0,splits:0,pairs:0,tests:0,ranking:0,shared:0};
  const required=labels.map(()=>new Set());
  let spent=false;
  function charge(field) {
    if (cost.branches>=limit) {spent=true;return false}
    cost.branches++;
    cost[field]++;
    return true;
  }
  if (shortcut&&!pure(all,labels)&&horizon&&questions.length) {
    for (const q of questions) if (!charge('preparations')) return {status:'budget',cost};
    const obligations=[];
    for (const i of all) for (let j=i+1;j<all.length;j++) {
      cost.pairs+=questions.length;
      if (labels[i]===labels[j]) continue;
      const different=questions.filter(q=>panels[i][q]!==panels[j][q]);
      if (!different.length) return {status:'incompatible',cost};
      if (different.length===1) obligations.push([i,j,different[0]]);
    }
    if (!charge('preparations')) return {status:'budget',cost};
    for (const [a,b,q] of obligations) { required[a].add(q);required[b].add(q) }
  }
  function search(rows,probes,left) {
    if (pure(rows,labels)) return {value:labels[rows[0]]};
    if (!left) return null;
    const key=[rows.join(),probes.join(),left].join('/');
    if (memo.has(key)) {cost.shared++;return memo.get(key)}
    let order=probes;
    if (shortcut) {
      const remaining=rows.map(i=>[...required[i]].filter(q=>probes.includes(q)));
      if (remaining.some(r=>r.length>left)) return null;
      const tight=remaining.filter(r=>r.length===left);
      if (tight.length) {
        if (!charge('preparations')) return null;
        order=probes.filter(q=>tight.every(r=>r.includes(q)));
      }
    }
    if (rank) {
      cost.ranking+=rows.length*order.length;
      const scores=new Map(order.map(q=>[q,accuracy(split(rows,panels,q),labels)]));
      order=order.slice().sort((a,b)=>scores.get(b)-scores.get(a));
    }
    for (const q of order) {
      if (!charge('splits')) return null;
      cost.tests+=rows.length;
      const groups=split(rows,panels,q);
      if (groups.size<2) continue;
      const outcomes=[];
      for (const [value,g] of groups) {
        const then=search(g,probes.filter(r=>r!==q),left-1);
        if (spent) return null;
        if (!then) break;
        outcomes.push({value,then});
      }
      if (outcomes.length===groups.size) {
        const tree={read:q,outcomes};
        memo.set(key,tree);
        return tree;
      }
    }
    memo.set(key,null);
    return null;
  }
  const tree=search(all,questions,horizon);
  return {status:spent?'budget':tree?'found':'incompatible',cost,...tree&&{tree}};
}

// A one-step optimizer can adapt its second read. Report certain leaves only,
// even if an unsupported majority guess would have succeeded by luck.
export function greedy(panels,labels,limit=32) {
  let branches=0,tests=0,coverage=0,spent=false;
  function visit(rows,choices,left) {
    if (pure(rows,labels)) {coverage+=rows.length;return}
    if (!left||!choices.length||spent) return;
    let best=-Infinity,chosen,buckets;
    for (const q of choices) {
      if (branches>=limit) {spent=true;return}
      branches++;
      tests+=rows.length;
      const groups=split(rows,panels,q),score=accuracy(groups,labels);
      if (score>best) {best=score;chosen=q;buckets=groups}
    }
    for (const g of buckets.values()) visit(g,choices.filter(q=>q!==chosen),left-1);
  }
  visit(indices(labels),indices(panels[0]),2);
  return {coverage,branches,tests,spent};
}

export function bestPair(panels,labels) {
  const pairs=[];
  for(const q of indices(panels[0])) for(let p=q+1;p<panels[0].length;p++) {
    const count=panels.filter((r,i)=>panels.every((s,j)=>labels[i]===labels[j]||s[q]!==r[q]||s[p]!==r[p])).length;
    pairs.push({q,p,count});
  }
  return {coverage:Math.max(...pairs.map(r=>r.count)),branches:pairs.length};
}

export function certify(book,panels,labels,tree,horizon=2) {
  const paths=[],histories=[];
  for(const [i,row] of panels.entries()) {
    const path=[],prior=[];
    let answer=follow(tree,prior);
    while (answer.status==='missing') {
      assert(!path.includes(answer.read));
      assert(path.length<horizon);
      path.push(answer.read);
      prior.push(row[answer.read]);
      answer=follow(tree,prior);
    }
    assert.equal(answer.status,'found');
    assert.equal(answer.value,labels[i]);
    // Include a terminal act so that stopping before a divergent observation
    // is checked, as is selecting the conclusion without any prior reading.
    paths.push([...path,1000+answer.value]);
    histories.push([...prior,0]);
  }
  const f=book.find('id','reasoning.projection.actionTree')[0];
  assert.deepEqual(applyForm(f,[paths,histories]),{status:'found',value:[]});
  return {depth:Math.max(...paths.map(p=>p.length))-1,correct:panels.length};
}

function* orders(ids) {
  if (!ids.length) yield [];
  for (const i of ids) for (const rest of orders(ids.filter(j=>j!==i))) yield [i,...rest];
}

function evaluate(book,optical) {
  const {cases,panels}=fixture(optical);
  const a=evaluateCases(book,'team.retention',cases),b=directValues(cases);
  assert.equal(a.status,'found');
  const labels=a.results.map(r=>r.answer.value[0]);
  assert.deepEqual(labels,b.labels);
  assert.equal(a.cost.branches,b.branches);
  const noSharing=evaluateCases(book,'team.retention',cases,{reuse:false});
  const cold=directValues(cases,{reuse:false});
  assert.equal(noSharing.status,cold.status);
  assert.equal(noSharing.cost.branches,cold.branches);
  const left=32-b.branches;
  const report={cases:cases.length,questions:panels[0].length,physical:a.cost,
    unshared:{status:cold.status,branches:cold.branches,complete:cold.labels.length},
    fixed:bestPair(panels,labels),left,runs:0,greedy:{},strategies:{}};
  const payoff=labels.map(y=>[-1,1].map(v=>Number(y===v)));
  const marginal=book.find('id','mobilization.relevance.marginal')[0];
  report.immediate=indices(panels[0]).map(q=>applyForm(marginal,[payoff,panels.map(row=>row[q])]).value);
  for (const order of orders(indices(panels[0]))) {
    report.runs++;
    const views=panels.map(row=>order.map(i=>row[i]));
    const quick=greedy(views,labels,left);
    const gk=quick.coverage+(quick.spent?' (budget)':'');
    report.greedy[gk]=(report.greedy[gk]??0)+1;
    const all={
      direct:directPlan(views,labels,{limit:left}),
      ranked:directPlan(views,labels,{limit:left,rank:true}),
      inverse:inquire(book,views,labels,{limit:left}),
      shortcut:directPlan(views,labels,{limit:left,shortcut:true})
    };
    for(const [name,r] of Object.entries(all)) {
      const m=report.strategies[name]??={found:0,budget:0,incompatible:0,min:32,max:0,tests:0,pairs:0,ranking:0};
      m[r.status]++;
      m.min=Math.min(m.min,b.branches+r.cost.branches);
      m.max=Math.max(m.max,b.branches+r.cost.branches);
      m.tests+=r.cost.tests;m.pairs+=r.cost.pairs;m.ranking+=r.cost.ranking??0;
      assert(m.max<=32);
      if (r.tree) certify(book,views,labels,r.tree);
    }
    assert.equal(all.shortcut.status,all.inverse.status);
    assert.equal(all.shortcut.cost.branches,all.inverse.cost.branches);
    if (report.runs===1) report.example={tree:all.inverse.tree,witnesses:all.inverse.witnesses.length,
      inverse:all.inverse.cost,ranked:all.ranked.cost,direct:all.direct.cost};
  }
  return report;
}

export function comparison() {
  const book=compileAtlas();
  return {basic:evaluate(book,false),optical:evaluate(book,true)};
}
if (process.argv[1]===fileURLToPath(import.meta.url)) console.log(JSON.stringify(comparison(),null,2));
