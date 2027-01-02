// Annexe S1–S8. Examinateur uniquement. Aucune importation du moteur ni donnée native.
import assert from 'node:assert/strict'

// Deux postes, deux porteurs, quatre liens possibles. Le bit 2*p+a lie p à a.
// Vérifier une affectation simultanée contre une énumération distincte.
const bit = (m,p,a) => Boolean(m & (1 << (2*p+a)))
function witness(m, simultaneous) {
  for (let a=0;a<2;a++) for (let b=0;b<2;b++)
    if ((!simultaneous || a!==b) && bit(m,0,a) && bit(m,1,b)) return [a,b]
}
let together=0, successive=0, hiddenShortage=0
for (let m=0;m<16;m++) {
  const both=Boolean(witness(m,true)), each=Boolean(witness(m,false))
  assert.equal(both,(m&9)===9 || (m&6)===6)
  assert.equal(each,Boolean((m&3) && (m&12)))
  together+=Number(both)
  successive+=Number(each)
  hiddenShortage+=Number(each&&!both)
}
assert.deepEqual([together,successive,hiddenShortage],[7,9,2])
// Même inventaire, deux liens dans chaque cas. Une origine unique en 0101.
assert.equal(witness(5,true),undefined)
assert.deepEqual(witness(5,false),[0,0])
assert.deepEqual(witness(9,true),[0,1])

// Trois lois dont une moins précise. Une observation occultée ne réfute rien.
const laws = {large:[1,5,7], groupe:[7], condition:[5]}
const compatible = y => Object.keys(laws).filter(k=>y===null || laws[k].includes(y))
assert.deepEqual(compatible(5),['large','condition'])
assert.deepEqual(compatible(null),Object.keys(laws))
assert.deepEqual(compatible(3),[])

// Préparer un arbre AVANT de connaître la lecture. Un préfixe déjà payé
// ne se répète pas. Les suites s'excluent. Une pièce consommée reste absente.
function prepare({budget,read,consumes,blind}) {
  const pre=2+read
  const branches=[
    {observed:'accord',needs:2,action:'continuer'},
    {observed:'refus',needs:1+5,action:'restaurer puis B',piece:true}
  ]
  if(blind)branches.push({observed:'invisible',needs:7,action:'seconde lecture puis repli'})
  const certified=branches.every(b=>pre+b.needs<=budget && !(b.piece&&consumes))
  return Object.freeze({pre,certified,branches:Object.freeze(branches.map(b=>Object.freeze(b)))})
}
function resume(plan,observed,remaining,piece) {
  if (!plan.certified) return null
  const b=plan.branches.find(x=>x.observed===observed)
  return b && b.needs<=remaining && (!b.piece || piece) ? b.action : null
}
let cases=0, guaranteed=0
for(let budget=6;budget<=10;budget++)for(const read of [0,1])
for(const consumes of [false,true])for(const blind of [false,true]){
  const p=prepare({budget,read,consumes,blind})
  assert.equal(p.certified,!consumes && budget>=8+read+Number(blind))
  cases++
  guaranteed+=Number(p.certified)
  if(p.certified){
    assert.equal(resume(p,'refus',budget-p.pre,true),'restaurer puis B')
    assert.equal(resume(p,'refus',budget-p.pre,false),null)
    assert.equal(resume(p,'refus',5,true),null)
    assert.equal(resume(p,'imprévu',100,true),null)
  }
}
assert.deepEqual([cases,guaranteed],[40,8])

// Même réponse présente, effet différent sur la prochaine question.
// Quatre mondes, deux bits. Une lecture révèle un bit, une autre les deux.
// La lecture riche est coûteuse et n'aide que si le second bit sert ensuite.
const worlds=[0,1,2,3]
function answers(rich,next){
  let now=0,later=0
  for(const w of worlds){
    const seen=rich? [w]:worlds.filter(t=>t%2===w%2)
    const can=f=>new Set(seen.map(f)).size===1
    now+=Number(can(x=>x%2))
    later+=Number(can(next))
  }
  return [now,later]
}
assert.deepEqual(answers(false,x=>x>>1),[4,0])
assert.deepEqual(answers(true,x=>x>>1),[4,4])
assert.deepEqual(answers(false,x=>x%2),[4,4])
console.log(JSON.stringify({scope:'examinateur, hors moteur',together,successive,hiddenShortage,cases,guaranteed,checks:'OK'}))
