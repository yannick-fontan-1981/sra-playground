import assert from 'node:assert/strict'
import {least} from '../noyau.mjs'
import {identify} from './information.mjs'
import {diagnose} from './interfaces.mjs'
export const rows=new Map()
export const bits=[0,1], range=n=>Array.from({length:n},(_,i)=>i)
export const pairs=bits.flatMap(a=>bits.map(b=>[a,b]))
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const unique=xs=>[...new Set(xs)]
export const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
export const enough=(xs,which)=>identify(xs.map(([a,b,answer])=>({data:{a,b},answer})),which).sets.length>0
export const cost=(answers,tests)=>diagnose(range(answers.length),answers,
  tests.map(test=>test.map((v,i)=>v==null?null:[v,i]))).cost
export const reach=(n,edges,start=0)=>least(range(n),S=>[start,...edges.filter(([x])=>S.has(x)).map(([,y])=>y)])
export const count=(xs,f)=>xs.filter(f).length
export const sub=(xs,ys)=>xs.every(x=>ys.includes(x))
export const inject=xs=>unique(xs).length===xs.length
export const min=xs=>Math.min(...xs),max=xs=>Math.max(...xs)
// Spécification indépendante : indice de ligne 2a+b, bit faible en premier.
// 1 NOR, 2 <, 4 >, 6 XOR, 7 NAND, 8 ET, 9 égalité, 11 ≤, 13 ≥, 14 OU.
export function t(id,mask,question,run){
  assert(!rows.has(id),id)
  assert([1,2,4,6,7,8,9,11,13,14].includes(mask),id)
  const results=pairs.map(([a,b])=>{
    const y=run(a,b)
    assert(typeof y==='boolean'||y===0||y===1,id+' résultat non binaire')
    return Number(y)
  })
  const actual=sum(results.map((y,i)=>y<<i))
  assert.equal(actual,mask,id+' '+question)
  const data=pairs.map(([a,b],i)=>({data:{a,b},answer:results[i]}))
  const result=identify(data,['a','b'])
  rows.set(id,{run,mask,actual,question,results,result})
}
