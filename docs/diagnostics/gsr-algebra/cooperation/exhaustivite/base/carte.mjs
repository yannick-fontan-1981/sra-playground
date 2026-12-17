// Générateur documentaire. Les rapprochements sont choisis dans voies.txt,
// jamais déduits du titre d'une question ou du nombre de ses voisins.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {results} from './preuves.mjs'
import {checks} from './extensions.mjs'
import {checkDiagrams} from './diagrammes.mjs'
import {posix} from 'node:path'
const url=p=>new URL(p,import.meta.url)
const read=p=>readFileSync(url(p),'utf8').replaceAll('\r','')
const lines=p=>read(p).trim().split('\n')
const cells=l=>l.split('|').slice(1,-1).map(c=>c.trim())
const insert=(m,k,v)=>{assert(!m.has(k),'doublon '+k);m.set(k,v)}
const list=s=>s==='-'?[]:s.split(' ')
const ops=new Map(),questions=new Map(),routes=new Map()
for(const line of lines('OPERATIONS.md').filter(l=>/^\| [a-z]+ \|/.test(l))) {
  const [id,type,calls,meaning]=cells(line)
  assert(['S','B','D','E','A','M'].includes(type)&&meaning,id)
  const deps=list(calls)
  assert.equal(deps.length,new Set(deps).size,id)
  insert(ops,id,{type,deps,meaning})
}
function expand(key,path=[]) {
  const op=ops.get(key)
  assert(op,'opération inconnue '+key)
  assert(!path.includes(key),'cycle '+[...path,key].join(' → '))
  if (!op.all) op.all=new Set([key,...op.deps.flatMap(id=>[...expand(id,[...path,key])])])
  return op.all
}
for(const [id,op] of ops) {
  const all=expand(id)
  if ('SBD'.includes(op.type)) for(const k of all)
    assert('SBD'.includes(ops.get(k).type),'fuite vers une extension dans '+id)
  if(op.type==='D') assert(all.has('barre'),id)
}
let title
for(const l of lines('../passe-3/CATALOGUE.md')) {
  if(l.startsWith('## Annexes')) break
  if(l.startsWith('## ')) title=l.slice(3)
  if(!l.startsWith('| [')) continue
  const [link,name]=cells(l)
  const [,key,target]=link.match(/^\[([^\]]+)\]\((.+)\)$/)
  assert(existsSync(url('../passe-3/'+target.split('#')[0])),key)
  insert(questions,key,{name,title,link:'['+key+']('+posix.normalize('../passe-3/'+target)+')'})
}
assert.equal(questions.size,443)
for(const line of lines('voies.txt')) {
  const [expr,note,...other]=line.split('|')
  const [key,...steps]=expr.split(' ')
  assert(questions.has(key)&&steps.length&&note&&other.length===0,'ligne invalide '+line)
  assert.equal(steps.length,new Set(steps).size,key)
  const reach=new Set(steps.flatMap(k=>[...expand(k)]))
  const byType=t=>[...reach].filter(k=>ops.get(k).type===t).sort()
  const extra=byType('E'), needs=byType('A')
  const kind=needs.length?'Appui':extra.length?'Extension':byType('B').length?'Relation':'Syntaxe'
  insert(routes,key,{key,steps,reach,kind,extra,needs,note})
}
assert.deepEqual([...routes.keys()],[...questions.keys()],'écart entre les 443 repères et les voies')
const rows=[...routes.values()]
const count=kind=>rows.filter(x=>x.kind===kind).length
const totals=Object.fromEntries(['Syntaxe','Relation','Extension','Appui'].map(k=>[k,count(k)]))
const formulas=lines('FORMULES.md').filter(l=>/^\| [A-Z]+\d/.test(l)).map(l=>cells(l)[0])
assert.deepEqual(formulas,rows.filter(r=>r.kind==='Relation').map(r=>r.key),'portée des formules')
const summary=lines('README.md').filter(l=>l.startsWith('| ')).map(cells)
for(const [k,n] of Object.entries(totals))assert(summary.some(r=>r[0]===k && Number(r[1])===n),k)
const sep=xs=>xs.join(' · ')||'—'
const table=['# B3 · Les 443 décompositions proposées','',
  '[Bilan](README.md) · [Opérations](OPERATIONS.md) · [Dépendances inverses](DEPENDANCES.md) · [Formules](FORMULES.md) · [Calculs vérifiés](DERIVATIONS.md)','',
  'Chaque ligne donne des sous-calculs à réunir, parfois en parallèle. Leur signature et les appels internes figurent dans le dictionnaire. Le repère ouvre la famille ou le lot d’origine. Les deux colonnes de droite avant la condition sont calculées par fermeture transitive des dépendances. Un tiret indique qu’aucun outil supplémentaire de cette catégorie n’est appelé par cette voie. Une entrée de relation reste à interpréter. Aucune ligne ne vaut validation du joueur.','']
