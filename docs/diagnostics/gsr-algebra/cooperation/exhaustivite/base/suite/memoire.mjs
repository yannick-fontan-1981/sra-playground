import assert from 'node:assert/strict'
import {valid,branch,triple} from './piles.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'
let strings=0,terms=0,traces=0
function parse(s,i){
  if(s[i]==='P')return parse(s,parse(s,i+1))
  return s[i]==='a'||s[i]==='b'?i+1:Infinity
}
for(const n of range(9))for(const w of words(['a','b','c'],n)){
  const s=w.join(''),t=s.replaceAll('c','P')
  const accepted=n%3===0&&s===['a','b','c'].map(x=>x.repeat(n/3)).join('')
  assert.equal(triple(s).state,accepted?'ok':'non')
  const isTerm=parse(t,0)===n
  assert.equal(valid(t).state,isTerm?'ok':'non')
  if(isTerm){
    const result=branch(t)
    assert.equal(result.state,'ok')
    assert.equal(result.out,'Pa'+t+'Pb'+t)
    assert.equal(parse(result.out,0),n+2)
    assert.equal(parse(result.out,n+2),2*n+4)
    terms++
  }
  strings++
}
// Toutes les histoires binaires d'une profondeur donnée doivent rester
// distinctes même si la dernière lecture est identique.
let level=new Set(['a'])
for(const n of range(11)){
  assert.equal(level.size,2**n)
  traces+=level.size
  const next=new Set()
  for(const t of level){
    assert.equal(valid(t).state,'ok')
    const {out}=branch(t),cut=parse(out,0)
    for(const v of [out.slice(0,cut),out.slice(cut)]){
      assert.equal(v.slice(2),t)
      next.add(v)
    }
  }
  level=next
}
assert.equal(triple('a'.repeat(60)+'b'.repeat(60)+'c'.repeat(60)).state,'ok')
assert.equal(branch('a',1).state,'budget')
console.log({strings,terms,traces})
