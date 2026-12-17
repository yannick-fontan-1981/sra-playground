// B23/B27. Traduction syntaxique uniforme du premier ordre B11 en
// règles stratifiées, sans tabuler les relations possibles.
import {dual} from './polarites.mjs'
import {withComparison} from './comparateur.mjs'
import assert from 'node:assert/strict'
import {model} from '../noyau.mjs'
import {build} from './requetes.mjs'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
const U='Domain'
const atom=(name,vars)=>[name,...vars].join(' ')
const union=(...lists)=>[...new Set(lists.flat())]
function compile(formulas){
  const rails=dual()
  const arities=new Map(),nodes=new Map(),layers=[['Id x x,Domain x']]
  const blocks=[{rules:layers[0]}]
  function emit(p){
    if(nodes.has(p))return nodes.get(p)
    const name='f'+nodes.size
    const node={name}
    nodes.set(p,node)
    if(p.tag==='B'){
      const l=emit(p.p),r=emit(p.q)
      node.vars=union(l.vars,r.vars).filter(v=>v!==p.x)
      node.call=atom(name,node.vars)
      rails.bar(p,node,l,r)
      const witness=atom('w'+name,node.vars)
      layers.push([[witness,l.call,r.call].join(',')])
      layers.push([[atom(name,node.vars),...node.vars.map(v=>atom(U,[v])),'!'+witness].join(',')])
      // B35. E07 construit les contextes et l'ensemble des témoins.
      // Pour une liaison fictive de NON-ET, toute marque suffit
      // sur un domaine non vide. Réutiliser celle d'un paramètre.
      const contexts='ctx'+name
      const bound=l.vars.includes(p.x)||r.vars.includes(p.x)
      const x=bound?p.x:node.vars[0]??'mark'
      const bindings=node.vars.length?node.vars:[x]
      const source=[l.call,r.call]
      if(!bound&&!node.vars.length)source.push(atom(U,[x]))
      blocks.push({rules:[
        [atom(contexts,node.vars),...bindings.map(v=>atom(U,[v]))].join(','),
        [atom('w'+name,[...node.vars,x]),...source].join(',')
      ],comparison:[name,contexts,'w'+name]})
    }else{
      node.vars=union(p.args)
      if(p.tag==='R')arities.set(p.name,p.args.length)
      node.call=atom(name,node.vars)
      rails.leaf(p,node)
      const read=atom(p.tag==='R'?'r'+p.name:'Id',p.args)
      layers.push([atom(name,node.vars)+','+read])
      blocks.push({rules:layers.at(-1)})
    }
    return node
  }
  const outputs=formulas.map(emit)
  const run=program(layers)
  return {arities,outputs,run,positiveRun:rails.compile(),alternate:withComparison(blocks)}
}
let cases=0,answers=0,positive=0,negative=0
const queries=build()
for(const [key,formulas] of Object.entries(queries)){
  const {arities,outputs,run,positiveRun,alternate}=compile(formulas)
  for(const n of [1,2,3,5,7])for(let seed=0;seed<5;seed++){
    const domain=range(n),tables={},input={Domain:domain.map(x=>[x])}
    const rails={First:[[0]],Last:[[n-1]],Succ:range(n-1).map(i=>[i,i+1])}
    let k=0
    for(const [name,arity] of arities){
      const rows=[],negativeRows=[]
      words(domain,arity).forEach((tuple,i)=>{
        const value=seed===1||(seed>=2&&(i*17+k*5+seed*3)%11<seed+1)
        if(value)rows.push(tuple)
        else negativeRows.push(tuple)
      })
      rails['n'+name]=negativeRows
      tables[name]={rows,arity}
      input['r'+name]=rows
      k++
    }
    const original=model(domain,tables),result=run(input),counted=alternate(input)
    const dualResult=positiveRun({...input,...rails})
    outputs.forEach(({name,vars},i)=>{
      const actual=new Set(result(name).map(JSON.stringify))
      assert.deepEqual(new Set(counted(name).map(JSON.stringify)),actual,key)
      assert.deepEqual(new Set(dualResult(name).map(JSON.stringify)),actual,key)
      const absent=new Set(dualResult('no'+name).map(JSON.stringify))
      for(const tuple of words(domain,vars.length)){
        const env=new Map(vars.map((x,j)=>[x,tuple[j]]))
        const answer=original(formulas[i],env)
        assert.equal(actual.has(JSON.stringify(tuple)),answer,key)
        assert.equal(absent.has(JSON.stringify(tuple)),!answer,key)
        if(answer)positive++
        else negative++
        answers++
      }
    })
    cases++
  }
}
assert.equal(cases,47*25)
export const translation={cases,answers,positive,negative}
console.log(translation)
