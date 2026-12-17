// B89. Expériences statiques, déterministes, toutes disponibles.
// Chaque monde peut admettre plusieurs décisions finales.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
const solve=program([[
  'Lt i j,Next i j',
  'Lt i k,Lt i j,Next j k',
  'Ne i j,Lt i j',
  'Ne j i,Lt i j',
  'Split s t,Read s a x,Read t a y,Ne x y',
  'Match s t a,Read s a x,Read t a x',
  'Prefix s t a,Match s t a,First a',
  'Prefix s t b,Prefix s t a,After a b,Match s t b',
  'Twin s t,Prefix s t a,Last a',
  // Pour chaque monde de référence, exiger la même décision sur toute sa classe.
  'Fits s t d,Split s t,Option d',
  'Fits s t d,Accept t d,World s',
  'Until s t d,Fits s t d,Start t',
  'Until s t d,Until s u d,Later u t,Fits s t d',
  'Choice s d,Until s t d,End t',
  'Ready s,Choice s d',
  'All s,Ready s,Start s',
  'All t,All s,Later s t,Ready t',
  'Possible,All s,End s',
  // Un monde témoin peut rejeter chaque décision dans une même classe.
  'Block s d,Twin s t,Reject t d',
  'Denied s d,Block s d,Head d',
  'Denied s e,Denied s d,More d e,Block s e',
  'Impossible,Denied s d,Tail d'
]])

export function observable(outcomes,allowed){
  const n=outcomes.length,m=outcomes[0]?.length,k=allowed[0]?.length
  if(!m||!k||allowed.length!==n)throw Error('table vide ou non alignée')
  const Read=[],Accept=[],Reject=[]
  for(let a=0;a<m;a++){
    const ids=new Map()
    for(const [s,row] of outcomes.entries()){
      const v=row[a]
      if(row.length!==m||typeof v!=='string'&&!Number.isSafeInteger(v))throw Error('mesure manquante')
      if(!ids.has(v))ids.set(v,ids.size)
      Read.push([s,a,ids.get(v)])
    }
  }
  for(const [s,row] of allowed.entries()){
    if(row.length!==k)throw Error('décision manquante')
    for(const [d,v] of row.entries()){
      if(typeof v!=='boolean')throw Error('décision manquante')
      if(v)Accept.push([s,d])
      else Reject.push([s,d])
    }
  }
  const chain=l=>range(l-1).map(i=>[i,i+1])
  const result=solve({Read,Accept,Reject,World:range(n).map(i=>[i]),Option:range(k).map(i=>[i]),
    Start:[[0]],End:[[n-1]],Later:chain(n),Next:chain(n),
    First:[[0]],Last:[[m-1]],After:chain(m),Head:[[0]],Tail:[[k-1]],More:chain(k)})
  if(result('Possible').length+result('Impossible').length!==1)throw Error('preuve')
  return result
}
