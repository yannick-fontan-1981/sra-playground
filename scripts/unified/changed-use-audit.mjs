// Does a relation learned elsewhere predict which intervention is worth
// investigating? Candidate generation and its labels are kept separate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {candidates,positions} from './order-experiments.mjs';
import {scan,period} from '../../src/gsa/factors/scene.mjs';
import {induce} from '../../src/gsa/factors/induction.mjs';
import {kinds,relations,effects,situation,invite} from '../../src/gsa/factors/changed-use.mjs';

const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const avg=(a,f)=>a.length?sum(a,f)/a.length:0;
const round=x=>Math.round(x*1000)/1000;
const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const mode=m=>m.includes(6)?m.some(k=>k<6)?'mixed':'click':'other';
export function equivalentOpening(frame){
  const height=frame.length,width=frame[0].length;
  const scale=period(width,height,(x,y)=>frame[y][x]);
  const keys=[];
  for(const swap of [false,true])for(const flip of [false,true])for(const mirror of [false,true]){
    const colors=new Map();
    const w=(swap?height:width)/scale,h=(swap?width:height)/scale;
    const indices=[w,h];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(flip?w-1-x:x)*scale,j=(mirror?h-1-y:y)*scale;
      const c=swap?frame[i][j]:frame[j][i];
      if(!colors.has(c))colors.set(c,colors.size);
      indices.push(colors.get(c));
    }
    keys.push(digest(indices));
  }
  return keys.sort()[0];
}
export const readings={
  order:q=>q.orderMatters===true,
  activated:q=>!!q.after&&!q.before.changed&&q.after.changed,
  deactivated:q=>!!q.after&&q.before.changed&&!q.after.changed,
  forwardCredit:q=>q.jointCredit>0,
  reverseCredit:q=>q.jointCredit<0
};
const metrics=['order','activated','forwardCredit'];
const vocabularies={kinds,relations,effects};
const labels=t=>Object.fromEntries(Object.entries(readings).map(([k,f])=>[k,Number(f(t))]));
export function natural(examples){
  const last=new Map();
  let silent=0,reactivated=0,still=0,actions=0;
  for(const e of examples){
    if(e.action==='reset'||e.action==='undo'){
      if(e.action==='reset')last.clear();
      continue;
    }
    const k=JSON.stringify(input(e));
    actions++;
    if(!e.changed)silent++;
    if(last.get(k)===false)e.changed?reactivated++:still++;
    last.set(k,e.changed);
    if(e.credit)last.clear();
  }
  return {actions,silent,reactivated,still};
}

