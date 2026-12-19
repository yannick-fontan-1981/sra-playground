// B23/B27. Traduction syntaxique uniforme du premier ordre B11 en
// règles stratifiées, sans tabuler les relations possibles.
import {dual} from './polarites.mjs'
import {withComparison} from './comparateur.mjs'
import {program} from './strates.mjs'
const U='Domain'
const atom=(name,vars)=>[name,...vars].join(' ')
const union=(...lists)=>[...new Set(lists.flat())]
export function compile(formulas){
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
  return {arities,outputs,run,layers,positiveLayers:[rails.rules],positiveRun:rails.compile(),alternate:withComparison(blocks)}
}
