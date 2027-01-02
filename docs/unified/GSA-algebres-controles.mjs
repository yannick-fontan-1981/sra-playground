// Examinateur uniquement. Petits univers exposés, sans appel à GSA.
// Exécuter avec node GSA-algebres-controles.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const I=([z,x,y,b])=>b-x-y+z
const rows=[[24,24,24,47],[30,30,29,48],[33,33,33,41],[39,39,38,38],[25,25,25,25]]
const total=rows.reduce((a,r)=>a.map((x,i)=>x+r[i]),[0,0,0,0])
assert.deepEqual(total,[151,151,149,199])
assert.deepEqual(rows.map(I),[23,19,8,0,0])
assert.equal(I(total),50)
assert.equal(total[3]-total[0],49-1)
assert.equal(I([1,0,0,0]),1) // interaction positive malgré perte nette
assert.equal(I([0,1,1,1]),-1) // deux méthodes suffisantes, aucune nuisance face à chacune

// Borne de signe sur quatre sorties binaires partiellement connues.
const values=[0,1,null]
let intervals=0
for(const a of values)for(const b of values)for(const c of values)for(const d of values){
  const bounds=[a,b,c,d].map(x=>x==null?[0,1]:[x,x])
  const [[l0,u0],[l1,u1],[l2,u2],[l3,u3]]=bounds
  const possible=[]
  for(const x of new Set(bounds[0]))for(const y of new Set(bounds[1]))
  for(const z of new Set(bounds[2]))for(const w of new Set(bounds[3]))
    possible.push(I([x,y,z,w]))
  assert.equal(l3-u1-u2+l0,Math.min(...possible))
  assert.equal(u3-l1-l2+u0,Math.max(...possible))
  intervals++
}

// Un témoin disparaît lors d’une mesure. Une préparation peut le sauvegarder.
// À T0, la réponse publique future (accord ou refus) reste inconnue.
// Le raisonnement porte sur les contrats connus, jamais sur le tirage.
const entries=[]
for(const budget of [2,3,4,5,6])for(const source of ['a','b'])
for(const needed of ['a','b'])for(const duration of [0,1,2])
for(const durable of [false,true])for(const hidden of [false,true]){
  if(hidden&&durable)continue
  entries.push(Object.freeze({budget,source,needed,duration,durable:hidden?null:durable}))
}
function forecast({budget,source,needed,duration,durable}){
  // Unité de temps par préparation, mesure, seconde méthode et réception finale.
  // Sans préparation : t=1 à la mesure. Avec préparation : t=2.
  const matching=source===needed
  const single=budget>=3&&matching
  const prepared=budget>=4&&matching
  const held=duration>=1
  // Si durable est inconnu, distinguer les deux mondes sans lever l’inconnue.
  const list=durable===null?[false,true]:[durable]
  const signs=list.map(stable=>Number(prepared&&(stable||held))-Number(single&&stable))
  return Object.freeze({onRefusal:Object.freeze([...new Set(signs)].sort()),
    onAgreement:budget>=3?0:-1,strictBeforeOnly:prepared&&held&&durable===false})
}
// Sceller toutes les annonces avant de fabriquer les retours.
const T0=entries.map(e=>forecast(e))
const seal=hash({entries,T0})

// Vérificateur par déroulement d’un automate, sans appel à forecast.
// Politique fixe de contrôle. Le bras préparation seule n’a pas
// d’usage possible de la sauvegarde et n’effectue donc pas ce prélèvement.
// L’ordre tardif essaie de sauvegarder seulement après la mesure.
function replay(e,stable,positive,prep,rescue,late=false){
  let time=0,live=e.source,copy,until=-1
  function save(){
    time++
    if(live!==undefined){copy=live;until=time+e.duration}
  }
  function finish(){return Number(++time<=e.budget)}
  if(prep&&rescue&&!late)save()
  time++
  if(!stable)live=undefined
  if(positive)return finish()
  if(!rescue)return 0
  if(prep&&late)save()
  if(live!==e.needed && !(copy===e.needed&&time<=until))return 0
  time++
  return finish()
}
let unknown=0,ordered=0,worlds=0
for(const [i,e] of entries.entries()){
  const got=new Set()
  for(const stable of e.durable===null?[false,true]:[e.durable]){
    for(const positive of [false,true]){
      const arms=[[false,false],[true,false],[false,true],[true,true]]
      const raw=arms.map(([a,b])=>replay(e,stable,positive,a,b))
      // Au budget minimal, une préparation superflue peut faire perdre
      // même l'accord. Rendre cette perte visible au lieu de l'ignorer.
      if(positive)assert.equal(I(raw),T0[i].onAgreement)
      else{
        got.add(I(raw))
        if(T0[i].strictBeforeOnly){
          assert.deepEqual(raw,[0,0,0,1])
          assert.equal(replay(e,stable,false,true,true,true),0)
          ordered++
        }
      }
      worlds++
    }
  }
  assert.deepEqual([...got].sort(),T0[i].onRefusal)
  if(got.size>1)unknown++
}
assert.equal(hash({entries,T0}),seal)
assert.ok(ordered>0&&unknown>0)
console.log(JSON.stringify({scope:'contrôles de conception hors K',total,interaction:I(total),
  intervals,entries:entries.length,publicSignatures:new Set(entries.map(e=>JSON.stringify(e))).size,
  worlds,ordered,unknown,seal}))
