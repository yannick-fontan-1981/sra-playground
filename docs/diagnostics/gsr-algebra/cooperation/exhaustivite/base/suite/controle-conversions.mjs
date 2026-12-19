// B261. Deux représentations confondues ne peuvent produire deux réponses
// différentes. Chaque test garde le champ discriminant dans la version fidèle.
import assert from 'node:assert/strict'
import {diagonal,stage,lamp} from './limites-ga03.mjs'
import {machine} from './piles.mjs'
import {goals} from './mondes-gt01.mjs'
import {checkDefinition} from './definitions-gt01.mjs'
import {calculus} from './certificats-gt01.mjs'
import {queries} from './relations-gt01.mjs'
import {compile} from './compilateur-b23.mjs'

const facts=[],separate=(name,left,right)=>{
  assert.notDeepEqual(left,right,name)
  facts.push(name)
}
const loop=machine('a',['q'],'q',q=>[q,'','a',''])
const stop=machine('a',['q'],'q',()=>['ok','','',''])
const value=program=>({run:program,input:''})
const index='1'+'0'.repeat(128)
separate('lecture de la diagonale',diagonal(()=>0)(index).bit,diagonal(()=>1)(index).bit)
assert.equal(diagonal(()=>undefined)(index).status,'unknown')
const l=i=>value(i===1?stop:loop),r=()=>value(loop)
assert.deepEqual(stage(l,0),stage(r,0))
separate('liste à la demande',stage(l,1),stage(r,1))
assert.deepEqual(lamp(stop,'').prefix(0),lamp(loop,'').prefix(0))
separate('préfixe et arrêt',lamp(stop,'').prefix(1),lamp(loop,'').prefix(1))

const input={G:[[0]],B:[[0]],Property:[],Holds:[]}
separate('issue défavorable',goals({...input,T:[[0,0,0]]})('Common'),
  goals({...input,T:[[0,0,0],[0,0,1]]})('Common'))
const inactive={Modèle:[[0]],Permis:[],Observé:[[0,0]]}
separate('portée indépendante',checkDefinition({...inactive,Défini:[]})('Ici'),
  checkDefinition({...inactive,Défini:[[0,0]]})('Ici'))

const data={Label:[[0]],R:[]}
separate('clôture du relevé',calculus({...data,Exhaustive:[[]]})('Excluded'),
  calculus({...data,Exhaustive:[]})('Excluded'))

function doors(typed){
  const {run,outputs}=compile(queries({typed}).E04)
  const result=run({Domain:[[0],[1]],rOuvre:[[0,1]],...(typed?{rPorte:[[1]],rBouton:[[0]]}:{})})
  return outputs.map(x=>result(x.name))
}
separate('sortes des quantificateurs',doors(false),doors(true))
console.log(JSON.stringify({separations:facts}))
