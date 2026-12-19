// B261. Projection des preuves, sans modification des débits B104 et GT01.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {gt01,exactReview} from './eta-gt01.mjs'

const url=f=>new URL(f,import.meta.url)
const cache=new Map()
function read(f){
  if(!cache.has(f))cache.set(f,readFileSync(url(f),'utf8').replaceAll('\r',''))
  return cache.get(f)
}
const rows=new Map(),profiles=new Map(),groups=new Set()
let group
for(const line of read('INDEX-B104.md').split('\n')){
  if(line.startsWith('## '))group=line.match(/^## (G[IAT]\d+)$/)?.[1]
  if(!group||!line.startsWith('| ['))continue
  const [,link,name,services,needs,output,condition]=line.split('|').map(s=>s.trim())
  const id=link.match(/^\[([^\]]+)\]/)[1],historic=group==='GT01'
  assert(!rows.has(id)&&name&&condition,id)
  const signature=JSON.stringify([services,needs])
  if(!historic){
    groups.add(group)
    if(!profiles.has(signature))profiles.set(signature,profiles.size+1)
  }
  rows.set(id,{id,name,group,profile:historic?'—':profiles.get(signature),services,needs,output,condition})
}
const ids=[...rows.values()].filter(r=>r.group==='GT01').map(r=>r.id)
assert.deepEqual([rows.size,groups.size,profiles.size],[443,31,69])
assert(exactReview(gt01,ids),'relecture historique incomplète')

const proofs=new Map()
function register(id,file,historical){
  assert(rows.has(id)&&!proofs.has(id),id)
  assert.equal(rows.get(id).group==='GT01',historical,id)
  const k=Number(file.slice(1,-3))
  const source='B'+(k-2)+'.md',construction='B'+(k-1)+'.md'
  const evidence=read(file).split('\n').find(s=>s.startsWith('| '+id+' |')&&s.includes(historical?'| Validé |':'Fermé'))
  assert(evidence,id)
  const token=new RegExp('(?<![A-Z0-9-])'+id+'(?![A-Z0-9-])')
  assert(token.test(read(source)),source+' '+id)
  assert(historical||token.test(read(construction)),construction+' '+id)
  read(construction)
  proofs.set(id,{source,construction,file,k,evidence})
}
for(const p of JSON.parse(read('suivi-prompts.json')).prompts){
  for(const id of p.reopened)assert(proofs.delete(id))
  for(const [id,f] of Object.entries(p.closed))register(id,f,false)
}
for(const p of JSON.parse(read('suivi-gt01.json')).prompts){
  for(const id of p.reopened)assert(proofs.delete(id))
  for(const id of p.validated)register(id,p.proof,true)
}
assert.deepEqual(new Set(proofs.keys()),new Set(rows.keys()))
const partition=JSON.parse(read('gt01-certificats-resultats.json')).finalChecks
  .find(x=>x.command==='node retraits-gt01.mjs').result
const classes=['positive','signed','extended']
const all=classes.flatMap(k=>partition[k])
assert.equal(all.length,47)
assert.deepEqual(new Set(all),new Set(ids))

