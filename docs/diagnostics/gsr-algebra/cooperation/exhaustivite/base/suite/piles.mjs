// B16. Contrôle fini et deux piles. Le sommet est le dernier symbole.
// La même table vaut pour toutes les longueurs. Pas de mémoire via la sortie.
import assert from 'node:assert/strict'
const empty='_'
const programs=new WeakMap()
export const description=run=>programs.get(run)
export function machine(alphabet,states,start,build){
  const symbols=[empty,...alphabet],rules=new Map()
  const key=(q,l,r)=>JSON.stringify([q,l,r])
  const terminal=q=>q==='ok'||q==='non'
  assert(states.includes(start)&&!states.some(terminal)&&new Set(symbols).size===symbols.length)
  for(const q of states)for(const l of symbols)for(const r of symbols){
    const [next,left,right,emit='']=build(q,l,r)
    assert(terminal(next)||states.includes(next))
    for(const w of [left,right])assert([...w].every(c=>symbols.includes(c)))
    rules.set(key(q,l,r),[next,left,right,emit])
  }
  const run=(input,budget=100000)=>{
    assert([...input].every(c=>alphabet.includes(c)))
    const L=[],R=[...input].reverse()
    let state=start,out='',steps=0
    while(!terminal(state)){
      if(steps>=budget)return {state:'budget',out,steps}
      const [next,left,right,emit]=rules.get(key(state,L.pop()??empty,R.pop()??empty))
      L.push(...left)
      R.push(...right)
      out+=emit
      state=next
      steps++
    }
    return {state,out,steps}
  }
  programs.set(run,{start,alphabet,table:[...rules].map(([k,row])=>[...JSON.parse(k),...row])})
  return run
}

// Simulation d'un ruban bi-infini. R commence à la tête, L à sa gauche.
// Un blanc est traité comme une cellule vide aux deux extrémités.
export function tape(alphabet,states,start,transition){
  return machine(alphabet,states,start,(q,l,r)=>{
    const [next,w,move,emit]=transition(q,r)
    assert.equal([...w].length,1)
    if(move===1)return [next,l+w,'',emit]
    if(move===-1)return [next,'',w+l,emit]
    assert.equal(move,0)
    return [next,l,w,emit]
  })
}

// Terme préfixe P(t,u) ou feuille. L mémorise les places restant à remplir.
// Le symbole vide n'est jamais stocké dans L pour ce programme.
export const valid=machine('Pab!', ['init','scan'],'init',(q,l,r)=>{
  if(q==='init')return ['scan','!',r]
  if(l==='_')return [r==='_'?'ok':'non','','']
  if(r==='P')return ['scan','!!','']
  return [r==='a'||r==='b'?'scan':'non','','']
})

// Deux branches d'un historique t sérialisé, P(a,t) puis P(b,t).
// La validation est un calcul séparé. Les deux résultats sont matérialisés.
export const branch=tape('Pab',['start','one','back','two'],'start',(q,r)=>{
  if(q==='start')return ['one',r,0,'Pa']
  if(q==='back')return r==='_'?['two',r,1,'Pb']:['back',r,-1]
  if(r==='_')return q==='one'?['back',r,-1]:['ok',r,0]
  return [q,r,1,r]
})

// Témoin de séparation : vérifier d'abord a*b*c*, puis supprimer
// le premier a, b et c à chaque tour, sans compteur caché.
export const triple=machine('abc',['a','b','c','reset','A','B','C'],'a',(q,l,r)=>{
  const reject=['non','','']
  const move=next=>[next,(l==='_'?'':l)+r,'']
  if('abc'.includes(q)){
    if(r==='_')return ['reset',l==='_'?'':l,'']
    return r<q?reject:move(r)
  }
  if(q==='reset'){
    if(l==='_')return ['A','',r==='_'?'':r]
    return ['reset','',(r==='_'?'':r)+l]
  }
  if(q==='A')return r==='_'?['ok','','']:r==='a'?['B','','']:reject
  if(q==='B')return r==='a'?move(q):r==='b'?['C',l==='_'?'':l,'']:reject
  return r==='b'?move(q):r==='c'?['reset',l==='_'?'':l,'']:reject
})
