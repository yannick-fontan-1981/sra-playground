// B270. Les deux moteurs reçoivent les mêmes termes sources et lignes.
import {build} from './requetes.mjs'
import {compile} from './compilateur-b23.mjs'
import {machineLayers,prepareVM} from './machine-b25.mjs'
import {machine,valid,triple,branch} from './piles.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'

const spec=(layers,cases,successor=false)=>({layers,cases,options:{successor}})
const graph=range(48).flatMap(x=>[1,6].filter(k=>x+k<48).map(k=>[x,x+k]))
const U=range(4096).map(x=>[x])
const difference=dense=>spec([['Free x,U x,!Blocked x']],[
  [{U,Blocked:U.filter(([x])=>Boolean(x%16)===dense)}]
])

// Même corpus B267. Les quatre modes couvrent vide, deux alternances et plein.
const domain=[0,'0']
const gt01=Object.values(build()).map(forms=>{
  const {layers,arities}=compile(forms)
  return spec(layers,range(4).map(mode=>{
    const input={Domain:domain.map(x=>[x])}
    let i=0
    for(const [name,k] of arities)
      input['r'+name]=[...words(domain,k)].filter(()=>Boolean(mode&(1<<(i++%2))))
    return [input]
  }))
})
const loop=machine('a',['q'],'q',q=>[q,'','a',''])
const machines=[[valid,'Pab'],[valid,'P'],[triple,'abc'],[branch,'a'],[loop,'a']]
const prefixes=machines.flatMap(([run,word])=>{
  const input=prepareVM(run)(word)
  return [0,1,2,4,8,24].map(budget=>[input,budget])
})

export const suites={
  closure:[spec([['R x y,Edge x y','R x z,R x y,Edge y z']],[[{Edge:graph}]])],
  dense:[difference(true)],
  sparse:[difference(false)],
  successor:[spec([['Next +t,U t']],[[{U},U.length]],true)],
  gt01,
  vm:[spec(machineLayers,prefixes,true)]
}
