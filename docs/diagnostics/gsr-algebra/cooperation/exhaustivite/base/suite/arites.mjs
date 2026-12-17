import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {program} from './strates.mjs'
import {comparison} from './comparateur.mjs'

// À chaque r, vérifier les trois positions autour du seuil de la preuve.
// Le programme varie avec l'arité, jamais avec la taille des populations.
let cases=0,exponents=0
for(let r=1;r<=4;r++){
  const k=r+1,xs=range(k).map(i=>'x'+i)
  const power=program([[
    ['Power '+xs.join(' '),...xs.map(x=>'A '+x)].join(','),
    'Diagonal '+xs.map(()=>'y').join(' ')+',B y'
  ]])
  for(const n of [1,2,3,4])for(const delta of [-1,0,1]){
    const m=n**k+delta
    const run=power({A:range(n).map(i=>['a'+i]),B:range(m).map(i=>['b'+i])})
    const answer=comparison(run('Power'),run('Diagonal'),k)([])
    // Oracles des deux proportions, dénominateurs toujours positifs.
    const a=BigInt(n),b=BigInt(m),p=a**BigInt(r)
    assert.equal(answer,p*(1n+a)<=p+b)
    cases++
  }
}
// Le plus haut degré après substitution ne peut avoir deux sources.
for(let r=1;r<=64;r++){
  const seen=new Set()
  for(let j=0;j<=r;j++)for(let i=0;i+j<=r;i++){
    const exponent=i+(r+1)*j
    assert(!seen.has(exponent))
    seen.add(exponent)
    exponents++
  }
}
assert.throws(()=>comparison([],[],0),/arité/)
assert.throws(()=>comparison([[1]],[],2),/incomplet/)
console.log({cases,exponents})
