// B123–B124. Independent exhaustive judges for the finite E07 kernels.
// Enumeration below belongs to the test oracle, never to gi01.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {program} from './strates.mjs'
import {minimalWitness,determinants,stableMatching,gi01Rules} from './gi01.mjs'

const range=n=>Array.from({length:n},(_,i)=>i)
const subsets=n=>range(2**n).map(mask=>range(n).filter(i=>(mask>>i)&1))
const maskOf=xs=>xs.reduce((m,x)=>m|1<<x,0)
const permutations=xs=>xs.length?xs.flatMap((x,i)=>permutations([...xs.slice(0,i),...xs.slice(i+1)]).map(ys=>[x,...ys])):[[]]
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const asSet=rows=>new Set(rows.map(row=>JSON.stringify(row)))
const included=(a,b)=>[...a].every(x=>b.has(x))
const chosenOnly=process.argv.indexOf('--only')
const only=chosenOnly<0?null:process.argv[chosenOnly+1]
const names=['circuits','determinants','stable','limits','catalogue']
if(only&&!names.includes(only))throw Error('unknown suite '+only)
const report={scope:'GI01 B119–B124; tests are not full catalogue reductions',tests:{},milliseconds:{}}
function run(name,fn){
  if(only&&only!==name)return
  const start=performance.now()
  report.tests[name]=fn()
  report.milliseconds[name]=Math.round((performance.now()-start)*1000)/1000
}

// Independent truth-table semantics; no E07 implementation is reused here.
function monotoneTables(n){
  return range(2**(2**n)).filter(code=>range(2**n).every(a=>range(2**n).every(b=>
    (a&b)!==a||!((code>>a)&1)||!!((code>>b)&1))))
    .map(code=>range(2**n).map(x=>(code>>x)&1))
}
function monotoneDnf(table,n){
  const gates=range(n).map(i=>['Var',i])
  const add=g=>(gates.push(g),gates.length-1)
  let output=add(['Const',0])
  for(const mask of range(2**n)){
    if(!table[mask]||range(n).some(i=>((mask>>i)&1)&&table[mask^(1<<i)]))continue
    let term=add(['Const',1])
    for(const i of range(n))if((mask>>i)&1)term=add(['And',term,i])
    output=add(['Or',output,term])
  }
  return {gates,output}
}
function greedyJudge(n,predicate){
  let mask=2**n-1
  if(!predicate(mask))return null
  for(const i of range(n))if(predicate(mask&~(1<<i)))mask&=~(1<<i)
  return mask
}
function checkMinimal(answer,n,predicate,expected){
  assert.equal(answer.status,'complete')
  assert.equal(answer.satisfiable,expected!==null)
  if(expected===null){assert.equal(answer.witness,null);return}
  const actual=maskOf(answer.witness)
  assert.equal(actual,expected,'ordered greedy witness disagrees with direct oracle')
  assert(predicate(actual),'witness does not satisfy its contract')
  for(const mask of range(2**n))if(mask!==actual&&(mask&actual)===mask)
    assert(!predicate(mask),'witness is not inclusion-minimal')
}

