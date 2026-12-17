// La carte B3 a déjà effectué la fermeture des appels. Conserver les
// appels d'origine pour ne pas attribuer à une capacité un théorème de réduction.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const path=f=>new URL(f,import.meta.url)
const read=f=>readFileSync(path(f),'utf8').replaceAll('\r','')
const ext=['fixe','liste','pli','terme','trace']
const rows=read('../CARTE.md').split('\n').filter(l=>l.startsWith('| [')).map(l=>{
  const [label,,,kind,resources,sources]=l.split('|').slice(1).map(x=>x.trim())
  const key=label.match(/^\[([^\]]+)\]/)[1]
  const used=resources==='—'?[]:resources.split(' · ')
  assert(used.every(r=>ext.includes(r)))
  const mask=used.reduce((m,k)=>m|(1<<ext.indexOf(k)),0)
  return {key,kind,mask,external:sources!=='—'}
})
assert.equal(rows.length,443)
assert.equal(new Set(rows.map(r=>r.key)).size,443)
const table=Array.from({length:32},(_,mask)=>{
  const included=rows.filter(r=>(r.mask&~mask)===0)
  const isolated=included.filter(r=>!r.external).length
  const name=ext.filter((_,i)=>mask&(1<<i)).join(' + ')||'aucune'
  return {mask,name,isolated,external:included.length-isolated,total:included.length}
})
assert.deepEqual(table.filter(r=>r.total===443).map(r=>r.mask),[31])
const id=r=>r.key
const profiles=new Map()
for(const r of rows){
  const name=r.mask===0?r.kind:r.external?'Appui, '+table[r.mask].name:'Extension, '+table[r.mask].name
  if(!profiles.has(name))profiles.set(name,[])
  profiles.get(name).push(r)
}
assert.deepEqual([...profiles.values()].flat().map(id).sort(),rows.map(id).sort())
const lines=['# B14 · Portée des ressources dans les 443 voies','',
  '[Résultat logique et limites](B14.md) · [Carte initiale et conditions de chaque voie](../CARTE.md)','',
  '## Les 32 choix possibles de services supplémentaires','',
  'On conserve les conventions, les données interprétées, EQ et un lieur complet. Une ligne compte les voies dont toutes les extensions déclarées sont disponibles. La deuxième colonne numérique suppose également les apports indiqués par la carte. Les deux conventions de syntaxe sont incluses. Ces comptes décrivent les dépendances du plan de construction. Ils ne mesurent ni succès ni minimalité intrinsèque.','',
  '| Extensions disponibles | Sans apport externe | Avec apport à fournir | Total |',
  '|---|---:|---:|---:|',...table.map(t=>'| '+[t.name,t.isolated,t.external,t.total].join(' | ')+' |'),
  '','## Index disjoint des besoins exacts','',
  'Chaque repère figure une seule fois. Appui sans extension désigne les voies qui demandent seulement des apports en plus du noyau.','',
  '| Profil exact | Nombre | Repères |','|---|---:|---|']
for(const [name,list] of profiles)
  lines.push('| '+(name==='Appui'?'Appui sans extension':name)+' | '+list.length+' | '+list.map(id).join(', ')+' |')
const md=lines.join('\n')+'\n'
if(process.argv.includes('--index'))writeFileSync(path('PORTEE.md'),md)
assert.equal(read('PORTEE.md'),md)
console.log(table[0],table[1],table[31],profiles.size,'profils')
console.log('Voies affectées par retrait individuel',ext.map((name,i)=>[name,443-table[31^(1<<i)].total]))
