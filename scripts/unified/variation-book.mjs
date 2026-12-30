// Development-only search space. The same question can be posed of all
// admitted relations. Individual instantiations and controls have different
// identifiers. No proposal or constructed observation is a game verdict.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {lessons} from './directed-census.mjs';
import {investigate} from './widening-inquiry.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {cells,response,trialSequence,nextControl,describeEffects,mechanisms} from '../../src/gsa/factors/variation-programs.mjs';

export const questions=[
  ['abstraction','Abstraction','Quelle relation reste vraie quand l’apparence et l’identité changent ?'],
  ['substitution','Substitution','Qui ou quoi peut assurer la même fonction, à quelles conditions ?'],
  ['quantification','Quantification','Que devient la règle quand le nombre, le seuil ou le groupe change ?'],
  ['reciprocity','Réciprocité','Quelles responsabilités peut-on permuter tout en conservant la relation ?'],
  ['inversion','Inversion','De l’effet, quelles causes, opérations inverses ou actions contraires peut-on déduire ?'],
  ['composition','Composition','Quand un résultat peut-il alimenter, modifier ou empêcher la suite ?'],
  ['decomposition','Décomposition','Quels constituants peut-on faire varier séparément ?'],
  ['conditionality','Conditionnalité','Quelle condition minimale fait changer le résultat ?'],
  ['temporality','Temporalité','Quand l’effet commence-t-il et jusqu’à quel instant reste-t-il valide ?'],
  ['variability','Variabilité','Quelle constante apparente peut dépendre du contexte ?'],
  ['controllability','Contrôlabilité','Quelle part du changement est causée par l’intervention ?'],
  ['scale','Échelle','Que conserve le passage de la partie au tout ou du tout à la partie ?'],
  ['transposition','Transposition','Quelle autre représentation porte la même relation ?'],
  ['recursion','Récursivité','Quand peut-on réappliquer la règle à son propre résultat ?']
];
export const axes=questions.map(t=>t[0]);
const base='docs/unified/distillation/variations/';
const read=k=>JSON.parse(readFileSync(base+k+'.json','utf8'));
const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const number=n=>String(n).padStart(3,'0');
export function subjects(){
  const bindings=read('subjects');
  const bound=lessons().map(t=>{
    const {id,origin,model,principle}=t;
    const item=bindings[id];
    assert(item&&item.contract===digest([origin,model,principle]),'Stale binding '+id);
    for(const k of ['carrier','action','hit','miss','constant','readout'])
      assert(typeof item[k]==='string'&&item[k].length>8,'Missing '+k+' in '+id);
    assert.notEqual(item.hit,item.miss);
    return {...t,context:item};
  });
  assert.equal(Object.keys(bindings).length,bound.length);
  return bound;
}
export function patterns(keys=axes.filter(k=>existsSync(base+k+'.json'))){
  assert(keys.length&&new Set(keys).size===keys.length);
  const rows=[];
  for(const key of keys){
    const axis=axes.indexOf(key);assert(axis>=0);
    const groups=read(key);
    assert.equal(groups.length,10);
    const unique=new Set();
    for(const [g,{name:group,a,ideas}] of groups.entries()){
      assert.equal(ideas.length,10);
      for(const [n,t] of ideas.entries()){
        for(const values of [a,t.b]){
          assert.equal(values.length,2);
          assert(values.every(s=>typeof s==='string'&&s.length>3));
          assert.notEqual(values[0],values[1]);
        }
        const id='Q'+String(axis+1).padStart(2,'0')+'.'+number(g*10+n+1);
        const field={id,axis,key,group,a,...t};
        assert(Object.hasOwn(mechanisms,t.bits),id);
        for(const value of [t.name,t.model,t.principle,JSON.stringify([a,t.b])]){
          assert(value.trim().length>4&&!unique.has(value),id+' duplicate '+value);
          unique.add(value);
        }
        assert(t.model.length>25&&t.principle.length>25,id);
        rows.push(field);
      }
    }
  }
  return rows;
}

// The local predicate of an experiment and the actual consequence
// sought in an environment are two different readings. The link
// between them is itself a proposal to test or reject independently.
const definitions=read('criteria');
export function criterion(proposal){
  const key=proposal.id+'~'+digest(proposal).slice(0,16);
  const value=definitions[key];
  assert(typeof value==='string'&&value.length>=12,'Missing or stale predicate '+proposal.id);
  return value;
}
export function criteria(ideas=patterns()){
  const items=ideas.map(t=>[t.id,criterion(t)]);
  assert.equal(items.length,Object.keys(definitions).length);
  assert.equal(new Set(items.map(t=>t[1])).size,items.length);
  return Object.fromEntries(items);
}

export function methodTest(row){
  const {method,formula}=row.contract;
  const answers=row.samples.map(t=>derive(formula,t.values,t.law));
  assert.deepEqual(answers,row.expected);
  // Seed affects presentation order, never the chosen answer.
  const choices=[0,1].map(i=>[0,1].map(seed=>investigate(method,answers,answers[1-i],answers[i],seed)));
  assert.deepEqual(choices,[[0,0],[1,1]]);
  return {method,formula,answers,choices};
}