run('circuits',()=>{
  let calls=0,functions=0,queries=0,renamings=0,budgetCuts=0
  const byVariables={}
  for(const n of range(4)){
    const tables=monotoneTables(n)
    byVariables[n]=tables.length
    for(const table of tables){
      functions++
      const {gates,output}=monotoneDnf(table,n),expected=greedyJudge(n,mask=>!!table[mask])
      for(const candidate of subsets(n)){
        const answer=minimalWitness(gates,output,n,{candidate})
        calls++;queries++
        checkMinimal(answer,n,mask=>!!table[mask],expected)
        assert.equal(answer.membership,!!table[maskOf(candidate)])
      }
      for(const permutation of permutations(range(n))){
        // Recoding the truth table tests every supplied deletion order.
        const recoded=range(2**n).map(mask=>table[permutation.reduce((old,i,k)=>old|(((mask>>k)&1)<<i),0)])
        const circuit=monotoneDnf(recoded,n)
        checkMinimal(minimalWitness(circuit.gates,circuit.output,n),n,mask=>!!recoded[mask],greedyJudge(n,mask=>!!recoded[mask]))
        calls++;renamings++
      }
      if(table.at(-1)&&n)for(const maxSteps of range(n)){
        const answer=minimalWitness(gates,output,n,{maxSteps})
        calls++;budgetCuts++
        assert.equal(answer.status,'interrupted')
        assert.equal(answer.witness,null)
        // Satisfiability of the full set has a positive certificate even
        // when inclusion-minimality has not yet been certified.
        assert.equal(answer.satisfiable,true)
        assert.equal(answer.decisions.length,maxSteps)
      }
    }
  }
  assert.deepEqual(byVariables,{0:2,1:3,2:6,3:20})
  // Inclusion-minimal need not have minimum cardinality.
  const gates=[['Var',0],['Var',1],['Var',2],['Or',0,1],['Or',0,2],['And',3,4]]
  const example=minimalWitness(gates,5,3)
  assert.deepEqual(example.witness,[1,2])
  assert.equal(minimalWitness(gates,5,3,{candidate:[0]}).membership,true)
  calls+=2
  assert.throws(()=>minimalWitness([['Not',0]],0,1),/porte invalide/)
  assert.throws(()=>minimalWitness([['And',0,0]],0,1),/référence/)
  assert.throws(()=>minimalWitness([['Var',0]],0,0),/référence/)
  assert.throws(()=>minimalWitness([['Const',1]],0,1,{maxSteps:-1}),/budget/)
  assert.throws(()=>minimalWitness([['Const',1]],0,1,{candidate:[0,0]}),/candidat/)
  return {functions,byVariables,calls,queries,renamings,budgetCuts,invalidInputs:5,minimumCardinalityCounterexample:true}
})

function determinantPredicate(rows,labels,mask){
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    if(labels[i]===labels[j])continue
    if(rows[i].every((v,a)=>!((mask>>a)&1)||v===rows[j][a]))return false
  }
  return true
}
run('determinants',()=>{
  let cases=0,familyMemberships=0,inconsistent=0,budgetCuts=0
  const scopes=[]
  for(const n of range(4))for(const m of range(4)){
    let local=0
    for(const data of range(2**(n*m)))for(const target of range(2**n)){
      const rows=range(n).map(i=>range(m).map(a=>(data>>(i*m+a))&1)),labels=range(n).map(i=>(target>>i)&1)
      const candidate=subsets(m)[cases%(2**m)]
      const answer=determinants(rows,labels,{attributes:m,candidate})
      const pred=mask=>determinantPredicate(rows,labels,mask),expected=greedyJudge(m,pred)
      checkMinimal(answer,m,pred,expected)
      assert.equal(answer.membership,pred(maskOf(candidate)))
      if(expected===null)inconsistent++
      assert.equal(answer.family.complete,true)
      assert.equal(answer.family.explicitMembers,false)
      for(const mask of range(2**m)){
        const compact=answer.family.clauses.every(clause=>clause.choices.some(a=>(mask>>a)&1))
        assert.equal(compact,pred(mask),'compact family loses or invents a determinant')
        familyMemberships++
      }
      // Check provenance and actual clause contents, not just family truth.
      const expectedPairs=[]
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(labels[i]!==labels[j])
        expectedPairs.push({pair:[i,j],choices:range(m).filter(a=>rows[i][a]!==rows[j][a])})
      assert.deepEqual(answer.family.clauses,expectedPairs)
      cases++;local++
    }
    scopes.push({rows:n,attributes:m,cases:local})
  }
  // Missing values are not interpreted as negative observations.
  assert.throws(()=>determinants([[1,null]],[1]),/complète/)
  assert.throws(()=>determinants([[0],[1]],[]),/invalides/)
  assert.throws(()=>determinants([[0],[1]],[0,2]),/complète/)
  assert.throws(()=>determinants([[0]],[0],{attributes:2}),/attributs/)
  // Minimality is relative to all selected opposite-label pairs jointly.
  const rows=[[0,0,0],[1,1,0],[1,0,1]],labels=[0,1,1]
  assert.deepEqual(determinants(rows,labels).witness,[1,2])
  for(const maxSteps of range(3)){
    const answer=determinants(rows,labels,{maxSteps,candidate:[0]})
    assert.equal(answer.status,'interrupted');assert.equal(answer.witness,null)
    assert.equal(answer.family.complete,true);assert.equal(answer.membership,true)
    budgetCuts++
  }
  assert.equal(determinants([[0],[0]],[0,1],{maxSteps:0}).satisfiable,false)
  return {cases,scopes,familyMemberships,inconsistent,budgetCuts,invalidInputs:4,
    exhaustive:'Every binary table with 0..3 rows and 0..3 attributes, every binary target column, every subset for compact-family semantics'}
})

