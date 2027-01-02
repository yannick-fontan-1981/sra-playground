// Examinateur uniquement. Contrôles de conception indépendants du moteur.
import assert from 'node:assert/strict'
const ids=[0,1,2]
const has=(mask,i)=>Boolean(mask&(1<<i))
function graph(m){return ids.map(i=>ids.filter(j=>has(m,3*i+j)))}
function assignments(rows,used=[]){
  if(!rows.length)return true
  return rows[0].some(x=>!used.includes(x)&&assignments(rows.slice(1),[...used,x]))
}
function deficit(rows){
  for(let s=1;s<8;s++){
    const demand=ids.filter(i=>has(s,i))
    const offers=new Set(demand.flatMap(i=>rows[i]))
    if(offers.size<demand.length)return {demand,offers:[...offers]}
  }
}
const out={graphs:0,simultaneous:0,successive:0,collective:0,reservations:0,rejected:0}
for(let mask=0;mask<512;mask++){
  const rows=graph(mask)
  const possible=assignments(rows),each=rows.every(x=>x.length)
  assert.equal(!deficit(rows),possible)
  out.graphs++
  out.simultaneous+=Number(possible)
  out.successive+=Number(each)
  out.collective+=Number(each&&!possible)
  if(!possible)continue
  for(const i of ids)for(const j of rows[i]){
    const frozen=rows.map((r,k)=>k===i?[j]:r)
    const rest=rows.filter((_,k)=>k!==i).map(r=>r.filter(x=>x!==j))
    assert.equal(!deficit(frozen),assignments(rest))
    out.reservations++
    out.rejected+=Number(!assignments(rest))
  }
}
assert.equal(out.successive,343)
assert.equal(out.simultaneous,247)
// Une lecture masquée peut modifier la preuve. Projeter les deux mondes.
let unknown=0
for(let m=0;m<512;m++)for(let k=0;k<9;k++)if(!has(m,k)){
  const lower=assignments(graph(m)),upper=assignments(graph(m|(1<<k)))
  assert.ok(!lower||upper)
  unknown+=Number(!lower&&upper)
}
// Trois citations et deux origines. Exiger les origines pour les preuves indépendantes.
const citations=[[0,1],[1,2],[2]],origin=['x','x','y']
assert.ok(assignments(citations))
const sources=citations.map(r=>r.map(j=>origin[j]))
assert.equal(assignments(sources),false)
assert.ok(sources.every(r=>r.length>0)) // partage autorisé
// Chaque branche exclusive doit conserver temps ET témoin.
// B utilise un témoin après restauration. La lecture est payée avant la décision.
function prepare(total,read,restore,token,renew){
  const left=total-2-read
  const b=restore+4
  return Object.freeze({left,b,certified:left>=Math.max(2,b)&&(token||renew&&restore>0)})
}
function playRefusal(p,token,renew,restore){
  let left=p.left
  for(let i=0;i<restore;i++){left--;if(renew)token=true}
  if(!token)return false
  for(let i=0;i<4;i++)left--
  return left>=0
}
let policies=0,guaranteed=0,lostProof=0
for(let total=5;total<=10;total++)for(const read of [0,1])
for(const restore of [0,1,2])for(const token of [false,true])for(const renew of [false,true]){
  const p=prepare(total,read,restore,token,renew)
  assert.equal(p.certified,playRefusal(p,token,renew,restore)&&p.left>=2)
  policies++
  guaranteed+=Number(p.certified)
  lostProof+=Number(!p.certified&&p.left>=p.b)
}
assert.ok(out.collective&&out.rejected&&unknown&&lostProof&&guaranteed)
console.log(JSON.stringify({scope:'hors moteur',...out,maskedPairs:2304,unknown,policies,guaranteed,lostProof}))
