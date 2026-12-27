// Prospective proposals: no altered outcome or interpretation is an input.
// Prior exercises are only used to exclude exact duplicate action sequences.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {folder,games,variant} from './oracle-archive.mjs';
import {lessonSource,priorFile,priorEffects} from './revision-priors.mjs';
import {contrastingPlans,anticipateRevision,restrictedTerms,retainTerms} from '../../src/gsa/factors/plan-contrasts.mjs';

export const proposalFile=evidence+'U170-design.json.gz';
export function proposals(cache,priors){
  const plans={};
  for(const code of Object.keys(games).sort()){
    const {materials,tape,path,plan}=lessonSource(code,cache);
    const probes=[];
    const split=priors.splits.findIndex(s=>s.test.includes(code));
    const {models}=priors.splits[split];
    for(const {n:level}of games[code].levels){
      const steps=path(level);
      const prior=materials.flatMap(([p])=>p?.probes??[]).filter(p=>p.level===level);
      const exercised=new Set(prior.map(p=>JSON.stringify(variant(p.control??steps,p.edits))));
      const effects=priorEffects(tape,level,steps);
      const pair=contrastingPlans(models.all,steps,effects,seq=>!exercised.has(JSON.stringify(seq)));
      assert(pair,code+' no pair '+level);
      for(const choice of pair){
        const alternatives=Object.fromEntries(['base','volume','commands'].map(k=>[k,anticipateRevision(models[k],choice.mask).chance]));
        probes.push({level,...choice,alternatives,...!tape[level-1].won&&{control:steps}});
      }
    }
    plans[code]={split,...plan?.corrections&&{corrections:plan.corrections},probes};
  }
  return {protocol:'prospective-pair',prior:digest(priors),archive:digest(read(folder+'sources.json')),plans};
}
export function verifyDesign(design,priors){
  assert.equal(design.protocol,'prospective-pair');
  assert.equal(design.prior,digest(priors));
  assert.equal(design.archive,digest(read(folder+'sources.json')));
  assert.deepEqual(Object.keys(design.plans),Object.keys(games).sort());
  const counts={total:0,ranked:0,differentVerdict:0,kinds:{}};
  for(const [code,{probes,split}]of Object.entries(design.plans)){
    const {models,test,train}=priors.splits[split];
    assert(test.includes(code)&&!train.includes(code));
    assert.equal(probes.length,2*games[code].levels.length);
    for(let i=0;i<probes.length;i+=2){
      const [a,b]=probes.slice(i,i+2);
      for(const p of [a,b]){
        assert.equal(p.level,1+i/2);
        assert.equal(p.predict,p.chance>=.5);
        assert.deepEqual(anticipateRevision(models.all,p.mask),{chance:p.chance,proof:p.proof});
        for(const k of ['base','volume','commands'])
          assert.equal(p.alternatives[k],anticipateRevision(models[k],p.mask).chance);
      }
      assert.equal(a.kind,b.kind);assert.notDeepEqual(a.edits,b.edits);
      assert.deepEqual(a.control,b.control);
      assert.deepEqual(retainTerms(a.mask,restrictedTerms.volume),retainTerms(b.mask,restrictedTerms.volume));
      assert.equal(a.alternatives.volume,b.alternatives.volume);
      assert(a.chance>=b.chance);
      counts.total++;counts.ranked+=+(a.chance>b.chance);
      if(a.predict!==b.predict)counts.differentVerdict++;
      counts.kinds[a.kind]=(counts.kinds[a.kind]??0)+1;
    }
  }
  return counts;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',cache]=process.argv.slice(2);
  const make=mode==='--write';
  assert(make?cache:mode==='--check');
  const priors=read(priorFile);
  const plan=cache?proposals(cache,priors):read(proposalFile);
  const counts=verifyDesign(plan,priors);
  if(make)save(proposalFile,plan);
  else assert.equal(digest(plan),digest(read(proposalFile)));
  console.log(digest(plan),counts);
}