function preferenceProfiles(n){
  const perms=permutations(range(n)),profiles=[]
  function rec(rows){if(rows.length===n){profiles.push(rows);return}for(const p of perms)rec([...rows,p])}
  rec([]);return profiles
}
function stableOracle(men,women){
  const n=men.length,possible=[]
  for(const assignment of permutations(range(n))){
    const inverse=[];assignment.forEach((w,m)=>inverse[w]=m)
    const blocked=range(n).some(m=>range(n).some(w=>men[m].indexOf(w)<men[m].indexOf(assignment[m])&&women[w].indexOf(m)<women[w].indexOf(inverse[w])))
    if(!blocked)possible.push(assignment)
  }
  assert(possible.length,'strict complete balanced instance has no stable matching')
  return possible
}
function checkStable(men,women,options={}){
  const answer=stableMatching(men,women,options),stable=stableOracle(men,women),n=men.length
  assert.equal(answer.status,'complete')
  const selected=answer.pairs.map(([m,w],i)=>{assert.equal(m,i);return w})
  assert(stable.some(row=>JSON.stringify(row)===JSON.stringify(selected)),'returned matching has a blocking pair')
  // Independent exhaustive optimality check among every stable matching.
  for(const matching of stable)for(const m of range(n))
    assert(men[m].indexOf(selected[m])<=men[m].indexOf(matching[m]),'not proposer-optimal')
  assert(answer.proposals<=n*n)
  return answer
}
run('stable',()=>{
  let exhaustive=0,threeByThree=0,renamings=0,budgetCuts=0,larger=0
  for(const n of range(3)){
    const profiles=preferenceProfiles(n)
    for(const men of profiles)for(const women of profiles){checkStable(men,women);exhaustive++}
  }
  // Exhaustive over all profiles on one side for three fixed, distinct
  // profiles on the other; do not report this as all 46,656 size-3 cases.
  const profiles=preferenceProfiles(3)
  const fixed=[[[0,1,2],[0,1,2],[0,1,2]],[[0,1,2],[1,2,0],[2,0,1]],[[2,0,1],[0,2,1],[1,2,0]]]
  for(const men of fixed)for(const women of profiles){checkStable(men,women);threeByThree++}
  // Every pair of independent renamings preserves the selected matching.
  const men=[[0,1,2],[1,0,2],[1,2,0]],women=[[1,0,2],[2,1,0],[0,2,1]]
  const original=checkStable(men,women).pairs
  for(const pm of permutations(range(3)))for(const pw of permutations(range(3))){
    const recodedMen=[],recodedWomen=[]
    men.forEach((row,m)=>recodedMen[pm[m]]=row.map(w=>pw[w]))
    women.forEach((row,w)=>recodedWomen[pw[w]]=row.map(m=>pm[m]))
    const got=checkStable(recodedMen,recodedWomen).pairs
    assert.deepEqual(got,original.map(([m,w])=>[pm[m],pw[w]]).sort(([a],[b])=>a-b));renamings++
  }
  // Deterministic larger examples, not a claim of exhaustive size-4 cover.
  const perms4=permutations(range(4))
  for(const seed of range(48)){
    const left=range(4).map(i=>perms4[(seed*(i+1)+7*i)%24]),right=range(4).map(i=>perms4[(seed*(5-i)+11*i+3)%24])
    checkStable(left,right);larger++
  }
  const worstMen=[[0,1],[0,1]],worstWomen=[[1,0],[0,1]],complete=checkStable(worstMen,worstWomen)
  assert.deepEqual(complete.pairs,[[0,1],[1,0]])
  for(const maxSteps of range(complete.firstCompleteRound)){
    const answer=stableMatching(worstMen,worstWomen,{maxSteps})
    assert.equal(answer.status,'interrupted');assert.equal(answer.pairs,null);budgetCuts++
  }
  assert.deepEqual(stableMatching(worstMen,worstWomen,{maxSteps:complete.firstCompleteRound}).pairs,complete.pairs)
  assert.throws(()=>stableMatching([[0,0],[0,1]],worstWomen),/strictes/)
  assert.throws(()=>stableMatching([[0]],[]),/taille/)
  assert.throws(()=>stableMatching([[0]],[[0]],{maxSteps:-1}),/budget/)
  return {exhaustiveThroughSize2:exhaustive,size3FixedSideProfiles:threeByThree,independentRenamings:renamings,size4Examples:larger,budgetCuts,invalidInputs:3,
    size3Scope:'All 216 strict profiles on the receiving side, for each of three fixed proposer profiles; not the full size-3 product'}
})

