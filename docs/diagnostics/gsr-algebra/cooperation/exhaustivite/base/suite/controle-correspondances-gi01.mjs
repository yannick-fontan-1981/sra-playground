import assert from 'node:assert/strict'
import {match,stable} from './correspondances-gi01.mjs'
import {rows} from './juge-gi03.mjs'

const left=['a','b'],right=['x','y']
let systems=0,valid=0,best=0,ties=0
// Juge par choix d'événements sans génération de mots ni calcul de coût partagé.
for(let m=0;m<256;m++){
  const allowed=left.flatMap((x,i)=>right.flatMap((y,j)=>m>>(i*2+j)&1?[[x,y,(i+j+m)%3]]:[]))
  const leave=left.flatMap((x,i)=>m>>(i+4)&1?[[x,1,'sortie']]:[])
  const enter=right.flatMap((y,i)=>m>>(i+6)&1?[[y,1,'entrée']]:[])
  const r=match({left,right,allowed,leave,enter})
  const solutions=[]
  function visit(i,cost,used,pairs){
    if(i===2){
      const added=right.filter(y=>!used.includes(y))
      if(added.every(y=>enter.some(([x])=>x===y)))solutions.push({pairs,cost:cost+added.length})
      return
    }
    if(leave.some(([x])=>x===left[i]))visit(i+1,cost+1,used,pairs)
    for(const [x,y,c] of allowed)if(x===left[i]&&!used.includes(y))
      visit(i+1,cost+c,[...used,y],[...pairs,[x,y]])
  }
  visit(0,0,[],[])
  const min=Math.min(...solutions.map(s=>s.cost))
  const optimal=solutions.filter(s=>s.cost===min)
  function check(k,spec){
    const actual=r.proof(k).map(([h])=>JSON.stringify({
      pairs:r.proof('Pair').filter(([u])=>u===h).map(([,x,y])=>[x,y]).sort(),
      cost:r.proof('Cost').find(([u])=>u===h)[1]}))
    assert.deepEqual(actual.sort(),spec.map(t=>JSON.stringify(t)).sort())
  }
  check('Valid',solutions);check('Best',optimal)
  for(const [w,n] of [[r.witness,optimal.length],[r.admissible,solutions.length]]){
    assert.equal(w('None').length,Number(n===0));assert.equal(w('Unique').length,Number(n===1))
    assert.equal(w('Two').length,Number(n>=2))
  }
  systems++;valid+=solutions.length;best+=optimal.length;ties+=Number(optimal.length>1)
}
// Les deux affectations sont individuellement compatibles. Une règle
// de réservation simultanée interdit le seul couple de routes réalisable.
const crossing={left,right,allowed:[['a','x',0],['b','y',0]]}
rows(match(crossing).witness,'Unique',[[2]])
rows(match({...crossing,constraints:[{scope:left,rows:[['y','x']]}]}).witness,'None',[[]])
const blocked=match({left,right,constraints:[{scope:left,rows:[['x','x'],['y','y']]}]})
rows(blocked.witness,'None',[[]])
const free=match({left,right,constraints:[{scope:left,rows:[['y','x']]}]})
rows(free.proof,'Chosen',[[1,'a','y'],[1,'b','x']])
rows(match({left:[],right:[]}).witness,'Unique',[[0]])
rows(match({left,right:[]}).witness,'None',[[]])
const partial=match({left,right:[],leave:left.map(x=>[x,2,'parti'])})
rows(partial.proof,'Cost',[[0,4]])
rows(partial.proof,'Depart',[[0,'a'],[0,'b']])
rows(match({left:[],right,enter:right.map(x=>[x,1,'nouveau'])}).proof,'Arrive',[[0,'x'],[0,'y']])
assert.equal(match({left,right},3).status,'interrupted')
assert.throws(()=>match({left,right,leave:[['a',2,'']]}))

// Toutes les préférences faibles sur deux partenaires, omissions comprises.
const lists=(a,b)=>[[],[[a]],[[b]],[[a],[b]],[[b],[a]],[[a,b]]]
const pa=lists(...right),pb=lists(...left)
let profiles=0,stableCount=0
const rank=(r,x)=>{const k=r.tiers.findIndex(t=>t.includes(x));return k<0?Infinity:k}
for(let i=0;i<1296;i++){
  const people=left.map((id,k)=>({id,tiers:pa[Math.floor(i/6**k)%6]}))
  const places=right.map((id,k)=>({id,capacity:1,tiers:pb[Math.floor(i/6**(k+2))%6]}))
  const {proof}=stable({people,places})
  const expected=[]
  for(const a of [0,1,2])for(const b of [0,1,2]){
    if(a===b&&a!==2)continue
    const choice=[a,b]
    if(choice.some((v,k)=>v!==2&&(!isFinite(rank(people[k],right[v]))||!isFinite(rank(places[v],left[k])))))continue
    const blocks=people.some((p,k)=>places.some((q,j)=>
      rank(p,q.id)<rank(p,right[choice[k]])&&rank(q,p.id)<rank(q,left[choice.indexOf(j)])))
    if(!blocks)expected.push([a+3*b])
  }
  rows(proof,'Stable',expected)
  profiles++;stableCount+=expected.length
}
const people=left.map(id=>({id,tiers:[['x'],['y']]}))
const places=right.map((id,i)=>({id,capacity:1,tiers:i?[['a'],['b']]:[['b'],['a']]}))
const audit=stable({people,places,proposal:right}).proof
rows(audit,'Audit',[[3]])
assert(audit('Block').some(([h,x,y])=>h===3&&x==='b'&&y==='0'))
rows(audit,'Stable',[[1]])
places[0].capacity=2
rows(stable({people,places}).proof,'Stable',[[0]])
places[0].capacity=0
rows(stable({people,places}).proof,'Stable',[[7]])
rows(stable({people:[],places:[]}).proof,'Stable',[[0]])
assert.equal(stable({people,places},4).status,'interrupted')
console.log(JSON.stringify({systems,valid,best,ties,profiles,stableCount}))
