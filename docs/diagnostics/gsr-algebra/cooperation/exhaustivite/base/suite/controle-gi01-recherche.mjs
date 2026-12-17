// Independent exhaustive judge: host enumeration is confined to this test file.
import assert from 'node:assert/strict'
import {booleanSearch, searchRules} from './gi01-recherche.mjs'

function formula(n, mask) {
  const variables = Array.from({length:n}, (_,i) => 'v'+i)
  const gates = variables.map(v => ({id:v,op:'input',variable:v}))
  let serial = 0
  const gate = spec => { const id='g'+serial++; gates.push({id,...spec}); return id }
  const literals = variables.map(v => [gate({op:'not',child:v}),v])
  let root = gate({op:'const',value:0})
  for (let value=0;value<2**n;value++) if (mask & (1<<value)) {
    let cube = gate({op:'const',value:1})
    for(let i=0;i<n;i++) cube=gate({op:'and',left:cube,right:literals[i][(value>>i)&1]})
    root=gate({op:'or',left:root,right:cube})
  }
  return {variables,gates,output:root}
}

// A recursive evaluator, independent from the relational circuit rules.
function evaluate(circuit, values) {
  const nodes=new Map(circuit.gates.map(g=>[g.id,g]))
  function visit(id) {
    const g=nodes.get(id)
    if(g.op==='input')return values.get(g.variable)
    if(g.op==='const')return g.value
    if(g.op==='not')return 1-visit(g.child)
    if(g.op==='and')return visit(g.left)&&visit(g.right)
    if(g.op==='or')return visit(g.left)||visit(g.right)
    throw Error('judge gate')
  }
  return visit(circuit.output)
}
function assignment(circuit,q){return new Map(circuit.variables.map((v,i)=>[v,(q>>i)&1]))}
function checkModel(circuit,m){
  assert.equal(m.bits.length,circuit.variables.length)
  assert.deepEqual(new Map(m.bits),assignment(circuit,m.id))
  assert.equal(evaluate(circuit,new Map(m.bits)),1)
}

let functions=0,queries=0,unknowns=0,partialFamilies=0,negativeCertificates=0
for(let n=0;n<=3;n++)for(let mask=0;mask<2**(2**n);mask++){
  const c=formula(n,mask), expected=[]
  for(let q=0;q<2**n;q++){
    const bit=(mask>>q)&1
    assert.equal(evaluate(c,assignment(c,q)),bit)
    if(bit)expected.push(q)
  }
  functions++
  for(let budget=0;budget<=2**n+1;budget++)for(const mode of ['first','all']){
    const r=booleanSearch(c,{mode,maxCandidates:budget})
    const prefix=expected.filter(q=>q<budget)
    const success=prefix.length>0
    const shouldExhaust=budget>=2**n&&(mode==='all'||!success||prefix[0]===2**n-1)
    assert.equal(r.decision,success?'satisfiable':budget>=2**n?'unsatisfiable':'unknown')
    assert.equal(r.exhaustive,shouldExhaust)
    assert.equal(r.complete,mode==='first'?r.decision!=='unknown':budget>=2**n)
    const target=mode==='first'?prefix.slice(0,1):prefix
    assert.deepEqual(r.models.map(m=>m.id),target)
    assert.equal(r.firstWitness?.id??null,prefix[0]??null)
    assert.equal(r.examined,Math.min(budget,2**n,mode==='first'&&success?prefix[0]+1:Infinity))
    assert.equal(r.interrupted,!r.complete)
    for(const m of r.models)checkModel(c,m)
    if(r.firstWitness)checkModel(c,r.firstWitness)
    if(r.decision==='unknown'){unknowns++;assert.equal(r.certificates.noModel.length,0)}
    if(r.certificates.noModel.length){negativeCertificates++;assert.equal(expected.length,0);assert(r.exhaustive)}
    if(mode==='all'&&success&&!r.complete)partialFamilies++
    queries++
  }
}

// Renaming and gate presentation order do not alter the semantic result.
const original=formula(3,0b10100110)
const rename=id=>'renamed:'+id
const moved={variables:original.variables.map(rename),output:rename(original.output),gates:original.gates.map(g=>({
  ...g,id:rename(g.id),...(g.variable!==undefined?{variable:rename(g.variable)}:{}),
  ...(g.left!==undefined?{left:rename(g.left),right:rename(g.right)}:{}),
  ...(g.child!==undefined?{child:rename(g.child)}:{})
})).reverse()}
assert.deepEqual(booleanSearch(moved,{mode:'all',maxCandidates:8}).models.map(m=>m.id),[1,2,5,7])

// Output size is real: 256 individual models, not a host-generated family.
const large={variables:Array.from({length:8},(_,i)=>'x'+i),gates:[{id:'yes',op:'const',value:1}],output:'yes'}
const full=booleanSearch(large,{mode:'all',maxCandidates:256})
assert(full.complete&&full.exhaustive)
assert.equal(full.models.length,256)
for(const m of full.models)checkModel(large,m)
const cut=booleanSearch(large,{mode:'all',maxCandidates:255})
assert.equal(cut.models.length,255)
assert.equal(cut.complete,false)
assert.equal(cut.decision,'satisfiable')
assert.equal(cut.certificates.noModel.length,0)

let invalid=0
const reject=(f,pattern)=>{assert.throws(f,pattern);invalid++}
reject(()=>booleanSearch({...original,variables:['v0','v0']}),/duplicate/)
reject(()=>booleanSearch({...original,output:'absent'}),/missing output/)
reject(()=>booleanSearch({variables:[],gates:[{id:0,op:'const',value:null}],output:0}),/explicit bit/)
reject(()=>booleanSearch({variables:[],gates:[{id:0,op:'not',child:0}],output:0}),/cyclic/)
reject(()=>booleanSearch({variables:[],gates:[{id:0,op:'not',child:1}],output:0}),/missing unary/)
reject(()=>booleanSearch({variables:[],gates:[{id:0,op:'input',variable:'x'}],output:0}),/unknown variable/)
reject(()=>booleanSearch(original,{maxCandidates:-1}),/budget/)
reject(()=>booleanSearch(original,{maxCandidates:0.5}),/budget/)
reject(()=>booleanSearch(original,{mode:'oracle'}),/mode/)
assert(searchRules.some(r=>r.includes('+q')))
assert(searchRules.every(r=>!r.includes('!')))
console.log(JSON.stringify({suite:'gi01-recherche',functions,queries,unknowns,partialFamilies,negativeCertificates,renaming:1,largeFamily:256,invalid},null,2))