run('limits',()=>{
  // Positive syntax is checked on the exact programs exercised above.
  const rules=Object.values(gi01Rules).flat()
  assert(rules.every(line=>!line.includes('!')&&!line.includes('+')))
  const reach=program([['Reach x y,Edge x y','Reach x z,Reach x y,Edge y z']])
  const edgeSets=range(16).map(mask=>range(4).filter(i=>(mask>>i)&1).map(i=>[Math.floor(i/2),i%2]))
  const closures=edgeSets.map(Edge=>asSet(reach({Edge})('Reach')))
  for(let code=0;code<16;code++){
    const matrix=range(2).map(i=>range(2).map(j=>!!((code>>(2*i+j))&1)))
    for(let k=0;k<2;k++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)matrix[i][j]||=matrix[i][k]&&matrix[k][j]
    assert.deepEqual(closures[code],asSet(range(2).flatMap(i=>range(2).filter(j=>matrix[i][j]).map(j=>[i,j]))))
  }
  let nestedPairs=0
  for(let a=0;a<16;a++)for(let b=0;b<16;b++)if((a&b)===a){assert(included(closures[a],closures[b]));nestedPairs++}
  assert.equal(nestedPairs,81)
  const subtract=program([['Blocked x,Obstacle x'],['Free x,Domain x,!Blocked x']])
  assert.deepEqual(subtract({Domain:[[0],[1]],Obstacle:[]})('Free'),[[0],[1]])
  assert.deepEqual(subtract({Domain:[[0],[1]],Obstacle:[[0]]})('Free'),[[1]])
  const grow=program([['N n,Seed n','N +n,N n']],{successor:true})
  for(const budget of range(9)){
    const result=grow({Seed:[[0]]},budget)
    assert.equal(result.interrupted,true)
    assert.deepEqual(result('N'),range(budget+1).map(i=>[i]))
  }
  const oneStep=program([['Successor +n,Seed n']],{successor:true})
  assert.equal(oneStep({Seed:[[0]]},0).interrupted,true)
  assert.equal(oneStep({Seed:[[0]]},1).interrupted,false)
  assert.deepEqual(oneStep({Seed:[[0]]},1)('Successor'),[[1]])
  const symmetric=program([['Candidate x,Object x']])
  const candidates=symmetric({Object:[['a'],['b']]})('Candidate')
  assert.deepEqual(asSet(candidates),asSet(candidates.map(([x])=>[x==='a'?'b':'a'])))
  // Every edge is supported; a simultaneous choice can still violate injection.
  const bijections=[[0,1],[1,0]],edges=asSet(bijections.flatMap(p=>p.map((w,m)=>[m,w])))
  assert(edges.has('[0,0]')&&edges.has('[1,0]'))
  assert(!bijections.some(p=>p[0]===0&&p[1]===0))
  // One-step deletion is not global inclusion-minimization without
  // monotonicity: all three single deletions fail, but {0} still succeeds.
  const nonmonotone=mask=>mask===7||mask===1
  assert.equal(greedyJudge(3,nonmonotone),7)
  assert(nonmonotone(1))
  assert([6,5,3].every(mask=>!nonmonotone(mask)))
  // A nonmaximal admissible set omitting a is not a skeptical countermodel.
  // With one unattacked argument, both subsets are admissible, but only
  // {a} is inclusion-maximal and hence preferred.
  const admissible=[0,1],preferred=admissible.filter(a=>!admissible.some(b=>a!==b&&(a&b)===a))
  assert(admissible.includes(0));assert.deepEqual(preferred,[1])
  // An arbitrary admissibility predicate need not have one coarsest
  // acceptable partition. These two minimal choices are incomparable.
  const partitions=[[0,0,1],[0,1,1],[0,1,2]]
  const coarser=(p,q)=>range(3).every(i=>range(3).every(j=>q[i]!==q[j]||p[i]===p[j]))
  assert(!partitions.some(p=>partitions.every(q=>coarser(p,q))))
  // All subsets are closed in the contranominal scale; this is not
  // an execution of a full concept enumerator or a proof by finite tests.
  for(const n of range(9))for(const seed of subsets(n)){
    const extent=range(n).filter(i=>seed.every(a=>a!==i))
    const closed=range(n).filter(a=>extent.every(i=>i!==a))
    assert.deepEqual(closed,seed)
  }
  return {positiveRuleLines:rules.length,reachabilityGraphs:16,nestedPairs,sparseComplementCounterexample:true,
    interruptedGrowthBudgets:9,finiteGrowthBoundary:true,anonymousChoiceCounterexample:true,
    jointCompatibilityCounterexample:true,nonmonotoneMinimalityCounterexample:true,
    preferredExtensionCounterexample:true,coarsestPartitionCounterexample:true,contranominalSubsets:511,
    proofStatus:'Finite witnesses support but do not replace B123 proofs'}
})

