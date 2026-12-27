// Challenge on paths never used as earlier contrasts. One pair per
// intervention type per level. Questions are chosen without knowing any
// model's score: deterministic shuffling, then first two eligible variants.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {rosters,priorFile} from './revision-priors.mjs';
import {games,variant} from './oracle-archive.mjs';
import {material,trainingFile,predictions} from './effect-conditions.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {dependencyKind,effectMask} from '../../src/gsa/factors/effect-conditions.mjs';
import {editMask,retainTerms,restrictedTerms} from '../../src/gsa/factors/plan-contrasts.mjs';

export const designFile=evidence+'U172-design.json.gz';
const point=Array.isArray;
const direction=a=>Number.isInteger(a)&&a>0&&a<5;
const key=a=>JSON.stringify(a);
const right=(x,y)=>x!==undefined&&y!==undefined&&key(x)!==key(y);

// Interior, equal-size removals. Adjacent transpositions. Changes of arrow.
// Position substitutions between known controls. Perturbations at equal
// distances from the original point, with the point itself held fixed.
export function questions(plan,seen,bounds=[64,64],menu=[]){
  const bins=new Map(),done=new Set([...seen,key(plan)]);
  function offer(kind,at,n,args=[]){
    if(plan.slice(at,at+n).some(x=>typeof x==='string'))return;
    if(args.length&&!right(plan[at],args[0]))return;
    const modified=plan.toSpliced(at,n,...args);
    if(!right(modified[at],plan[at]))return;
    const id=key(modified);
    if(done.has(id))return;
    const d=point(modified[at])?6:modified[at];
    if(menu[at]&&!menu[at].includes(d))return;
    done.add(id);
    const bucket=[kind,n,+!at,+(at+n===plan.length),...(kind==='offset'?[at,Math.abs(args[0][0]-plan[at][0])+Math.abs(args[0][1]-plan[at][1])]:[])].join('.');
    if(!bins.has(bucket))bins.set(bucket,[]);
    const edits=[[at+1,n,...args]];
    const task=dependencyKind(plan,edits);
    if(task)bins.get(bucket).push({task,kind,edits});
  }
  for(const [i,a]of plan.entries()){
    if(typeof a==='string')continue;
    for(const n of [1,2])if(i+n<plan.length&&i)offer('omit',i,n);
    if(i+1<plan.length)offer('swap',i,2,[plan[i+1],a]);
    if(direction(a))for(let d=1;d<=4;d++){
      if(menu[i]?.includes(d)||!menu[i]&&plan.includes(d))offer('turn',i,1,[d]);
    }
    if(!point(a))continue;
    for(const radius of [1,2,4]){
      for(const [x,y]of unit.slice(1)){
        const p=[a[0]+radius*x,a[1]+radius*y];
        if(p.every((z,k)=>z>=0&&z<bounds[k]))offer('offset',i,1,[p]);
      }
    }
    for(const j of [i-1,i+1,i-2,i+2,0,plan.length-1])if(point(plan[j]))offer('otherSite',i,1,[plan[j]]);
  }
  // The salt does not refer to a source, identity, credit or parameter.
  // The same plan will enumerate the same candidates on every machine.
  const chosen=new Map();
  for(const [bucket,variants]of bins){
    if(variants.length<2)continue;
    const kind=variants[0].kind;
    const rank=digest([plan.length,bucket]);
    if(chosen.has(kind)&&chosen.get(kind).rank<rank)continue;
    const order=variants.map(v=>[digest([bucket,v.edits]),v]).sort(([a],[b])=>a<b?-1:a>b?1:0);
    chosen.set(kind,{rank,pair:order.slice(0,2).map(t=>t[1])});
  }
  return [...chosen.values()].flatMap(t=>t.pair);
}

export function propose(cache,learning,first){
  const plans={};
  for(const code of Object.keys(games).sort()){
    const {tape,path,plan,episode,sources}=material(code,cache);
    const probes=[];
    const split=rosters.findIndex(r=>r.test.includes(code));
    const repairs=[];
    for(const {n:level}of games[code].levels){
      const ep=episode(level),t=tape[level-1];
      const history=sources.flatMap(([group])=>group?.probes??[]).filter(p=>p.level===level);
      const seen=history.map(p=>key(variant(p.control??path(level),p.edits)));
      if(!t.won)repairs.push({level,control:ep.plan});
      const proposals=questions(ep.plan,seen,[64,64],t.won?t.steps.map(s=>s.allowed):[]);
      for(const q of proposals){
        const mask=effectMask(ep,q.edits),original=editMask(ep.plan,q.edits,ep.effects);
        const estimates=predictions(learning.learners[split],first.splits[split].models.all,{...q,mask,original});
        probes.push({level,...q,mask,original,...estimates,predict:estimates.chance>=.5,...!t.won&&{control:ep.plan}});
      }
    }
    assert(probes.length,code);
    plans[code]={split,...repairs.length&&{repairs},...plan?.corrections&&{corrections:plan.corrections},probes};
  }
  return {protocol:'effect-conditions',learned:digest(learning),plans};
}

export function validate(d,learning,first){
  assert.equal(d.protocol,'effect-conditions');
  assert.equal(d.learned,digest(learning));
  assert.equal(learning.source,digest(first));
  assert.deepEqual(Object.keys(d.plans),Object.keys(games).sort());
  const total={games:0,levels:0,pairs:0,ranked:0,kinds:{}};
  for(const [code,{probes,split}]of Object.entries(d.plans)){
    assert(rosters[split].test.includes(code)&&!rosters[split].train.includes(code));
    assert.equal(probes.length%2,0);
    total.games++;
    total.levels+=new Set(probes.map(p=>p.level)).size;
    for(const p of probes){
      const q=predictions(learning.learners[split],first.splits[split].models.all,p);
      for(const k in q)assert.deepEqual(q[k],p[k]);
      assert.equal(p.predict,p.chance>=.5);
    }
    for(let i=0;i<probes.length;i+=2){
      const a=probes[i],b=probes[i+1];
      assert.equal(a.level,b.level);assert.equal(a.kind,b.kind);
      assert.equal(a.task,b.task);assert.notDeepEqual(a.edits,b.edits);
      assert.equal(retainTerms(a.original,restrictedTerms.volume),retainTerms(b.original,restrictedTerms.volume));
      if(a.kind==='offset')assert.equal(a.edits[0][0],b.edits[0][0]);
      total.pairs++;total.ranked+=+(a.chance!==b.chance);
      total.kinds[a.kind]=(total.kinds[a.kind]??0)+1;
    }
  }
  return total;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',cache]=process.argv.slice(2);
  const build=mode==='--write';assert(build?cache:mode==='--check');
  const training=read(trainingFile),first=read(priorFile);
  const d=cache?propose(cache,training,first):read(designFile);
  const totals=validate(d,training,first);
  if(build)save(designFile,d);
  else assert.equal(digest(d),digest(read(designFile)));
  console.log(digest(d),totals);
}
