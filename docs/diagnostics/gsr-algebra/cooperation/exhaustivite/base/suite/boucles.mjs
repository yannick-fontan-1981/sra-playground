// B28. L'apprenant reçoit les images depuis le départ, sans identité du banc.
import {prepare} from './capteurs.mjs'
import {infer,audit,letters,follow} from './apprentissage.mjs'

export function challenge(run,budget=40,method='double'){
  const {lab,encode}=prepare(run)
  const before=infer(lab.peek),initial=lab.cost().commands+8
  const probes=[]
  // Boucle à un geste, suivie d'une transition que le modèle distingue.
  for(const [i,p] of before.access.entries())for(const a of letters){
    if(follow(before,i,a)!==i)continue
    for(const b of letters)if(before.observations[follow(before,i,b)]!==before.observations[i])
      probes.push({p,a,b})
  }
  const limit=16
  const dense=Array.from({length:limit},(_,i)=>i+1)
  const powers=dense.filter(n=>(n&(n-1))===0)
  const order=method==='dense'?dense:[...new Set([...powers,...dense])]
  let tested=0,refutation=null
  outer:for(const {p,a,b} of probes)for(const n of order){
    const prefix=p+a.repeat(n)+b
    if(lab.cost().commands+8-initial+prefix.length>budget)continue
    tested++
    if(lab.peek(prefix)!==before.observations[follow(before,0,prefix)]){
      refutation=prefix
      break outer
    }
  }
  const cost=lab.cost().commands+8-initial
  const model=refutation?audit(lab.peek,before,0,[refutation]).model:before
  return {encode,before,model,initial,cost,tested,refutation,total:lab.cost().commands+8}
}
