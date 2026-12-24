// Cross-fit prospective transfers. The source games have all been played
// with empty statistical banks. All selection happens before dispatch, in
// the evaluator. The pilot receives anonymous structural episodes only.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,game,read,save } from './harness.mjs';
import { packet } from './heritage.mjs';
import { bankKeys,experiences } from './restrict.mjs';
import { projectEpisodes } from '../../src/gsa/episode-memory.mjs';

const target=evidence+'U59b-register.json';
const key=bankKeys.episodes;
const path=evidence+'U59a-experiences.json';
const prior=read(evidence+'U56-separation.json').summaries;

// If possible use two independent donors inside one permitted family.
// Never search for a pair using performance in the recipient environment.
export function samples(name,records) {
  assert(experiences.includes(name));
  const xs=records.filter(x=>x.event.step[0]);
  const ys=records.filter(x=>x.event.step[1]);
  const partners=(a,b)=>a.group===b.group&&a.code!==b.code;
  let x=xs.find(a=>ys.some(b=>partners(a,b))),y;
  if(x)y=ys.find(b=>partners(x,b));
  else{
    x=xs.find(a=>ys.some(b=>a.group===b.group));
    if(x)y=ys.find(b=>x.group===b.group);
  }
  // Empty arms remain empty if a cohort has no eligible variation.
  const pair=x&&y?[x,y]:[];
  switch(name){
    case 'minimalpair':return pair;
    case 'minimalx':return pair.slice(0,1);
    case 'minimaly':return pair.slice(1);
    case 'replicatedx':return pair.map(()=>x);
    case 'horizontals':return xs;
    case 'verticals':return ys;
    case 'unfinishedonly':return records.filter(x=>!x.finished);
    default:return records;
  }
}

export function eligible({test,train,folds},powers) {
  const groups=new Map(folds.map((f,i)=>[f,i+1]));
  assert.equal(groups.size,folds.length);
  assert(test.every(c=>!train.includes(c)&&!groups.has(game.get(c).fold)));
  assert(train.every(c=>groups.has(game.get(c).fold)));
  const ids=new Set();
  const entries=[];
  for(const {code,fold,finished,events,accepted}of powers){
    assert.equal(game.get(code).fold,fold);
    assert.equal(groups.has(fold),train.includes(code));
    if(!groups.has(fold))continue;
    const group=groups.get(fold);
    assert.equal(projectEpisodes(events,group).length,accepted);
    for(const event of events){
      if(event.result!=='advance-together')continue;
      const id=code+'/'+event.seq;
      assert(!ids.has(id));
      ids.add(id);
      entries.push({group,event,code,finished});
    }
  }
  return entries;
}

const reindex=(x,i)=>({...x,ticket:i,from:'before/'+i,to:'after/'+i});
export function project(name,records,blank,full) {
  const chosen=samples(name,records);
  const retained=name==='refitted'?full[key].filter(t=>t.kind!=='contact'||t.end!==t.body):[];
  const data=(name==='refitted'||name==='renewed')?full:blank;
  assert(!blank[key].length);
  const fresh=chosen.map(({event,group},i)=>{
    const [role]=projectEpisodes([event],group,retained.length+i);
    // Negative control with the same directions and counts, opposite
    // incidence. A drag cannot justify the prediction of a push.
    return name==='reversed'?{...role,body:-role.end,dest:0}:role;
  });
  const tables={...data,[key]:retained.map(reindex).concat(fresh)};
  const sources=chosen.map(({code,event})=>[code,event.seq]);
  const registration={digest:digest(tables),retained:retained.length,sources,
    donors:new Set(chosen.map(t=>t.code)).size,groups:new Set(chosen.map(t=>t.group)).size};
  return {tables,registration};
}

const cache=new Map();
function bundle(i){
  if(cache.has(i))return cache.get(i);
  const row=prior[i],code=row.test[0];
  const ledger=read(path);
  assert.equal(ledger.source.policy,'counted-nobanks-recording');
  assert.equal(ledger.source.view,'native');
  assert.equal(ledger.source.set,'all');
  const records=eligible(row,ledger.powers);
  const blank=packet('isolated',code),full=packet('filtered',code);
  assert.equal(digest(blank),row.arms.isolated.digest);
  assert.equal(digest(full),row.arms.filtered.digest);
  const arms=new Map(experiences.map(name=>[name,project(name,records,blank,full)]));
  cache.set(i,arms);
  return arms;
}
export function experiencePacket(name,code) {
  assert(experiences.includes(name));
  const i=prior.findIndex(r=>r.test.includes(code));
  assert(i>=0);
  return bundle(i).get(name).tables;
}

export function register(){
  return prior.map(({test},i)=>{
    const arms=Object.fromEntries([...bundle(i)].map(([name,v])=>[name,v.registration]));
    return {test,ledger:digest(read(path)),arms};
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=register();
  if(process.argv.includes('--write'))save(target,result);
  assert.deepEqual(read(target),result);
  for(const {test,arms}of result)console.log(test.length,arms.firsthand.donors,
    arms.firsthand.sources.length,arms.minimalpair.sources,arms.unfinishedonly.sources.length);
}
