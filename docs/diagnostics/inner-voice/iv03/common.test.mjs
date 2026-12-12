import assert from 'node:assert/strict';
import {review,repeat,fields,labels,reuse} from './common.mjs';

const trial = {
  premises:{shared:true, private:true},
  claims:[{id:'x',needs:['shared'],tested:true,witness:true},
          {id:'y',needs:['shared','private'],tested:true,witness:false}],
  goal:'y',boundary:true,handled:false
};
const base = review(trial);
assert.deepEqual(base.propose,{keep:['x'],reopen:['y'],suspend:[]});
assert.equal(base.trigger,'partial');
for(const change of [{handled:true},{boundary:false},{goal:'x'}])
  assert.equal(review({...trial,...change}).trigger,null);
for (const shared of [null,false,undefined,0,'yes']) {
  const r=review({...trial,premises:{shared,private:true}});
  assert.deepEqual(r.propose.suspend,['x','y']);
  assert.deepEqual(r.missing,{x:['shared'],y:['shared']});
}
const priv=review({...trial,premises:{shared:true}});
assert.deepEqual(priv.propose,{keep:['x'],reopen:['y'],suspend:['y']});
for(const [tested,witness,verdict] of [[false,true,'not-tested'],[null,false,'unknown'],
  [true,null,'unknown'],[true,false,'contradicted'],[true,true,'confirmed']]) {
  const r=review({...trial,claims:[trial.claims[0],{...trial.claims[1],tested,witness}]});
  assert.equal(r.verdicts.y,verdict);
  assert.equal(r.verdicts.x,'confirmed');
}
assert.throws(()=>review({...trial,goal:'z'}));
assert.throws(()=>review({...trial,claims:trial.claims.concat(trial.claims)}));
const run={repeated:true,terminal:'a',tried:['a'],comparable:true,gain:false};
for(const [patch,verdict] of [[{},'redundant'],[{gain:null},'unknown'],[{gain:true},'progress'],
  [{terminal:null},'unknown'],[{comparable:false},'unknown'],[{terminal:'b'},'new'],[{repeated:false},'first']])
  assert.equal(repeat({...run,...patch}).verdict,verdict);

const fact={session:'s',scope:'r',subject:'z',property:'p',version:'v',before:'b',after:'a',order:1,verdict:'confirmed'};
const c={session:'s',scope:'r',order:2,citations:['a'],reads:[fact],command:'c',budget:5,context:'t',alternatives:'pq'};
const twin={...c,removed:fact,command:'d'};
assert.equal(reuse(fact,c,twin),'changed');
for(const [k,v] of Object.entries({session:'other',scope:'other',order:1,citations:[]}))
  assert.equal(reuse(fact,{...c,[k]:v},twin),'none');
for(const k of ['session','scope','subject','property','version','before','after']){
  const impostor={...fact,[k]:'other'};
  assert.equal(reuse(fact,{...c,reads:[impostor]},twin),'cited');
  assert.equal(reuse(fact,c,{...twin,removed:impostor}),'used');
}
for (const [key,val] of Object.entries({command:'c',alternatives:'q',budget:4,context:'u'}))
  assert.equal(reuse(fact,c,{...twin,[key]:val}),'used');
assert.equal(reuse(fact,{...c,reads:[]},twin),'cited');
assert.equal(reuse(fact,{...c,reads:[fact,fact]},twin),'cited');
const all=Object.fromEntries(labels.map(k=>[k,'A recorded statement.']));
for(const k of labels){
  const f=fields({...all,[k]:null});
  assert.equal(f[k].status,'missing');
  assert.equal(Object.values(f).filter(x=>x.status==='orange').length,6);
}
console.log('IV-03 · partial results, scope, missing evidence, test novelty, provenance and seven independent fields OK');