let group
for(const {key,steps,kind,extra,needs,note} of rows) {
  const {title,name,link}=questions.get(key)
  if(title!==group) {
    group=title
    table.push('','## '+title,'','| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |','|---|---|---|---|---|---|---|')
  }
  table.push('| '+[link,name,sep(steps),kind,sep(extra),sep(needs),note].join(' | ')+' |')
}
const inverse=['# B3 · Dépendances des constructions proposées','',
  '[Bilan](README.md) · [Définitions](OPERATIONS.md) · [443 questions](CARTE.md)','',
  'Les dépendances vont des entrées vers le résultat. Pour chaque opération, la portée compte une seule fois chaque question qui l’appelle en direct ou par un détour. Les colonnes ne sont pas additives. Retirer une opération invalide ces constructions tant qu’on ne les remplace pas. Ce calcul ne prouve pas que leur résultat est impossible par une autre voie.','',
  '| Opération | Type | Appelle | Utilisée par | Questions directes | Portée |','|---|---|---|---|---:|---:|']
const usage=[]
for (const [id,op] of ops) {
  const parents=[...ops.keys()].filter(k=>ops.get(k).deps.includes(id))
  const direct=rows.filter(r=>r.steps.includes(id)).map(r=>r.key)
  const covered=rows.filter(r=>r.reach.has(id)).map(r=>r.key)
  assert(covered.length,'opération orpheline '+id)
  inverse.push('| '+[id,op.type,sep(op.deps),sep(parents),direct.length,covered.length].join(' | ')+' |')
  usage.push({id,type:op.type,direct,covered})
}
inverse.push('','## Repères appelant directement chaque opération','')
for(const {id,direct} of usage) if(direct.length)
  inverse.push('- **'+id+'** · '+direct.join(', '))
for(const [file,body] of [['CARTE.md',table],['DEPENDANCES.md',inverse]]) {
  const text=body.join('\n')+'\n'
  if(process.argv.includes('--index')) writeFileSync(url(file),text)
  assert.equal(read(file)===text,true,'régénérer '+file+' avec --index')
}
for(const file of ['README.md','BASE.md','CARTE.md','OPERATIONS.md','FORMULES.md','DEPENDANCES.md','DERIVATIONS.md']) {
  for(const [,path,anchor] of read(file).matchAll(/\]\(([^)#]+)(?:#([^)]+))?\)/g)) {
    if (path.startsWith('https:'))continue
    assert(existsSync(url(path)),path)
    if(anchor) assert(read(path).includes('id="'+anchor+'"'),path+'#'+anchor)
  }
}
const types=Object.fromEntries([...'SBDEAM'].map(t=>[t,usage.filter(u=>u.type===t).length]))
for (const [k,label] of Object.entries({S:'Conventions de représentation', B:'Constructeurs de la base',D:'Définitions relationnelles',E:'Extensions de travail',A:'Apports à déclarer',M:'Méthodes composées'}))
  assert(summary.some(r=>r[0]===label && Number(r[1])===types[k]),label)
const finite=checkDiagrams()
console.log({questions:questions.size,totals,ops:ops.size,types,results,checks,finite})
if(process.argv.includes('--details')) {
  console.log('Appels transitifs',usage.map(u=>u.id+'='+u.covered.length).join(', '))
  for (const k of ['Syntaxe','Relation']) console.log(k,rows.filter(r=>r.kind===k).map(r=>r.key).join(' '))
}
export {ops,rows,questions}
