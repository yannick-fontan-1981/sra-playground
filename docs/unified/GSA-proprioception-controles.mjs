// Exemples publics de conception. Aucune importation de GSA, aucun accès natif.
import assert from 'node:assert/strict'
const stats={scope:'fictif hors moteur'}
// PC1–4 et PC8. Perturber des ensembles de prémisses. Q dépend de a ET b OU c.
// Deux protocoles donnent à c une origine indépendante ou une dépendance à b.
// L'action exige le soutien a ET b, une simple estimation peut utiliser Q.
const states=[]
for(const shared of [false,true])for(let mask=0;mask<8;mask++){
  const a=!!(mask&1),b=!!(mask&2),c=!!(mask&4)
  states.push({shared,mask,a,b,c})
}
const predict=({shared,a,b,c})=>({Q:(a&&b)||(c&&(!shared||b)),act:a&&b})
function closure({shared,a,b,c}){
  const facts=new Set()
  if(a)facts.add('a')
  if(b)facts.add('b')
  if(c)facts.add('citation')
  const rules=[['Q',['act']],['Q',['c']],['c',shared?['citation','b']:['citation']],
    ['act',['a','b']],['unfounded',['cycle']],['cycle',['unfounded']]]
  let n
  do{
    n=facts.size
    for(const [goal,inputs]of rules)if(inputs.every(i=>facts.has(i)))facts.add(goal)
  }while(facts.size>n)
  assert.ok(!facts.has('unfounded'))
  return {Q:facts.has('Q'),act:facts.has('act')}
}
const pre=states.map(predict)
for(const [i,s]of states.entries())assert.deepEqual(pre[i],closure(s))
stats.states=pre.length
stats.trueWithoutAuthority=pre.filter(x=>x.Q&&!x.act).length
assert.deepEqual(closure(states[5]),{Q:true,act:false})
assert.deepEqual(closure(states[13]),{Q:false,act:false})
// PC5. Une unité exclusive ne peut servir deux intervalles qui se chevauchent.
// Intervalles discrets semi-ouverts. Contrôle par occupation instantanée.
let windows=0
for(let a=0;a<4;a++)for(let b=a+1;b<=5;b++)
for(let c=0;c<4;c++)for(let d=c+1;d<=5;d++){
  const clash=Math.max(a,c)<Math.min(b,d)
  assert.equal(clash,[0,1,2,3,4].some(t=>a<=t&&t<b&&c<=t&&t<d))
  windows++
}
stats.windows=windows
// PC6. Des images identiques requièrent des politiques différentes.
// Seuls le modèle de délai et les dépendances publiquement établies sont fournis.
function repeat({effectChanged,refused,deadline,attempts}){
  if(effectChanged||!refused)return 'reevaluate'
  if(deadline===null)return 'unknown'
  return attempts<deadline?'continue':'suspend'
}
const old={effectChanged:false,refused:true,deadline:1,attempts:2}
assert.equal(repeat(old),'suspend')
assert.equal(repeat({...old,decorationChanged:true}),'suspend')
assert.equal(repeat({...old,effectChanged:true}),'reevaluate')
assert.equal(repeat({...old,deadline:3}),'continue')
assert.equal(repeat({...old,deadline:null}),'unknown')
stats.repeat=5
// PC7. Compter le préfixe une fois puis les branches exclusives.
// Une unité de coût de contrôle peut détruire une garantie nominale.
const possible=(budget,fee,receipt,span)=>budget-fee>=2+receipt+Math.max(1,span)
let budgets=0,interference=0
for(let budget=0;budget<=12;budget++)for(let receipt=0;receipt<3;receipt++)
for(let span=0;span<5;span++)for(const fee of [0,1]){
  const predicted=possible(budget,fee,receipt,span)
  const realized=[1,span].every(branch=>{
    let stock=budget
    for(const phase of [fee,2,receipt,branch]){stock-=phase;if(stock<0)return false}
    return true
  })
  assert.equal(predicted,realized)
  if(fee&&!predicted&&possible(budget,0,receipt,span))interference++
  budgets++
}
stats.budgets=budgets
stats.guaranteeLostToMonitoring=interference
assert.equal(interference,15)
// PC9. Distinguer diagnostic payé et gain net, et interdire la récursion réflexive.
function once(key,seen,regulate){
 if(seen.has(key))return 0
 seen.add(key)
 return 1+regulate()
}
const seen=new Set()
assert.equal(once('a',seen,()=>once('a',seen,()=>1)),1)
assert.equal(once('b',seen,()=>0),1)
const [base,paid,active]=[11,9,10]
assert.equal(active-paid,1)
assert.equal(active-base,-1)
stats.ok=true
console.log(JSON.stringify(stats))
