// Cross-fit the new public records from zero. None of the old game
// statistics is blended into this treatment. Family identity disappears
// after exclusion, before a table is passed to the decision process.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { combine } from '../hid/distill.mjs';
import { read,evidence,save,digest,game,sum,selected } from './harness.mjs';
import { experiencePacket } from './experience-bank.mjs';
import { separate } from './withdrawals.mjs';
import { sourceFile } from './self-training.mjs';
import { induced,bankKeys as keys } from './restrict.mjs';

const registerFile=evidence+'U59e-register.json';
const groups=read(evidence+'U56-separation.json').summaries;
const link=p=>p.startsWith('compose/C28/');
const cache=new Map();
export function admissible(group,rows) {
  const {test,train,folds}=group;
  assert.deepEqual(rows.map(x=>x.code).sort(),selected.all.slice().sort());
  const products=[],origins=[],support=[];
  for(const {code,fold,relations,profile} of rows){
    assert.equal(fold,game.get(code).fold);
    const group=folds.indexOf(fold)+1;
    assert.equal(group>0,train.includes(code));
    assert.equal(group===0,test.includes(code));
    if(!group)continue;
    products.push(profile);
    origins.push(code);
    for(const [path,y,n,u]of relations){
      assert(path.split('/').length===5);
      assert([y,n,u].every(i=>Number.isSafeInteger(i)&&i>=0));
      support.push({code,row:[path,group,y,n,u]});
    }
  }
  return {products,origins,support};
}
export function assemble(arm,blank,contacts,profile,support){
  assert(induced.includes(arm));
  const neutral=blank[keys.effects];
  const table={...blank,[keys.episodes]:contacts};
  const all=arm==='selftaught';
  const relations=all||arm==='selfrelations';
  const full=all||arm==='selfeffects';
  if(full||['selfactions','selfsites','selfchoices','selfoutcomes'].includes(arm)){
    const changes=full||arm==='selfoutcomes';
    table[keys.effects]={
      effects:changes?profile.effects:neutral.effects,
      actions:full||arm==='selfactions'||arm==='selfchoices'?profile.actions:neutral.actions,
      sites:full||arm==='selfsites'||arm==='selfchoices'?profile.sites:neutral.sites,
      support:changes?profile.support:neutral.support,
    };
  }
  if(relations||['onlylink','opposedlink','nolink'].includes(arm)){
    const records=support.map(x=>x.row)
      .filter(([p])=>relations||link(p)!==(arm==='nolink'))
      .map(([p,g,y,n,u])=>arm==='opposedlink'?[p,g,n,y,u]:[p,g,y,n,u]);
    table[keys.relations]={records};
  }
  return table;
}

function pack(index){
  if(cache.has(index))return cache.get(index);
  const corpus=read(sourceFile);
  assert.equal(corpus.source.policy,'counted-nobanks-recording');
  const g=groups[index],code=g.test[0];
  const provenance=read(evidence+'U59a-learning.json').games;
  assert.deepEqual(provenance.map(x=>x.code),corpus.rows.map(x=>x.code));
  const {support,products,origins}=admissible(g,corpus.rows);
  const blank=separate('defaultopen',code);
  const contacts=experiencePacket('firsthand',code)[keys.episodes];
  const profile=combine(products);
  const arms={};
  for(const a of induced)arms[a]=assemble(a,blank,contacts,profile,support);
  const value={arms,origins,support:support.filter(x=>link(x.row[0]))};
  cache.set(index,value);
  return value;
}
export function refitted(arm,code){
  assert(induced.includes(arm));
  const index=groups.findIndex(g=>g.test.includes(code));
  assert(index>=0);
  return pack(index).arms[arm];
}
export function registration(){
  const learned=read(sourceFile);
  const library=digest(learned);
  return groups.map(({test},i)=>{
    const {arms:data,origins,support}=pack(i);
    const arms=Object.fromEntries(induced.map(arm=>{
      const q=data[arm],rows=q[keys.relations].records;
      const details={digest:digest(q),episodes:q[keys.episodes].length,paths:rows.length,
        yes:sum(rows,t=>t[2]),no:sum(rows,t=>t[3]),unknown:sum(rows,t=>t[4]),
        preferences:Object.keys(q[keys.effects].actions).length,
        cues:Object.keys(q[keys.effects].sites).length,
        outcomes:Object.keys(q[keys.effects].effects).length};
      return [arm,details];
    }));
    return {test,arms,library,origins,composition:support};
  });
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const reg=registration();
  if(process.argv.includes('--write'))save(registerFile,reg);
  assert.deepEqual(reg,read(registerFile));
  for(const {test,arms,composition}of reg)console.log(test.length,arms.selftaught,
    composition.filter(t=>t.row[0].includes('/C07+C21/')&&t.row[2]+t.row[3]>0).map(t=>t.code));
}