run('catalogue',()=>{
  const expected={
    decision:['C03','E4-02'],family:['C01','C02','M01','Z11','E3-04'],
    relation:['C08','G02','H08','N05','E3-03'],
    witness:['B05','C04','F06','H03','H09','K04','L03','L05','L08','N04','O03','O05','O06','P01','P09','Q02','Q06','R03','R04','R06','S07','S10','V06','V08','X07','Y01','Y02','Y06','AA06','E2-01','E8-08','E14-05','E25-02','E25-04']
  }
  const ids=Object.values(expected).flat(),group=read('INDEX-B104.md').split('## GI01\n')[1].split('\n## GI02')[0]
  const actual=[...group.matchAll(/^\| \[([^\]]+)\]/gm)].map(m=>m[1])
  assert.deepEqual([...actual].sort(),[...ids].sort())
  assert.equal(new Set(ids).size,46)
  const outputs=new Map(read('sorties.txt').trim().split('\n').map(line=>line.split(' ').slice(0,2)))
  const codes={decision:'D',family:'F',relation:'R',witness:'T'}
  for(const [kind,list] of Object.entries(expected))for(const id of list)assert.equal(outputs.get(id),codes[kind],id)
  const matrix=JSON.parse(read('gi01-matrice.json'))
  assert(Array.isArray(matrix.contracts),'matrix.contracts must contain the 46 audited contracts')
  assert.deepEqual(matrix.contracts.map(row=>row.id).sort(),[...ids].sort())
  for(const row of matrix.contracts){
    assert(expected[row.outputClass].includes(row.id),row.id+' output class')
    assert.equal(row.result.fullCatalogueReduction,false,row.id+' unsupported promotion')
    for(const field of ['currentEnumeration','inputContract','outputContract','compactAlternative','hostBoundary','remainingProof','counterexample'])
      assert(row[field]&&(!Array.isArray(row[field])||row[field].length),row.id+' missing '+field)
  }
  return {contracts:46,decision:2,family:5,relation:5,witness:34,fullCataloguePromotions:0,
    sources:['INDEX-B104.md#GI01','sorties.txt','gi01-matrice.json']}
})

console.log(JSON.stringify(report,null,2))
