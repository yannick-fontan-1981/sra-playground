// B71. Même arbre de traduction que B23. Les deux valeurs des atomes
// sont des données explicites. Les négations internes deviennent des preuves.
import {program} from './strates.mjs'

export function dual(){
  const rules=[
    'Id x x,Domain x',
    'Lt x y,Succ x y',
    'Lt x z,Lt x y,Succ y z',
    'Ne x y,Lt x y',
    'Ne y x,Lt x y',
    'Ordered x,First x',
    'Ordered x,Last x'
  ]
  const emit=(...parts)=>rules.push(parts.join(','))
  function leaf(p,node){
    const input=p.tag==='R'?['r'+p.name,'n'+p.name]:['Id','Ne']
    for(const [i,name] of input.entries())emit((i?'no':'')+node.call,[name,...p.args].join(' '))
  }
  function bar(p,{call,name,vars},l,r){
    // Faux dès qu'un même témoin rend les deux opérandes vrais.
    emit('no'+call,l.call,r.call)
    const bound=l.vars.includes(p.x)||r.vars.includes(p.x)
    const args=bound?[...vars,p.x]:vars
    const fail=bound?['Fail'+name,...args].join(' '):call
    for(const side of new Set([l,r]))
      emit(fail,'no'+side.call,...args.filter(x=>!side.vars.includes(x)).map(x=>'Domain '+x))
    if(!bound)return
    // Prouver le défaut d'au moins un opérande sur toute la chaîne.
    const prev=['Scan'+name,...vars,'prev'].join(' ')
    const here=['Scan'+name,...args].join(' ')
    emit(here,fail,'First '+p.x)
    emit(here,prev,'Succ prev '+p.x,fail)
    emit(call,here,'Last '+p.x)
  }
  return {leaf,bar,rules,compile:()=>program([rules])}
}
