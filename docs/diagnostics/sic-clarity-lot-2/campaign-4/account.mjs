// Only count signed locations after the comparator has matched their native certificates.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

const read=path=>JSON.parse(readFileSync(path));
const local=name=>new URL(name,import.meta.url);
const save=(name,value)=>writeFileSync(local(name+'.json'),JSON.stringify(value,null,2)+'\n');
const registryPath=process.argv.includes('--archive-c4')?join(process.argv[2],'field-reviews.json'):'src/sic/exact-field-reviews.json';
const baseline=read(local('baseline.json')), current=read(registryPath);
const frozen=read(join(process.env.LOT2_BASE??'/tmp/c3','src/sic/exact-field-reviews.json'));
const {reports,unresolved}=read(join(process.argv[2],'account.json'));
const {archives}=read(local('sources.json'));
const verdict=read(local('admissions.json'));
const scores=read(local('scores.json'));
assert.equal(reports.length,22);
assert.deepEqual(unresolved,[]);
const {fields}=baseline, remaining={}, rows=[];
const sum=a=>a.reduce((v,w)=>v+w,0), totals={};
const inventory=(game,actions,registry)=>{
  const count=[0,0,0,0], white=[0,0,0];
  for(let n=0;n<actions;n++){
    const a=fields.map((f,i)=>{
      const signed=!!registry[game]?.[f]?.[n];if(signed)white[i]++;
      return Number(signed);
    });
    count[sum(a)]++;
  }
  return {white,orange:white.map(n=>actions-n),count};
};
const ranges=list=>{
  const runs=[];
  for(const n of list){
    const end=runs.at(-1);
    if(end && end[1]+1===n)end[1]=n;
    else runs.push([n,n]);
  }
  return runs.map(([a,b])=>a===b?String(a):[a,b].join('-')).join(',');
};
for(const [game,score] of Object.entries(scores)){
  const base=baseline.rows.find(r=>r.game===game), rep=reports.find(r=>r.game===game);
  const receipt=archives.find(a=>a.games.includes(game));
  const {actions,levels}=base;
  const before=inventory(game,actions,frozen), after=inventory(game,actions,current);
  assert.equal(receipt.source,rep.source);
  assert.deepEqual(base.white,before.white);
  assert.deepEqual(fields.map(f=>rep.fields[f].after),after.white);
  assert.deepEqual(fields.map(f=>rep.fields[f].before),before.white);
  remaining[game]={};
  for(const f of fields){
    const missing=[];
    for(let n=0;n<actions;n++)if(!current[game]?.[f]?.[n]){
      assert.ok(!frozen[game]?.[f]?.[n]);missing.push(n+1);
    }
    remaining[game][f]=ranges(missing);
  }
  rows.push({game,levels,actions,scoreBefore:base.score,scoreAfter:score,before,after,
    newWhite:sum(after.white)-sum(before.white),reworded:rep.reworded,rebound:rep.rebound,artifact:receipt.artifact});
}
assert.equal(rows.length,22);
for(const game of new Set([...Object.keys(frozen),...Object.keys(current)]))
  if(!(game in scores))assert.deepEqual(current[game],frozen[game],game);
for(const field of ['levels','actions','newWhite','reworded','rebound'])totals[field]=sum(rows.map(r=>r[field]));
for(const period of ['before','after']){
  const part={};
  for(const field of ['white','orange','count'])part[field]=rows[0][period][field].map((_,i)=>sum(rows.map(r=>r[period][field][i])));
  part.totalWhite=sum(part.white);part.totalOrange=sum(part.orange);
  part.coverage=+(100*part.totalWhite/(3*totals.actions)).toFixed(4);
  part.mean=+(sum(rows.map(r=>period==='before'?r.scoreBefore:r.scoreAfter))/rows.length).toFixed(4);
  totals[period]=part;
}
assert.equal(totals.before.totalWhite,8421);
assert.equal(totals.before.count[3],1520);
assert.equal(totals.newWhite+totals.reworded,verdict.accepted.length);
assert.equal(totals.rebound+totals.reworded,verdict.renewals.length);
const registrySha256=createHash('sha256').update(readFileSync(registryPath)).digest('hex');
save('account',{registrySha256,fields,totals,reports});
save('remaining',{notation:'Numéros globaux des actions, bornes incluses. Une chaîne vide indique zéro champ hérité.',games:remaining});
save('review-index',{fields,registrySha256,prior:baseline.source,totals,rows});
console.log(totals);
