import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {Courses} from '../../src/gsa/factors/courses.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
const receipt=evidence+'U212t-commands.json.gz';

// Additional controls for the common course planner. Remove the
// pointing channel or let a different participant act on the same site.
// These are functional interventions, not new autonomous victories.
export async function testChannels(source,mode){
  const h=dispatcher(source.seed),b=bench(h,source);
  const courses=new Courses({channelTests:true,relative:true,noNetwork:true});
  const directions=mode==='edge',moves=[];
  try{
    let now=await b.prefix(0);
    let s=scan(now.frame);
    for(let i=0;i<source.steps.length*2;i++){
      const level=now.levelsCompleted+1,offers=[];
      const menu=now.availableActionIds.filter(d=>!directions||d!==6);
      s.observation=signature(now);
      courses.offer(s,menu,source.steps.length*2-i,offers);
      assert.equal(offers.length,1);
      const [plan]=offers;
      const take=mode==='substitute'&&i%2===1;
      const c=take?plan.alternate:plan.command;
      assert(c);
      if(directions||take)assert(!c.p);
      const next=await b.call({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});
      const credit=next.levelsCompleted>=level;
      const n=credit?undefined:scan(next.frame);
      const readings=courses.observe(s,n,c,credit,signature(next),take?{}:plan,next.frames);
      const accepted=readings[0];
      assert(accepted.confirmed&&!!accepted.equivalent===take);
      moves.push({level,credit,origin:s.observation,after:signature(next),command:c,
        shared:!!accepted.equivalent,match:source.steps[i]?.after===signature(next)});
      if(next.levelsCompleted===source.levels)break;
      if(credit)courses.boundary();
      s=n??scan(next.frame);now=next;
    }
    return {mode,moves,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const source=sources.find(t=>t.code==='ZIPP');
  const rows=[];
  for(const mode of ['edge','substitute']){
    const r=await testChannels(source,mode);
    console.log(mode,r.moves.length,r.moves.filter(t=>t.match).length,r.moves.filter(t=>t.credit).length,
      r.moves.filter(t=>t.shared).length);
    rows.push(r);
  }
  save(receipt,{origin:source.hash,rows});
}

import {field} from './graduate-sites.mjs';
import {visitsFor} from './success-connectors.mjs';
import {route} from '../../src/gsa/factors/visits.mjs';
import {navigation,backwardOffers} from '../../src/gsa/factors/path-options.mjs';
import {descent} from '../../src/gsa/factors/continuations.mjs';
import {forecastVisit,checkVisit,expectations} from '../../src/gsa/factors/itinerary-feedback.mjs';

const alternatives=evidence+'U212t-access.json.gz';
export async function tryEachEdge(source){
  const h=dispatcher(source.seed),b=bench(h,source),bank=visitsFor(source.code);
  assert.equal(bank.source,source.hash);
  const rows=[];
  let graph,stats,data;
  try{
    for(const r of bank.experiments){
      const {i,selected,level}=r;
      const s=scan((await b.prefix(i)).frame);
      if(!i||source.steps[i-1].level!==level){
        graph=field(s);
        stats=navigation(graph).stats;
        data=expectations(s,graph,route(graph,Infinity).steps.length);
      }
      const from=data.path.at(-1);
      const budgets=data.meters.map(t=>t.left);
      const q=backwardOffers(graph,from,budgets,stats);
      const arms=[];
      for(const item of q.options){
        const start=await b.prefix(i);
        assert.equal(signature(start),r.before);
        const to=item.to,edge=graph.edges[from].find(t=>t.to===to);
        const prediction=forecastVisit(s,data,edge);
        const suffix=to===graph.goal?[]:descent({...graph,start:to},Infinity)?.path;
        const paid=[];
        let checked;
        for(const t of [edge,...suffix??[]]){
          const [x,y]=t.command.p;
          const next=await b.call({action:t.command.d,point:{x,y}});
          const observed=signature(next);
          const credit=next.levelsCompleted>=level;
          if(!paid.length){
            assert.equal(observed,r.trials[to].result);
            checked=credit?{terminal:true}:checkVisit(scan(next.frame),data,prediction,t);
          }
          paid.push({to:t.to,observed,credit,state:next.state});
          if(credit||next.state==='GAME_OVER'||!next.availableActionIds.includes(t.command.d))break;
        }
        arms.push({to,checked,paid});
      }
      const continued=await b.prefix(i+1);
      if(continued.levelsCompleted<level){
        const edge=graph.edges[from].find(t=>t.to===selected);
        assert(checkVisit(scan(continued.frame),data,forecastVisit(s,data,edge),edge,true).compatible);
      }
      rows.push({i,level,from,budgets,selected,q,arms});
    }
    return {source:source.hash,proof:bank.proof,paid:b.costs.paid,rows};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--explore'){
  const r=await tryEachEdge(sources.find(t=>t.code==='AMZE'));
  save(alternatives,r);
  for(const [l,g] of Object.entries(Object.groupBy(r.rows,t=>t.level))){
    const a=g.flatMap(t=>t.arms);
    console.log(l,a.length,a.filter(t=>t.paid.at(-1).credit).length,
      a.filter(t=>t.checked.marker).length,g.reduce((n,t)=>n+t.q.contrasts.length,0));
  }
  console.log(r.paid);
}

export function routeEvidence(){
  const bank=visitsFor('AMZE'),a=read(alternatives);
  assert.equal(bank.proof,a.proof);assert.equal(bank.source,a.source);
  let comparable=0,contrasts=0,negative=0,unknown=0,actions=0,successes=0;
  for(const row of a.rows){
    const r=bank.experiments[row.i];
    assert.equal(row.selected,r.selected);
    const {options}=row.q;
    for(const [i,arm]of row.arms.entries()){
      const choice=options[i],actual=arm.paid.at(-1).credit;
      assert.equal(choice.to,arm.to);actions++;
      assert(arm.checked.terminal||arm.checked.marker&&arm.checked.offered);
      assert.equal(r.trials[arm.to].result,arm.paid[0].observed);
      if(actual){assert.equal(arm.paid.length,choice.cost);successes++}
      if(row.budgets.length===1){
        comparable++;assert.equal(choice.affordable[0],actual);
        if(!actual)negative++;
      }else unknown++;
      if(choice.to===r.selected)assert(choice.optimal&&actual);
    }
    for(const [x,y]of row.q.contrasts){
      const left=options.find(t=>t.to===x),right=options.find(t=>t.to===y);
      assert.equal(left.degree,right.degree);assert.notEqual(left.cost,right.cost);
      contrasts++;
    }
  }
  const pairs=read(evidence+'U212t-paired.json.gz').map(({row,decisions})=>{
    const courses=decisions.flatMap(t=>t?.modeling?.question?.course??[]);
    const measured=courses.flatMap(t=>t.access??[]);
    return {code:row.code,view:row.view,won:row.won,steps:row.steps.length,uses:measured.length,
      options:measured.flatMap(t=>t.options??t.pairs).length,
      contrasts:measured.flatMap(t=>t.contrasts??t.pairs.filter(x=>!x.same)).length,
      backward:courses.filter(t=>t.backward).length};
  });
  return {source:bank.source,proof:digest(a),comparable,contrasts,negative,unknown,actions,successes,
    paid:a.paid,pairs:pairs.filter(t=>t.code===bank.code),channels:pairs.filter(t=>t.code!==bank.code)};
}
export function channelEvidence(){
  const proof=read(receipt),ledger=read(evidence+'U211c/decisions/ZIPP.json.gz');
  assert.equal(proof.origin,ledger.head.origin);
  const controlled=proof.rows.map(({mode,moves})=>{
    let shared=0,credits=0;
    assert.equal(moves.length,ledger.events.length);
    for(const [i,t]of moves.entries()){
      const {proposal:p,observation:o}=ledger.events[i];
      assert(t.match&&p.before===t.origin&&o.after===t.after&&o.credit===t.credit);
      if(mode==='edge')assert(!t.command.p);
      if(t.shared)shared++;
      if(t.credit)credits++;
    }
    return {mode,shared,credits,commands:moves.length};
  });
  let pairs=0,distinct=0,old=0,movies=0;
  for(const t of ledger.events){
    const {facts:f}=t.proposal;
    for(const [i,u] of f.candidates.entries()){
      const v=t.observation.detail.comparisons[i];
      assert.equal(v.to,u.to);assert.equal(u.same,v.walk===v.point);
      if(u.removed)old++;
      if(!v.filmsEqual)movies++;
      if(!u.same){
        assert.equal(u.point,'truncate');assert.equal(u.walk,'inaccessible');
        assert.equal(v.walk,t.proposal.before);
        distinct++;
      }
      pairs++;
    }
  }
  return {source:proof.origin,proof:ledger.summary.proof,controls:digest(proof),controlled,pairs,old,distinct,movies};
}
