// B7. Séparer les dépendances d'une construction et les informations
// indispensables à un résultat dans une famille finie de mondes.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const source=p=>new URL(p,import.meta.url)
const text=p=>readFileSync(source(p),'utf8').replaceAll('\r','')
const resource=['lire','agir','mesure','loi','langue','axiomes','controle']
const same=(a,b)=>a===b
const subsets=names=>names.reduce((xs,n)=>xs.concat(xs.map(x=>[...x,n])),[[]])
const subset=(a,b)=>a.every(x=>b.includes(x))
const key=A=>A.join(' ')
const keys=sets=>sets.map(key).sort()
const minimal=sets=>sets.filter(S=>!sets.some(T=>T.length<S.length&&subset(T,S)))

// Le domaine et les valeurs des champs sont finis. Les variables de résultat
// sont séparées des signaux disponibles. Aucune fonction de prédiction imposée.
export function identify(worlds,names) {
  assert(worlds.length>0 && new Set(names).size===names.length)
  for (const w of worlds) {
    assert(Object.hasOwn(w,'answer'))
    for (const f of names) assert(Object.hasOwn(w.data,f))
  }
  const candidates=subsets(names)
  const clauses=[]
  for(let i=0;i<worlds.length;i++)for(let j=0;j<i;j++) {
    const a=worlds[i],b=worlds[j]
    if(!same(a.answer,b.answer))clauses.push({
      i,j,diff:names.filter(f=>!same(a.data[f],b.data[f]))
    })
  }
  const valid=candidates.filter(S=>clauses.every(c=>c.diff.some(f=>S.includes(f))))
  const first=clauses.find(c=>!c.diff.length)
  // Contrôle indépendant par les fibres de chaque projection.
  const fibers=candidates.filter(S=>{
    const verdicts=new Map()
    for(const w of worlds) {
      const observation=JSON.stringify(S.map(f=>w.data[f]))
      if(verdicts.has(observation) && !same(verdicts.get(observation),w.answer))return false
      verdicts.set(observation,w.answer)
    }
    return true
  })
  assert.deepEqual(keys(fibers),keys(valid))
  return {sets:minimal(valid), conflict:first?[first.i,first.j]:null}
}

// Chaque paire a le même codage pour tous les autres champs.
// Les bits sont la représentation locale des distinctions détaillées dans B7.
const witnesses=[
 ['lire','K01',x=>x===1],
 ['agir','T09',x=>x===1],
 ['mesure','A08',x=>2*[1,100][x]>50],
 ['loi','J05',x=>x===0?1:0.5],
 ['langue','E22-01',x=>x===1],
 ['axiomes','E11-02',x=>2+x>=3],
 ['controle','E5-12',x=>x===0?'A':'B']
]
for(const [field,id,answer] of witnesses){
  const pair=[0,1].map(x=>({data:Object.fromEntries(resource.map(k=>[k,k===field?x:0])),answer:answer(x)}))
  assert.deepEqual(keys(identify(pair,resource).sets),[field],id)
  assert(identify(pair,resource.filter(k=>k!==field)).conflict)
}
const cases=[
  {data:{x:0,y:0,z:0},answer:0},{data:{x:0,y:1,z:1},answer:1},
  {data:{x:1,y:0,z:1},answer:1},{data:{x:1,y:1,z:0},answer:0}
]
assert.deepEqual(keys(identify(cases,['x','y','z']).sets),['x y','z'])
assert.deepEqual(identify(cases.map(w=>({...w,answer:0})),['x','y','z']).sets,[[]])
assert.deepEqual(identify([...cases,{data:cases[0].data,answer:1}],['x','y','z']).sets,[])

// Vérifier les 256 fonctions booléennes de trois entrées et tous les sous-ensembles
// de champs en comparant en plus aux variables essentielles par basculement d'un bit.
for(let f=0;f<256;f++) {
  const names=['a','b','c'],answer=x=>(f>>x)&1
  const worlds=Array.from({length:8},(_,x)=>({answer:answer(x),
    data:Object.fromEntries(names.map((v,i)=>[v,(x>>i)&1]))}))
  const must=names.filter((_,i)=>worlds.some((w,x)=>w.answer!==answer(x^(1<<i))))
  assert.deepEqual(identify(worlds,names).sets,[must])
}

const rows=text('../CARTE.md').split('\n').filter(l=>l.startsWith('| [')).map(l=>{
  const fields=l.split('|').map(v=>v.trim())
  const id=fields[1].match(/^\[([^\]]+)\]/)[1]
  const needs=fields[6]==='—'?[]:fields[6].split(' · ')
  assert(needs.every(x=>resource.includes(x)))
  assert.equal(needs.length>0,fields[4]==='Appui')
  return {id,needs}
})
assert.equal(new Set(rows.map(r=>r.id)).size,443)
const dependent=rows.filter(r=>r.needs.length)
const profiles=new Map()
for(const {id,needs} of dependent){
  const k=key(needs)
  if(!profiles.has(k))profiles.set(k,[])
  profiles.get(k).push(id)
}
const counts=resource.map(f=>[f,dependent.filter(r=>r.needs.includes(f)).length])
const alternatives=subsets(resource).map(S=>({size:S.length,set:S,
  count:dependent.filter(r=>subset(r.needs,S)).length}))
const lines=['# Les apports déclarés des 233 voies','',
  '[Interprétation](B7.md) · [Décompositions initiales](../CARTE.md)','',
  'Les comptes ci-dessous décrivent les appels du graphe initial. Ils ne prouvent ni la nécessité logique d’un apport ni la faisabilité de la méthode. Chaque repère appartient à un seul profil.','',
  '| Profil exact | Questions | Repères |','|---|---:|---|']
for(const [k,ids] of [...profiles].sort((a,b)=>b[1].length-a[1].length))
  lines.push('| '+k.split(' ').join(' + ')+' | '+ids.length+' | '+ids.join(', ')+' |')
lines.push('','## Couverture conditionnelle des apports déclarés','',
  'Pour chaque nombre de catégories disponibles, sous-ensembles qui satisfont le plus de listes de besoins parmi les 233 voies. Les coûts des catégories sont supposés égaux uniquement pour ce calcul. Les 210 autres voies ne font pas partie du dénominateur.','',
  '| Catégories | Maximum sur 233 | Sous-ensembles à égalité |','|---:|---:|---|')
for(let n=0;n<=resource.length;n++){
  const family=alternatives.filter(r=>r.size===n)
  const best=Math.max(...family.map(r=>r.count))
  const winners=family.filter(r=>r.count===best)
  lines.push('| '+n+' | '+best+' | '+winners.map(r=>r.set.join(' + ')||'∅').join(' / ')+' |')
}
const content=lines.join('\n')+'\n'
if(process.argv.includes('--index')) writeFileSync(source('APPORTS.md'),content)
assert.equal(text('APPORTS.md')===content,true,'Régénérer APPORTS.md avec --index')
export const info={rows:dependent.length,profiles:profiles.size,subsets:alternatives.length,
  contacts:Object.fromEntries(counts),single:dependent.filter(r=>r.needs.length===1).length}
if(process.argv.includes('--bilan'))console.log(info)
