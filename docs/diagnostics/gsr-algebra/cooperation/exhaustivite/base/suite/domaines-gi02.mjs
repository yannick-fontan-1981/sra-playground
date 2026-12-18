import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {fixed,key,index} from './fixes-gi02.mjs'

const domains=program([[
  'Keep x v,Value x v g,Greatest g',
  'Removed x v,Value x v g,Excluded g',
  'Support c i,Tuple c i g,Greatest g',
  'Present x,Keep x v',
  'Alive c,Support c i'
],[
  'Empty x,Variable x,!Present x',
  'Failed c,Constraint c,!Alive c',
  'Inconsistent,Empty x','Inconsistent,Failed c'
],['LocallyConsistent,!Inconsistent']])

// Cohérence d'arc généralisée. Les tuples sont des données, la survie des
// supports se calcule dans le réseau, même en présence de cycles.
export function propagate({variables,constraints,closed}){
  if(closed!==true)throw Error('contraintes ouvertes')
  const Variable=names(variables.map(([x])=>x))
  const pool=new Map(variables.map(([x,vs])=>[x,new Set(names(vs).flat())]))
  const Value=[],Tuple=[],Constraint=[],equations=[],incidence=[],links=[]
  for(const [x,vs] of variables)for(const v of vs)Value.push([x,v,key('v',x,v)])
  for(const [c,{scope,rows}] of constraints.entries()){
    names(scope)
    if(!scope.every(x=>pool.has(x)))throw Error('variable inconnue')
    Constraint.push([c])
    for(const x of scope)incidence.push([x,c])
    for(const [i,row] of rows.entries()){
      if(row.length!==scope.length||!scope.every((x,j)=>pool.get(x).has(row[j])))throw Error('tuple invalide')
      const g=key('t',c,i)
      Tuple.push([c,i,g])
      equations.push([g,'and',scope.map((x,j)=>key('v',x,row[j]))])
      scope.forEach((x,j)=>links.push([key('support',x,row[j],c),g]))
    }
  }
  const uses=index(incidence),supports=index(links)
  for(const [x,v,g] of Value){
    const requirements=uses(x).map(([c])=>key('support',x,v,c))
    equations.push([g,'and',requirements])
    for(const r of requirements)equations.push([r,'or',supports(r).flat()])
  }
  const f=fixed(equations)
  return domains({Value,Tuple,Variable,Constraint,Greatest:f('Greatest'),Excluded:f('Excluded')})
}

const product=program([[
  'Out x d,Universe x,Selected d a,!Contains d a x',
  'Same x x,Universe x',
  'Absent x,Out x d',
  'Diff d a b,Contains d a x,Abstract d b,!Contains d b x'
],[
  'Concrete x,Universe x,!Absent x',
  'Multiple,Concrete x,Concrete y,!Same x y',
  'Nonempty,Concrete x',
  'Miss d a x,Concrete x,Abstract d a,!Contains d a x',
  'Reject d a,Miss d a x'
],[
  'Restriction d x,Selected d a,Concrete x',
  'Equality d x,Selected d a,Concrete x,!Multiple',
  'Bottom,!Nonempty',
  'Upper d a,Abstract d a,!Reject d a',
  'TooWide d a,Upper d a,Upper d b,Diff d a b'
],[
  'Reduced d a,Upper d a,!TooWide d a',
  'Available d,Reduced d a',
  'Removed d a x,Reduced d a,Selected d b,Contains d b x,!Contains d a x'
],[
  'NoLeast d,Selected d a,!Available d',
  'Unsuitable,NoLeast d'
],['Certified,!Unsuitable']])

export function reduceProduct({universe,components,closed}){
  if(closed!==true)throw Error('concrétisation ouverte')
  const Universe=names(universe),Selected=[],Abstract=[],Contains=[]
  names(components.map(d=>d.id))
  for(const {id,selected,sets} of components){
    names(sets.map(([a])=>a))
    if(!sets.some(([a])=>a===selected))throw Error('abstraction inconnue')
    Selected.push([id,selected])
    for(const [a,xs] of sets){
      Abstract.push([id,a])
      for(const x of xs){
        if(!universe.includes(x))throw Error('valeur inconnue')
        Contains.push([id,a,x])
      }
    }
  }
  return product({Universe,Selected,Abstract,Contains})
}

const inheritance=program([[
  'Above x y,Subtype x y','Above x z,Above x y,Subtype y z',
  'Cycle x,Above x x',
  'Type x t,Instance x t','Type x t,Instance x s,Above s t',
  'Applies x p s b,Type x s,Default s p b',
  'Shadowed x p t,Applies x p s b,Above s t,Applies x p t c'
],[
  'Source x p t b,Applies x p t b,!Shadowed x p t',
  'For x p,Source x p t b,Yes b',
  'Against x p,Source x p t b,No b',
  'Conflict x p,For x p,Against x p'
],[
  'Positive x p,For x p,!Against x p',
  'Negative x p,Against x p,!For x p'
]])
export function inherit({instances,subtypes,defaults,closed}){
  const valid=r=>r.length===2&&r.every(x=>typeof x==='string'&&x.length)
  if(closed!==true||!instances.every(valid)||!subtypes.every(valid)||
     !defaults.every(([t,p,b,...r])=>!r.length&&valid([t,p])&&[0,1].includes(b)))throw Error('types invalides')
  const p=inheritance({Subtype:subtypes,Default:defaults,Instance:instances,Yes:[[1]],No:[[0]]})
  if(p('Cycle').length)throw Error('cycle de sous-types stricts')
  return p
}

const seed=program([[
  'Conflict x,Add x,Remove x',
  'Seed x,Add x',
  'Seed x,Old x,!Remove x'
]])
const state=program([[
  'After x,Atom x g,Least g',
  'Fired i,Rule i g,Least g',
  'Restored x,After x,Remove x'
],['Lost x,Old x,!After x']])
export function cascade({atoms,before,add,remove,rules,closed}){
  if(closed!==true)throw Error('état ouvert')
  const Atom=names(atoms).map(([x])=>[x,key('atom',x)])
  const declared=xs=>Array.isArray(xs)&&xs.every(x=>atoms.includes(x))
  if(![before,add,remove].every(declared)||!rules.every(([x,body,...r])=>
    !r.length&&atoms.includes(x)&&declared(body)))throw Error('atome inconnu')
  const Old=names(before),Remove=names(remove)
  const p=seed({Old,Remove,Add:names(add)})
  if(p('Conflict').length)throw Error('effets directs contradictoires')
  const Rule=rules.map((_,i)=>[i,key('rule',i)])
  const incoming=index([...rules.map(([x],i)=>[x,key('rule',i)]),...p('Seed').map(([x])=>[x,'true'])])
  const f=fixed([['true','and',[]],
    ...Atom.map(([x,g])=>[g,'or',incoming(x).flat()]),
    ...rules.map(([,body],i)=>[key('rule',i),'and',body.map(x=>key('atom',x))])])
  return state({Atom,Rule,Old,Remove,Least:f('Least')})
}
