import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {model} from '../noyau.mjs'
import {words} from '../../passe-3/invention.mjs'
import {build} from './requetes.mjs'
import {identify} from './information.mjs'
const path=f=>new URL(f,import.meta.url)
const read=f=>readFileSync(path(f),'utf8').replaceAll('\r','')
const keys=[...read('../FORMULES.md').matchAll(/^\| ([A-Z][\d-]+) \|/gm)].map(m=>m[1])
assert.equal(keys.length,47)
const queries=build(), derived=build(true)
assert.deepEqual(Object.keys(queries),keys)

function signature(program){
  const visited=new Set(),arity={},vars=new Set()
  function visit(p){
    if(visited.has(p))return
    visited.add(p)
    if(p.tag==='B'){visit(p.p);visit(p.q);return}
    assert(['=','R'].includes(p.tag))
    p.args.forEach(v=>vars.add(v))
    if(p.tag==='R'){
      arity[p.name]??=p.args.length
      assert.equal(arity[p.name],p.args.length)
    }
  }
  program.forEach(visit)
  const memo=new Map()
  function free(p){
    if(!memo.has(p)){
      const set=p.tag==='B'?new Set([...free(p.p),...free(p.q)]):new Set(p.args)
      if(p.tag==='B')set.delete(p.x)
      memo.set(p,set)
    }
    return memo.get(p)
  }
  return {arity,vars:[...vars].filter(x=>program.some(p=>free(p).has(x)))}
}
let seed=20261217
function random(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed*n/2**32)
}
// Tables codées par un entier. Bits 0..3 = (00,01,10,11) sur deux objets.
function allowed(key,name){
  if(name==='Mieux'||name==='Avant')return [0,2,4]
  if(['Gain1','Gain2'].includes(name))return [11,13,15]
  if(['MêmeContexte','MêmeFacteur'].includes(name))return [9,15]
  if(name==='Observé')return [0,1,2,4,5,6,8,9,10]
  if(name==='Voisin')return [0,6]
  if(key==='E21-01')return name==='F'?[5,6,9,10]:[9,15]
  if(key==='Q01'||key==='H05'&&name==='Occupe')return [5,6,9,10]
}
function witness(key,program,name,{arity,vars}){
  const domain=key==='I04'?[0,1,2]:[0,1]
  const names=Object.keys(arity)
  const tuples=Object.fromEntries(names.map(n=>[n,words(domain,arity[n])]))
  function pick(n){
    const options=allowed(key,n)
    return options?options[random(options.length)]:random(2**tuples[n].length)
  }
  function evaluate(data,env){
    const tables={}
    for(const n of names){
      const rows=tuples[n].filter((_,i)=>data[n]&(1<<i))
      tables[n]={arity:arity[n],rows}
    }
    const run=model(domain,tables)
    const answer=(q,compute)=>q.map(p=>Number(compute(p,new Map(Object.entries(env))))).join('')
    const output=answer(program,run)
    if(program===derived[key]){
      const rows=tables.Permis.rows.map(([m,e])=>[m,e])
      const restored=model(domain,{...tables,Défini:{arity:2,rows}})
      assert.equal(answer(queries[key],restored),output)
    }
    return output
  }
  for(let k=0;k<5000;k++){
    let env=Object.fromEntries(vars.map(v=>[v,random(2)]))
    let left=Object.fromEntries(names.map(n=>[n,pick(n)])),right={...left,[name]:pick(name)}
    if(key==='I04'){
      // [0,1] et [2,2], avec 0<1<2 ou 0<2<1.
      env={a:0,b:1,c:2,d:2}
      left={Avant:2+4+32}
      right={Avant:2+4+128}
    }
    if(key==='F08'||key==='M02'||key==='H05'||key==='Q01'){env.x=0;env.y=1}
    if(key==='V02'){env.m=0;env.n=1}
    if(left[name]===right[name])continue
    const a=evaluate(left,env),b=evaluate(right,env)
    if(a===b)continue
    const pair=[{data:left,answer:a},{data:right,answer:b}]
    assert.deepEqual(identify(pair,names).sets,[[name]])
    assert(identify(pair,names.filter(n=>n!==name)).conflict)
    return {key,name,env,left,right,a,b}
  }
  throw Error(key+' '+name+' sans témoin')
}
const results=[],normalized=[]
for(const [key,program] of Object.entries(queries)){
  const sig=signature(program)
  for(const name of Object.keys(sig.arity))results.push(witness(key,program,name,sig))
  if(sig.arity.Défini){
    const reduced=signature(derived[key])
    assert.deepEqual(Object.keys(reduced.arity).sort(),Object.keys(sig.arity).filter(x=>x!=='Défini').sort())
    for(const name of Object.keys(reduced.arity))normalized.push(witness(key,derived[key],name,reduced))
  }
}
const eliminated=new Set(normalized.map(w=>w.key))
const shared=results.filter(r=>!eliminated.has(r.key))
assert.equal(shared.length+normalized.length,results.length-eliminated.size)
assert.equal(results.length,129)
assert.equal(eliminated.size,6)
// Une prédiction contradictoire et une prédiction manquante peuvent
// toutes deux n'autoriser aucune valeur. K02 doit pouvoir les distinguer.
for(const present of [false,true]){
  const run=model([0],{Observé:{arity:2,rows:[[0,0]]},Permis:{arity:3,rows:[]},
    Défini:{arity:2,rows:present?[[0,0]]:[]}})
  const answer=q=>q.K02.map(p=>run(p,new Map([['m',0],['e',0],['v',0]])))
  assert.deepEqual(answer(queries),[!present,present])
  assert.deepEqual(answer(derived),[true,false])
}
const lines=['# B11 · Paires de mondes pour les 47 requêtes','',
  '[Méthode et hypothèses](B11.md) · [Formules](../FORMULES.md) · [Traductions exécutables](requetes.mjs)','',
  'Les tables communes et les paramètres restent fixes. Seule la table désignée varie. Les réponses suivent l’ordre des sorties du programme. Les masques des tables sont décimaux.','',
  '| Repère | Table retirée | Paramètres libres | Tables communes | Masques A → B | Réponses A → B |',
  '|---|---|---|---|---|---|']
const show=(o,skip)=>Object.entries(o).filter(([n])=>n!==skip).map(([n,x])=>n+'='+x).join(', ')||'∅'
function append(rows){for(const {key,name,env,left,right,a,b} of rows)
  lines.push('| '+[key,name,show(env),show(left,name),left[name]+' → '+right[name],a+' → '+b].join(' | ')+' |')
}
const header=lines.slice(-2)
append(results)
lines.push('','## Réécriture avec Défini dérivé de Permis','',
  'Seules les six requêtes réécrites sont répétées. Les autres témoins sont inchangés.','',...header)
append(normalized)
const md=lines.join('\n')+'\n'
if(process.argv.includes('--index'))writeFileSync(path('TEMOINS.md'),md)
assert.equal(read('TEMOINS.md'),md)
console.log(keys.length+' requêtes, '+results.length+' retraits avec paire témoin, '+(shared.length+normalized.length)+' après réécriture')
export {results as witnesses,normalized,queries,derived}
