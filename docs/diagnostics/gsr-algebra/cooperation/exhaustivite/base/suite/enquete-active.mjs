// B94. L'hôte s'occupe des droits, du budget et de la boucle d'échange.
// Une loi provisoire peut être réfutée par une expérience d'une classe élargie.
import {coordinates} from './coordonnees.mjs'
import {family} from './hypotheses.mjs'

export function explore(width,probe,{
  ceiling=63,price=()=>1,budget=Infinity,observations=[],degree
}={}){
  if(budget!==Infinity&&(!Number.isSafeInteger(budget)||budget<0))throw Error('budget')
  const space=coordinates(width,ceiling)
  if(space.status!=='complet')return {status:'interrompu',spent:0,trace:[]}
  const {rows}=space
  const prices=rows.map(r=>price([...r]))
  const legal=[],Blocked=[]
  prices.forEach((p,i)=>{
    if(p===null)Blocked.push([i])
    else if(Number.isSafeInteger(p)&&p>0)legal.push(i)
    else throw Error('tarif')
  })
  legal.sort((a,b)=>prices[a]-prices[b]||a-b)
  const access={Legal:legal.map(i=>[i]),Blocked,First:legal.slice(0,1).map(i=>[i]),
    Next:legal.slice(1).map((q,i)=>[legal[i],q])}
  const trace=[],seen=new Map(),rejected=[]
  let spent=0
  const end=(status,extra={})=>({status,spent,trace,rejected,...extra})
  for(const [q,y] of observations){
    if(!space.degrees.has(q)||![0,1].includes(y))throw Error('observation')
    if(seen.has(q)&&seen.get(q)!==y)return end('contradiction')
    seen.set(q,y)
  }
  function fit(d){
    const f=family(space,d)
    for(const [q,y] of seen)if(!f.read(q,y))return null
    return f
  }
  let d=degree===undefined?0:degree,f=fit(d)
  for(;;){
    while(!f){
      rejected.push(d)
      if(degree!==undefined||d===width)return end('hors modèle')
      f=fit(++d)
    }
    let pair=f.propose(access)
    if(!pair.open.length){
      if(seen.size===rows.length)return end('exact',{degree:d,law:pair.base})
      if(degree!==undefined)return end('conditionnel',{degree:d,law:pair.base})
    }
    // Sans borne promise, une classe plus large peut démentir la loi courante.
    // Les droits peuvent obliger à sauter plusieurs degrés.
    let challenger=d
    const current=pair.base
    while(pair.ask===undefined&&degree===undefined&&challenger<width){
      pair=fit(++challenger).propose(access)
    }
    const q=pair.ask??pair.blocked
    // La loi courante appartient aussi à la classe élargie.
    const rival=pair.base.get(q)===current.get(q)?pair.other:pair.base
    const proposal={q,degree:d,challenger,current,rival}
    if(pair.ask===undefined)return end('inaccessible',{proposal})
    if(prices[q]>budget-spent)return end('budget',{proposal})
    const y=probe([...rows[q]])
    spent+=prices[q]
    if(![0,1].includes(y))return end('lecture invalide',{proposal})
    trace.push({q,degree:d,challenger,predicted:current.get(q),alternative:rival.get(q),y})
    seen.set(q,y)
    if(!f.read(q,y))f=null
  }
}
