// B261. Comparer les exécutions séparées et la somme, avec les mêmes
// identifiants locaux et des faits contradictoires entre coupes.
import assert from 'node:assert/strict'
import {bundle} from './representation.mjs'
import {compile} from './compilateur-b23.mjs'
import {build} from './requetes.mjs'
import {words} from '../../passe-3/invention.mjs'
import {program} from './strates.mjs'
import {machineLayers,prepareVM} from './machine-b25.mjs'
import {machine,valid,triple} from './piles.mjs'
import {snapshot} from './certificats-gt01.mjs'

const stats={instances:0,relations:0,vm:0}
const programs=Object.entries(build()).map(([id,forms])=>[id,compile(forms)])
assert.equal(programs.length,47)
const ordered=rows=>rows.map(JSON.stringify).sort()
function check(read,id,context,name,rows){
  assert.deepEqual(ordered(read(id,context,name)),ordered(rows),[id,context,name].join('/'))
  stats.relations++
}
for(const dual of [false,true]){
  const run=bundle(programs.map(([id,p])=>[id,dual?p.positiveLayers:p.layers]))
  const requests=[]
  for(const [id,p] of programs)for(const context of [0,'0',1]){
    const domain=context===1?[0]:[0,1]
    const input={Domain:domain.map(x=>[x])}
    if(dual)Object.assign(input,{First:[[0]],Last:[[domain.at(-1)]],Succ:domain.length===2?[[0,1]]:[]})
    let i=0
    for(const [name,n] of p.arities){
      const pos=[],neg=[]
      for(const row of words(domain,n)){
        const value=(i++%3===0)
        const present=context==='0'?!value:context===0&&value
        if(present)pos.push(row)
        else neg.push(row)
      }
      input['r'+name]=pos
      if(dual)input['n'+name]=neg
    }
    requests.push({id,context,input})
  }
  const {read}=run(requests)
  for(const {id,context,input} of requests){
    const p=programs.find(([k])=>k===id)[1]
    const local=(dual?p.positiveRun:p.run)(input)
    for(const {name} of p.outputs)for(const prefix of dual?['','no']:[''])
      check(read,id,context,prefix+name,local(prefix+name))
    stats.instances++
  }
}

// Deux actions de machine différentes réutilisent les mêmes dates et cellules.
// Un calcul divergent ne doit ni empêcher ni décider un autre arrêt.
const loop=machine('a',['q'],'q',q=>[q,'','a',''])
const config={successor:true},limit=36
const group=bundle([['VM',machineLayers]],config)
const local=program(machineLayers,config)
const instances=[[valid,'Pab'],[loop,'a'],[triple,'abc'],[valid,'P']]
  .map(([run,word],context)=>({id:'VM',context,input:prepareVM(run)(word)}))
const combined=group(instances,limit)
assert(combined.interrupted)
for(const {context,input} of instances){
  const expected=local(input,limit)
  assert.equal(expected.interrupted,context===1)
  for(const name of ['Config','Cell','Emit','Step'])
    check(combined.read,'VM',context,name,expected(name))
  stats.vm++
}

// Fermeture locale, y compris pour les corps entièrement négatifs.
const versioned=bundle([['V',[
  ['Reach scope x,Edge scope x','Reach x z,Reach x y,Edge y z'],
  ['Missing x,Item x,!Reach x x','Quiet,!Active']
]]])
const a={id:'V',context:0,input:{Edge:[[0,1]],Item:[[0]],Active:[]}}
const b={id:'V',context:1,input:{Edge:[[1,0]],Item:[[0]],Active:[[]]}}
const v=versioned([b,a])
check(v.read,'V',0,'Quiet',[[]])
check(v.read,'V',1,'Quiet',[])
check(v.read,'V',0,'Missing',[[0]])
check(v.read,'V',0,'Reach',[[0,1]])
assert.throws(()=>v.read('V',2,'Quiet'),/inactif/)
assert.throws(()=>versioned([a,a]),/répété/)
assert.throws(()=>versioned([{...a,input:{Edge:[],Item:[]}}]),/incomplète/)
assert.throws(()=>bundle([['V',[['R x,P x,!Q x']]]],config),/négation/)

// Témoins de pertes d'information, calculés par les programmes d'origine.
const closed=snapshot({Envoyé:[],Reçu:[],Actif:[]})
const inFlight=snapshot({Envoyé:[[0]],Reçu:[],Actif:[]})
assert.deepEqual(closed('Terminated'),[[]])
assert.deepEqual(inFlight('Terminated'),[])
const first=group([instances[1]],4)
assert(first.interrupted&&first.read('VM',1,'Step').length===4)
console.log(JSON.stringify(stats))