export function extract(dir,out){
  const cohorts=read(evidence+'U28-bank.json.gz').cohorts;
  const group=new Map(cohorts.flatMap(({test},i)=>test.map(c=>[c,i])));
  return successes.map(code=>{
    const t=read(join(out,code+'.json.gz'));
    assert.equal(code,t.code);
    const cache=read(join(dir,code+'.json.gz'));
    assert.equal(t.fixture,digest(cache.examples));assert.equal(cache.hash,t.hash);
    const basis=equivalentOpening(cache.examples[0].view);
    const tasks=t.records.map(row=>{
      const {i,b,offered,trials}=row;
      assert(positions.includes(i));
      const now=cache.examples[i],next=cache.examples[i+1];
      assert(!now.credit);assert.deepEqual(input(b),input(now));
      const options=candidates(now.view,now.menu,b);
      assert.equal(digest(options),row.menu);assert.equal(options.length,offered);
      assert.deepEqual(trials.map(t=>t.a),options);
      const before=scan(now.view),after=scan(next.view);
      const initial=situation(before,input(b)),observed=situation(before,input(b),after);
      const choices=options.map((a,j)=>{
        const x=input(a),mask=observed(x),q=trials[j];
        assert.equal(mask&((1<<relations.length)-1),initial(x)&((1<<relations.length)-1));
        return {mask,index:j,complete:!q.incomplete,marks:labels(q)};
      });
      return {i,mode:mode(now.menu),choices};
    });
    const fold=group.get(code);assert(Number.isInteger(fold));
    return {code,fold,basis,tasks:tasks.filter(t=>t.choices.length),empty:tasks.filter(t=>!t.choices.length).length,
      hash:t.hash,trialHash:digest(t),actions:t.actions,starts:t.starts,natural:natural(cache.examples)};
  });
}
export const donorsFor=(games,t)=>games.filter(q=>q.code!==t.code&&q.fold!==t.fold&&q.basis!==t.basis&&q.tasks.length);
export function learn(donors,metric,vocabulary){
  return induce(donors.map(game=>game.tasks.flatMap(({choices})=>choices.map(t=>{
    const w=1/(game.tasks.length*choices.length);
    return {mask:t.mask,pos:w*t.marks[metric],neg:w*(1-t.marks[metric])};
  }))),{vocabulary});
}
const maxOn=(choices,label)=>Math.max(...choices.map(t=>t.marks[label]));
function score(target,donors){
  const trees=Object.fromEntries(metrics.map(label=>[label,Object.fromEntries(Object.entries(vocabularies)
    .map(([k,v])=>[k,learn(donors,label,v)]))]));
  const menus=target.tasks.map(({i,mode,choices})=>{
    const results={};
    for(const label of metrics){
      const result={first:choices[0].marks[label],uniform:avg(choices,t=>t.marks[label]),ceiling:maxOn(choices,label)};
      const picked={};
      for(const [k,v]of Object.entries(vocabularies)){
        const best=invite(trees[label][k],v,choices,t=>t.mask);
        result[k]=avg(best,t=>t.t.marks[label]);
        picked[k]={indices:best.map(t=>t.t.index),belief:best[0].belief};
      }
      results[label]={result,picked};
    }
    return {i,mode,choices,results};
  });
  return {code:target.code,fold:target.fold,donorCount:donors.length,donorDigest:digest(donors.map(t=>t.hash)),
    menus,trees};
}
function aggregate(menus){
  const options=menus.flatMap(t=>t.choices);
  const hits=Object.fromEntries(Object.keys(readings).map(label=>[label,{
    pairs:sum(options,t=>t.marks[label]),menus:sum(menus,t=>maxOn(t.choices,label)),
    games:new Set(menus.filter(t=>maxOn(t.choices,label)).map(t=>t.code)).size
  }]));
  const selected=Object.fromEntries(metrics.map(label=>{
    const perGame=new Map();
    for(const t of menus){
      const v=t.results[label].result;
      const e=perGame.get(t.code)??{kinds:0,relations:0,effects:0,uniform:0};
      for(const k of Object.keys(e))e[k]+=v[k];
      perGame.set(t.code,e);
    }
    const delta=(a,b)=>{
      const diffs=[...perGame.values()].map(q=>q[a]-q[b]);
      const up=diffs.filter(t=>t>1e-8).length,down=diffs.filter(t=>t< -1e-8).length;
      return {up,down,tied:diffs.length-up-down};
    };
    const totals=Object.fromEntries(['first','uniform','kinds','relations','effects','ceiling']
      .map(k=>[k,round(sum(menus,t=>t.results[label].result[k]))]));
    return [label,{...totals,
      overUniform:delta('effects','uniform'),overKinds:delta('effects','kinds'),overRelations:delta('effects','relations')}];
  }));
  return {games:new Set(menus.map(t=>t.code)).size,menus:menus.length,pairs:options.length,
    comparable:options.filter(t=>t.complete).length,hits,selected};
}
export function audit(games){
  const results=games.map(t=>score(t,donorsFor(games,t)));
  const menus=results.flatMap(t=>t.menus.map(q=>({...q,code:t.code})));
  const natural=Object.fromEntries(['actions','silent','reactivated','still'].map(k=>[k,sum(games,t=>t.natural[k])]));
  const group=(list,key)=>Object.fromEntries(list.map(k=>[k,aggregate(menus.filter(t=>t[key]===k))]));
  const summary={scope:'Offline order trials on admitted native successes. Averages over tied choices. No new solution or change to player.',
    protocol:digest(read(evidence+'U435c-protocol.json')),hashes:digest(games.map(t=>t.trialHash)),
    natural,starts:sum(games,t=>t.starts),gestures:sum(games,t=>t.actions),empty:sum(games,t=>t.empty),
    excludedByAppearance:sum(games,t=>games.filter(q=>q.fold!==t.fold&&q.basis===t.basis).length),
    donors:[Math.min(...results.map(t=>t.donorCount)),Math.max(...results.map(t=>t.donorCount))],
    total:aggregate(menus),modes:group(['click','mixed','other'],'mode'),positions:group(positions,'i')};
  return {summary,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out,tag]=process.argv.slice(2);
  assert(/^U[0-9]+[a-z]$/.test(tag));
  const {summary,results}=audit(extract(dir,out));
  console.log(JSON.stringify(summary.total));
  const records=successes.map(code=>read(join(out,code+'.json.gz')));
  save(evidence+tag+'-orders.json.gz',{summary,results,records});
  save(evidence+tag+'-orders.json',summary);
}
