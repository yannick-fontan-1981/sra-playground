// B14. Un opérateur lie une variable, lit deux formules et ne voit
// que l'ensemble non vide de leurs couples de valeurs, sans multiplicité.
import assert from 'node:assert/strict'
import {model} from '../noyau.mjs'
import {build} from './requetes.mjs'
const {M04,E01}=build()
const bit=(mask,i)=>(mask>>>i)&1
const masks=Array.from({length:15},(_,i)=>i+1)
const rows=[0,1,2,3]
const tab=(g,p,q)=>bit(g,2*p+q)
const value=(op,S)=>bit(op,S-1)
const diag=op=>rows.reduce((n,i)=>n|(value(op,1<<i)<<i),0)

// Fonctions de vérité des entrées Domaine, Condition, Conclusion de M04.
const inputs=[0xf0,0xcc,0xaa]
let target=0
for(let i=0;i<8;i++){
  const tables=Object.fromEntries(['Domaine','Condition','Conclusion'].map((key,j)=>
    [key,{arity:1,rows:bit(inputs[j],i)?[[0]]:[]}]))
  if(model([0],tables)(M04[0],new Map([['x',0]])))target|=1<<i
}
assert.equal(target,64)
const all={arity:2,rows:[[0,0],[0,1],[1,0],[1,1]]}
const test=model([0,1],{R:all,S:all})
assert.deepEqual([0,1].map(v=>test(E01[0],new Map(Object.entries({x:0,u:0,v,z:0})))),[true,false])

// Saturer les fonctions sur k variables par compositions d'un même g.
// Un témoin de construction (arbre partagé) est conservé pour chaque résultat.
function closure(g,vars,one,withTrue){
  const program=new Map(vars.map((v,i)=>[v,{input:i}]))
  if(withTrue)program.set(one,{constant:1})
  const combine=(p,q)=>{
    let mask=0
    for(let i=0;1<<i&one;i++)mask|=tab(g,bit(p,i),bit(q,i))<<i
    return mask
  }
  const agenda=[...program.keys()]
  for(const p of agenda)for(const q of [...agenda])for(const [a,b] of [[p,q],[q,p]]){
    const out=combine(a,b)
    if(!program.has(out)){
      program.set(out,{a,b})
      agenda.push(out)
    }
  }
  return program
}
const classified=Array.from({length:16},(_,g)=>{
  const binary=closure(g,[12,10],15,true)
  const m04=closure(g,inputs,255,true).has(target)
  assert.equal(m04,binary.size===16)
  const odd=rows.reduce((p,i)=>p^bit(g,i),0)
  assert.equal(m04,bit(g,3)===0&&odd===1)
  const plain=closure(g,[12,10],15,false).size===16
  return {g,binary,m04,plain}
})
assert.deepEqual(classified.filter(r=>r.m04).map(r=>r.g),[1,2,4,7])
assert.deepEqual(classified.filter(r=>r.plain).map(r=>r.g),[1,7])

// Traduire B par des arbres de g avec lieur fictif, plus un seul
// appel à l'opérateur réel sur la variable liée. Vérifier tout support.
function compile(op,info) {
  const {g,binary}=info
  const a=rows.find(i=>!bit(g,i)),b=rows.find(i=>bit(g,i))
  // Les extrêmes 0 et 1 donnent l'identité. La valeur mixte distingue
  // un test existentiel (1) d'un test universel (0).
  const existential=value(op,(1<<a)|(1<<b))
  function local(mask,p,q){
    const node=binary.get(mask)
    if(node.constant)return 1
    if('input' in node)return node.input?q:p
    const u=local(node.a,p,q),v=local(node.b,p,q)
    return value(op,1<<(2*u+v))
  }
  // Dans le cas existentiel on teste P∧Q et on nie. Dans le cas
  // universel on teste directement ¬(P∧Q).
  const condition=existential?8:7
  const lift=j=>(bit(a,j)?15^condition:0)|(bit(b,j)?condition:0)
  const encoded=rows.map(i=>1<<(2*local(lift(1),i>>1,i&1)+local(lift(0),i>>1,i&1)))
  for(const S of masks){
    const image=rows.reduce((out,i)=>out|(bit(S,i)?encoded[i]:0),0)
    const r=value(op,image)
    const answer=existential?local(3,r,r):r
    assert.equal(answer,1-bit(S,3))
  }
}

let complete=0,plain=0
for(let op=0;op<32768;op++){
  const info=classified[diag(op)]
  if(info.plain)plain++
  if(!info.m04)continue
  compile(op,info)
  complete++
}
assert.equal(complete,8192)
assert.equal(plain,4096)
export const stats={examined:32768,complete,plain,rejected:32768-complete,checks:complete*masks.length}
console.log(stats)
