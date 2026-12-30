// Offline examiner. Use --design before freezing the generator. Only a
// committed, identical generator can create the separate reserved record.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {digest,read,save,sum} from './harness.mjs';
import {project} from './transport-widening.mjs';
import {inverseProblem} from './widening-inquiry.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {transport} from '../../src/gsa/factors/finite-transport.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {routeCase,prefixCase} from './transport-enumeration.mjs';
import {distributionCase,exchangeCase} from './transport-conditions.mjs';

const root='docs/unified/transport/',reserved=root+'reserve.json.gz';
const own=['reserve','conditions','enumeration','widening'].map(t=>'scripts/unified/transport-'+t+'.mjs');
const sources=[root+'reserve.md',root+'contrats.json',...own,
  'scripts/unified/widening-inquiry.mjs',
  ...['projection.ts','deadlock-proofs.ts','verified-continuation.ts','exclusive-resources.ts','incidence-capacity.ts',
    'transport/memory.ts','transport/options.ts'].map(f=>'src/gsa/'+f),
  ...['finite-transport','finite-relations','variation-programs','inquiry-methods','reserved-prefixes',
    'reserved-route','confirmed-distribution','allocation','relocation','admission'].map(f=>'src/gsa/factors/'+f+'.mjs')];

const fingerprint=text=>digest(text.replaceAll('\r\n','\n'));
function inventory(load){
  return Object.fromEntries(sources.map(file=>[file,fingerprint(load(file))]));
}

export function world(seed,family,index,closed){
  const key=digest([seed,family,index]);
  let offset=0;
  const draw=n=>parseInt(digest([key,offset++]).slice(0,12),16)%n;
  const shuffle=input=>{
    const a=input.slice();
    for(let i=a.length-1;i>0;i--){
      const t=draw(i+1);
      [a[i],a[t]]=[a[t],a[i]];
    }
    return a;
  };
  return {size:(closed?6:3)+index%3,index,draw,shuffle};
}
function renaming(seed,closed){
  const {gestures,techniques}=read(root+'contrats.json');
  const rows=[];
  for(const x of gestures.concat(techniques)){
    const row=project(x,gestures.includes(x)?'gesture':'source');
    for(const index of indices(closed?16:4)){
      const {draw,shuffle}=world(seed,row.origin,index,closed);
      const map={unit:closed?8+draw(16):1+draw(6),orientation:draw(2)?1:-1,
        offset:(draw(2)?1:-1)*(closed?201+draw(3000):draw(97))};
      const order=shuffle([0,1]);
      const input=order.map(i=>transport(row.contract.formula,row.samples[i],map));
      const expected=input.map((a,k)=>a.encode(row.expected[order[k]]));
      const samples=input.map(({values,law})=>({values,law}));
      const forecasts=samples.map(t=>derive(row.contract.formula,t.values,t.law));
      const decision=inverseProblem({...row,samples,expected},draw(2));
      assert.deepEqual(forecasts,expected);
      assert(decision.solved);
      rows.push({origin:row.origin,map,order,input:digest(samples),forecast:digest(forecasts),
        chosen:decision.picks.map(t=>t.choice)});
    }
  }
  return {count:rows.length,distinct:new Set(rows.map(t=>t.input)).size,rows};
}
const count=(rows,key)=>sum(rows,r=>Number(!!r[key]));
const distinct=rows=>new Set(rows.map(t=>digest(t.input))).size;
export function experiment(seed='development'){
  const closed=seed!=='development';
  if(closed)assert.match(seed,/^[a-f0-9]{40}$/);
  const cases={},measurements={};
  for(const [name,run] of Object.entries({route:routeCase,prefix:prefixCase,distribution:distributionCase,exchange:exchangeCase})){
    const rows=indices(closed?128:36).map(index=>run(world(seed,name,index,closed)));
    cases[name]=rows;
    const rejected=count(rows,'rejected'),unresolved=count(rows,'unresolved');
    const summary={
      route:()=>({rejected,unresolved,paths:sum(rows,r=>r.paths),extra:sum(rows,r=>r.extra),refused:sum(rows,r=>r.refused)}),
      prefix:()=>({rejected,unresolved,order:count(rows,'lostOrder'),solutions:sum(rows,r=>r.solutions),
        extra:sum(rows,r=>r.extra),removed:sum(rows,r=>r.removed),priorities:count(rows,'priority')}),
      distribution:()=>({paid:sum(rows,r=>r.input.cost),restored:sum(rows,r=>r.restored),
        probes:sum(rows,r=>r.trial.record.length),spent:sum(rows,r=>r.trial.spent),
        masked:count(rows,'masked'),conflict:count(rows,'conflict')}),
      exchange:()=>({accepted:sum(rows,r=>r.accepted),reused:sum(rows,r=>r.hits-r.accepted),
        rejected:sum(rows,r=>r.rejected),returned:rows.filter(r=>!r.balance).length})
    };
    measurements[name]={count:rows.length,distinct:distinct(rows),...summary[name]()};
  }
  const representations=renaming(seed,closed);
  return {seed,closed,sources:inventory(f=>readFileSync(f,'utf8')),measurements,representations,cases};
}
if(import.meta.main){
  const [mode='--check',sha]=process.argv.slice(2);
  assert(['--design','--reserve','--check'].includes(mode));
  const record=mode==='--check'?read(reserved):undefined;
  if(mode==='--reserve'){
    assert(!existsSync(reserved));
    assert.match(sha,/^[a-f0-9]{40}$/);
    const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true});
    assert.equal(git('rev-parse','HEAD').trim(),sha);
    assert.deepEqual(inventory(f=>git('show',sha+':'+f)),inventory(f=>readFileSync(f,'utf8')));
  }
  if(record)assert(record.closed&&/^[a-f0-9]{40}$/.test(record.seed));
  const report=experiment(mode==='--design'?'development':record?.seed??sha);
  if(mode==='--reserve')save(reserved,report);
  if(record)assert.equal(digest(record),digest(report));
  const {count,distinct}=report.representations;
  console.log(digest(report),{count,distinct},report.measurements);
}