// Bornes SUPÉRIEURES par lot, jamais des inférences de nécessité par mot-clé.
// Le cadre mixte est conservé quand la preuve n'exige pas de le resserrer.
const fixed=new Set([139,145,148,154,157,160,163,166])
const special={
  'E2-13':'cardinal fini + modèle par indice',
  'E15-02':'spectres + modèles par sorte',
  'E21-08':'fragment fini + modèle par indice',
  'E7-07':'réduction finie + reconnaissance',
  'E7-10':'graphe fini + reconnaissance + énumération',
  'E21-09':'critère conditionnel de Rosser',
  'E21-11':'témoin par indice ou lecture indisponible',
  'E14-09':'critère FLP + graphe fini',
  'E14-10':'seuil importé + exécution finie',
  'T08':'seuil ou suspension au crédit',
  'AB08':'tirages + horizon fini ou incomplet'
}
for(const id of Object.keys(special))assert(rows.has(id),id)
const variants={
  'E04':'domaine commun ou deux sortes explicites',
  'H07':'bord local ou fermeture depuis les issues',
  'I04':'bornes brutes ou intervalles valides',
  'I07':'images finales ou contrôle des blocages',
  'P03':'besoin donné ou vocabulaire de propriétés',
  'R01':'préimage ou opérateurs par faits',
  'Y04':'annonce publique ou événement par agent',
  'E5-09':'deux lectures ou trois ordres et traces',
  'E6-04':'diagonale globale ou typée',
  'E14-04':'coupe certifiée ou vérification de la coupe',
  'E15-13':'borne haute ou deux transferts',
  'E21-01':'quotient ou contrôle des prémisses',
  'E25-03':'projection ou témoins et portée exhaustive'
}
const declarations=JSON.parse(read('historique-b244.json')).inventory
const meta=[]
for(const r of rows.values()){
  const {id,group,needs}=r,{file,source,construction,k,evidence}=proofs.get(id)
  const historic=group==='GT01'
  const channel=id==='E21-11'?'lecteur de bits':id==='E7-10'?'liste indexée (énumération)':
    needs.includes('agir')?'agir et lire':needs.includes('lire')?'lecture':'aucun ajouté'
  const regime=historic?'GT':fixed.has(k)||(k===142&&!['E07','E09'].includes(id))?'F':'M'
  const mode=historic?classes.find(key=>partition[key].includes(id)):regime
  const result=special[id]??(channel==='agir et lire'?'dialogue sur préfixe':channel==='lecture'?'instantané de lecture':'sortie finie')
  const variant=historic?(declarations.find(x=>x.id===id).diagnostic?'Défini fourni ou projection justifiée':variants[id]??'B5'):'voir contrat'
  meta.push({...r,mode,channel,result,variant,source,construction,file,evidence})
}
const tally=key=>Object.fromEntries([...new Set(meta.map(r=>r[key]))].map(x=>[x,meta.filter(r=>r[key]===x).length]))
assert.deepEqual(tally('mode'),{F:94,M:302,positive:17,signed:6,extended:24})
const counts={catalogue:meta.length,groups:groups.size,profiles:profiles.size,modes:tally('mode'),channels:tally('channel'),results:tally('result')}
for(const f of ['B103.md','B150.md','B260.md','representation.mjs','strates.mjs',
  'compilateur-b23.mjs','polarites.mjs','machine-b25.mjs','requetes.mjs',
  'controle-representation.mjs','controle-conversions.mjs','registre-commun.mjs'])read(f)
const digest=createHash('sha256')
for(const [file,contents] of [...cache].sort(([a],[b])=>a<b?-1:1)){
  // L'inscription ultérieure d'une preuve globale ne change pas le débit local.
  const data=file==='suivi-prompts.json'?JSON.stringify(JSON.parse(contents).prompts):contents
  digest.update(JSON.stringify([file,data]))
}
const signature=digest.digest('hex')
const index=['# B261 · Affectation des 443 contrats','',
  '[Convention](B260.md) · [Lecture des colonnes et variantes](B261.md) · [Preuve](B262.md)','',
  'Les numéros de profil sont locaux à cet index. Les trois liens de chaque ligne désignent respectivement le contrat, la construction et le verdict. Les limites de ces documents restent en vigueur.','',
  'Sources normalisées LF, SHA-256 '+signature+'.','',
  '| Fiche | Groupe | Profil | Services | Apports B104 | Mode | Canal | Arrêt ou lecture | Variante | Contrat, preuve, verdict |',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...meta.map(r=>{
    const links=[r.source,r.construction,r.file].map(f=>'['+f.slice(0,-3)+']('+f+')').join(' · ')
    return '| '+[r.id+' · '+r.name,r.group,r.profile,r.services,r.needs,r.mode,r.channel,r.result,r.variant,links].join(' | ')+' |'
  }),''].join('\n')
const output='INDEX-B261.md'
const cli=process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href
if(cli&&process.argv.includes('--write'))writeFileSync(url(output),index)
export const registry={counts,signature,current:read(output)===index}
if(cli){
  assert(registry.current,'index de représentation à réexaminer')
  console.log(JSON.stringify(registry))
}