export function lawTest(bits){
  const description=describeEffects(bits);
  assert.equal(description.values.join(''),bits);
  assert(description.effects.every(set=>set.length));
  const trace=trialSequence(i=>Number(bits[i]));
  assert.equal(trace.identified,bits);
  const missing=trace.record.map(({input})=>nextControl(trace.record.filter(t=>t.input!==input)));
  assert(missing.every(t=>t.possible.length===2&&t.identified===null));
  const budget=trialSequence(i=>Number(bits[i]),{remaining:4,reserve:1});
  assert.equal(budget.spent,3);assert(!budget.identified);
  const challenged=trace.record.map(({input,observed})=>{
    const rivals=trace.record.map(t=>t.input===input?{...t,observed:1-observed}:t);
    const rejected=nextControl(rivals);
    assert(rejected.identified&&rejected.identified!==bits);
    const conflict=nextControl([...rivals,{input,observed}]);
    assert(conflict.conflict);
    return rejected.identified;
  });
  return {...description,record:trace.record,challenged,remaining:missing.map(t=>t.possible),
    protected:{spent:budget.spent,retained:budget.possible.length}};
}

// A slot reports the proposed concrete reading. The reference and
// alternative labels are not inferred from the old pair of numeric
// examples. Only the distinction is transported between them.
export function detail(row,variation,side){
  assert(['M','P'].includes(side));
  const c=row.context,p=variation,id=row.id+'.'+side+'.'+p.id;
  const study=lawTest(p.bits),binding=methodTest(row);
  const tests=cells.map(([a,b],i)=>{
    const yes=response(p.bits,a,b);
    const match=study.record.find(t=>t.input===i);
    return {id:id+'.E'+(i+1),left:p.a[a],right:p.b[b],expectedCriterion:Boolean(yes),
      wouldRefute:!yes,projectedIfLinked:yes?c.hit:c.miss,unknown:'Garder les deux hypothèses si la lecture manque.',
      ...side==='P'&&{before:match.before,after:match.worst},
      status:'symbolic-only'};
  });
  return {id,subject:row.origin,side,question:questions[p.axis][2],premise:side==='M'?row.model:row.principle,
    criterion:criterion(p),linkStatus:'unverified',relation:c.carrier,change:p.name,claim:side==='M'?p.model:p.principle,operation:c.action,
    constant:c.constant,measure:c.readout,tests,study,binding,observedInPlay:null};
}

// Published ledgers use the exact ordered set of contracts recorded when
// they were built. A fresh run uses every admission, including later ones.
export function archivedSubjects(ids){
  const all=subjects();
  assert(Array.isArray(ids)&&ids.length>0&&ids.length<=all.length);
  const bound=all.slice(0,ids.length);
  assert.deepEqual(bound.map(t=>t.id),ids,'Archived enrollment order changed');
  return bound;
}
export function examineBook(keys,book=subjects()){
  const ideas=patterns(keys);
  const field=[...new Set(ideas.map(t=>t.key))];
  // Do not run a million identical controls. Share the exact law tests
  // and method checks, then bind every individual context and response.
  const laws=Object.fromEntries([...new Set(ideas.map(t=>t.bits))].sort().map(k=>[k,lawTest(k)]));
  const symbolic=book.map(methodTest);
  const labels=book.map(t=>[t.context.miss,t.context.hit]);
  const matrix=book.map((row,i)=>{
    const hash=createHash('sha256'),proof=symbolic[i];
    let trialCount=0;
    for(const v of ideas){
      const study=laws[v.bits];
      for(const [j,[a,b]] of cells.entries()){
        const output=response(v.bits,a,b);
        const record=study.record.find(t=>t.input===j);
        const choice=proof.choices[output][(a+b)%2];
        assert.equal(choice,record.observed);
        const predicted=labels[i][output],rejected=labels[i][1-output];
        assert(predicted&&rejected&&predicted!==rejected);
        hash.update(JSON.stringify([row.id,v.id,j,output,choice,predicted,rejected,record.before,record.worst]));
        trialCount++;
      }
    }
    return {id:row.id,ideasPerSide:ideas.length,conditionsPerSide:trialCount,bindingDigest:hash.digest('hex')};
  });
  const totals=rows=>({pairs:rows.length,models:rows.length*ideas.length,principles:rows.length*ideas.length,
    applications:rows.length*ideas.length*2,
    conditions:rows.length*ideas.length*2*4});
  return {schema:1,scope:'Parameterised proposals. Per-arm bindings with factorised symbolic checks. No gameplay attributed.',
    subjects:digest(book),fields:field,questions:field.length,ideas:digest(ideas),
    authored:{referenceSituations:book.length,mechanisms:ideas.length,procedures:ideas.length,
      responseTables:Object.keys(laws).length,methodPairs:symbolic.length},
    initial:totals(book.filter(q=>q.initial)),total:totals(book),matrix,laws,symbolic};
}
if(import.meta.main){
  const [mode,name,...args]=process.argv.slice(2);
  if(mode==='--read'){
    const [w,side,angle,index]=name.split('.');
    const row=subjects().find(t=>t.id===w),p=patterns().find(t=>t.id===angle+'.'+index);
    assert(row&&p,'Use W016.M.Q09.001');
    console.log(JSON.stringify(detail(row,p,side),null,2));
  }else{
    if(mode)assert.match(name,/^U\d+[a-z]*$/);
    const file='docs/unified/evidence/'+name+'-variations.json.gz';
    const ref=mode==='--check'?JSON.parse(gunzipSync(readFileSync(file))):undefined;
    const result=examineBook(ref?.fields??(args.length?args:undefined),
      ref?archivedSubjects(ref.matrix.map(t=>t.id)):undefined);
    if(mode==='--save')writeFileSync(file,gzipSync(JSON.stringify(result)),{flag:'wx'});
    if(ref)assert.equal(digest(result),digest(ref));
    console.log({authored:result.authored,initial:result.initial,total:result.total,digest:digest(result)});
  }
}
