import assert from 'node:assert/strict'
import {closure,words} from '../../passe-3/invention.mjs'
import {projections} from './expressions.mjs'
import {synthesize} from './vecteurs.mjs'
import {range} from './reductions.mjs'
import {decide,searchMajority} from './majorite.mjs'

const rows=words([0,1],3),targets=words([0,1],8)
const table=g=>range(4).map(i=>(g>>i)&1).join('')
function checkCircuit({nodes,root},basis,row){
  const values=[]
  for(const {input,gate,left,right} of nodes){
    if(input!==undefined){assert(input<row.length);values.push(row[input]);continue}
    assert(basis.includes(gate)&&left<values.length&&right<values.length)
    values.push(Number(table(gate)[2*values[left]+values[right]]))
  }
  return values[root]
}

let extra=0,extraYes=0,maxVectors=0
const counts={yes:0,no:0,unknown:0},certified=[]
for(const gates of [...range(16).map(g=>[g]),[8,14],[6,8],[6,14],[2,4]]){
  const ground=closure(3,gates.map(table))
  const term=searchMajority(gates,6)
  const test=decide(rows,targets,gates,term)
  const final=synthesize(rows,targets,gates,term,8)
  extra+=final.additional
  maxVectors=Math.max(maxVectors,final.vectors)
  assert.equal(test.proof('Majority').length,Number(!!term))
  if(term)certified.push(gates)
  for(const [h,target] of targets.entries()){
    const expected=ground.has(target.join(''))
    assert.equal(final.verdict[h],expected?'possible':'impossible')
    if(expected&&test.verdict[h]==='indéterminé'){
      extraYes++
      const proof=final.witness(h)
      assert.deepEqual(rows.map(row=>checkCircuit(proof,gates,row)),target)
    }
    const local=test.pairs.every(([i,j])=>[...ground.keys()].some(t=>+t[i]===target[i]&&+t[j]===target[j]))
    const status=test.verdict[h]
    assert.equal(status==='impossible',!local)
    if(term)assert.equal(status,expected?'possible':'impossible')
    if(status==='possible'){
      counts.yes++
      const circuit=test.witness(h)
      assert.deepEqual(rows.map(row=>checkCircuit(circuit,gates,row)),target)
    }else{
      assert.equal(test.witness(h),undefined)
      if(status==='impossible'){assert(!expected);counts.no++}
      else counts.unknown++
    }
  }
}
assert.deepEqual(counts,{yes:786,no:3792,unknown:542})
assert.equal(extra,counts.unknown)
console.log({counts,certified,extra,extraYes,maxVectors})

// XOR seul. Les projections 101 et 011 engendrent seulement quatre vecteurs.
const three=[[1,0],[0,1],[1,1]]
const nand=searchMajority([7],6)
for(const invalid of [undefined,nand,{op:projections(1)[0],args:[]}]){
  const t=decide(three,[[1,1,1]],[6],invalid)
  assert.equal(t.verdict[0],'indéterminé')
  assert.equal(t.proof('Hit').length,6)
  assert.equal(t.proof('Majority').length,0)
}
assert.equal(synthesize(three,[[1,1,1]],[6],undefined,2).verdict[0],'indéterminé')
assert.equal(synthesize(three,[[1,1,1]],[6],undefined,3).verdict[0],'impossible')
const xorClosure=closure(2,[table(6)])
assert.deepEqual([...xorClosure.keys()].map(t=>t.slice(1)).sort(),['000','011','101','110'])
// Deux demandes contradictoires sur une même ligne, et un seul exemple.
assert.equal(decide([[0],[0]],[[0,1]],[7],nand).verdict[0],'impossible')
assert.equal(decide([[0]],[[1]],[7],nand).verdict[0],'possible')
assert.throws(()=>decide([[1]],[[0,1]],[7],nand),/lignes/)

const big=words([0,1],5),goal=big.map(t=>t.reduce((x,y)=>x^y))
const solve=decide(big,[goal],[7],nand)
const proof=solve.witness(0)
assert.deepEqual(big.map(row=>checkCircuit(proof,[7],row)),goal)
console.log({pairs:solve.pairs.length,reachable:solve.proof('Have').length,circuit:proof.nodes.length})
