// Oracles directs et comparaison facultative aux fonctions du noyau Logos.
import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {readWords} from './numeration.mjs'
import {groups,election} from './comptes-ga01.mjs'
import {residues} from './residus-ga01.mjs'

const logos=process.argv.includes('--logos') ? await import('../../../../../../../src/logos-engine/kernel.ts') : null
const stats={registers:0,logos:0,profiles:0,cycles:0,modules:0,signedWords:0}
const sorted=rows=>rows.map(r=>JSON.stringify(r)).sort()
function check(p,out) {
  for (const [k,rs] of Object.entries(out)) assert.deepEqual(sorted(p(k)),sorted(rs),k)
}
const bit=x=>x?[[]]:[]
const labels=['a','b','c'], values=['0','1','2']
function register(entries) {
  const records=[...new Map(entries.map(r=>[r[0],r])).values()]
  const p=groups({groups:labels,values,entries,strict:[['0','1'],['1','2']],closed:true})
  const count=(g,v)=>records.filter(r=>r[1]===g && (v===0 || r[2]===v)).length
  const out={MinItem:[],MaxItem:[],MinCount:[],MaxCount:[],Subset:[],Subbag:[],
    SameSet:[],SameBag:[],Fewer:[],More:[],Equal:[]}
  const digits=[]
  for (const g of labels) {
    const rows=records.filter(r=>r[1]===g).map(([id,group,v])=>({id,group,score:Number(v)}))
    if (logos) {
      assert.equal(logos.countMatching(rows,[['group',g]]),count(g,0))
      stats.logos++
    }
    for (const [pred,op] of [['MinItem',Math.min],['MaxItem',Math.max]]) {
      const best=rows.filter(r=>r.score===op(...rows.map(t=>t.score))).map(r=>[r.id])
      out[pred].push(...best)
      if (logos) {
        assert.deepEqual(logos.extreme(rows,'score',pred==='MaxItem').map(r=>[r.id]),best)
        stats.logos++
      }
    }
    for (const v of [0,...values]) {
      digits.push([[v,g],count(g,v).toString(2)])
      for (const h of labels)
        out[count(g,v)===count(h,v)?'Equal':count(g,v)<count(h,v)?'Fewer':'More'].push([v,g,h])
      if (count(g,v)===Math.min(...labels.map(t=>count(t,v)))) out.MinCount.push([v,g])
      if (count(g,v)===Math.max(...labels.map(t=>count(t,v)))) out.MaxCount.push([v,g])
    }
    for (const h of labels) {
      if (values.every(v=>!count(g,v)||count(h,v))) out.Subset.push([g,h])
      if (values.every(v=>count(g,v)<=count(h,v))) out.Subbag.push([g,h])
      if (values.every(v=>!!count(g,v)===!!count(h,v))) out.SameSet.push([g,h])
      if (values.every(v=>count(g,v)===count(h,v))) out.SameBag.push([g,h])
    }
  }
  check(p,out)
  assert.deepEqual(sorted(readWords(p)),sorted(digits))
  stats.registers++
}
// Tous les couples de sacs sur deux valeurs de multiplicité 0 à 2,
// plus un groupe vide. Une répétition du même identifiant est idempotente.
for (const n of range(81)) {
  const rows=[]
  for (const i of range(4)) for (const j of range(Math.floor(n/3**i)%3))
    rows.push(['e'+i+'-'+j,labels[i%2],values[Math.floor(i/2)]])
  register(rows.length?[...rows.reverse(),rows[0]]:rows)
}
register(range(17).map(i=>['e'+i,'c',String(i%3)]))
const partial={groups:['a'],values,entries:[['u','a','0'],['v','a','1'],['w','a','2']],
  strict:[['0','1']],closed:true}
check(groups(partial),{MaxItem:[['v'],['w']],MinItem:[['u'],['w']]})
assert.throws(()=>groups({...partial,closed:false}),/clos/)
assert.throws(()=>groups({...partial,strict:[['0','1'],['1','0']]}),/cyclique/)
assert.throws(()=>groups({...partial,entries:[...partial.entries,['v','a','2']]}),/contradictoire/)

const permutations=xs=>xs.length ? xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(r=>[x,...r])):[[]]
const orders=permutations(labels)
for (const k of range(4)) for (const code of range(6**k)) {
  const voters=range(k).map(i=>'v'+i)
  const ballots=voters.map((v,i)=>[v,orders[Math.floor(code/6**i)%6]])
  const p=election({candidates:labels,voters,ballots})
  const wins=[],ties=[],digits=[]
  for (const a of labels) for (const b of labels) if (a!==b) {
    const yes=ballots.filter(([,r])=>r.indexOf(a)<r.indexOf(b)).length
    if (2*yes>k) wins.push([a,b])
    if (2*yes===k) ties.push([a,b])
    digits.push([[a,b,1],yes.toString(2)],[[a,b,0],(k-yes).toString(2)])
  }
  const can=orders.some(order=>wins.every(([a,b])=>order.indexOf(a)<order.indexOf(b)))
  check(p,{Win:wins,Tie:ties,Conflict:bit(!can),Extendible:bit(can)})
  assert.deepEqual(sorted(readWords(p)),sorted(digits))
  stats.profiles++
  if (!can) stats.cycles++
}
assert.equal(stats.cycles,12)
assert.throws(()=>election({candidates:labels,voters:['v'],ballots:[]}),/incomplet/)
assert.throws(()=>election({candidates:labels,voters:['v'],ballots:[['v',['a','a','c']]]}),/invalide/)

for (let m=1;m<=12;m++) {
  const inputs=[...range(19).map(i=>BigInt(i-9)),2n**67n+7n,-(2n**67n+7n)]
  const words=inputs.map((x,i)=>['w'+i,x.toString(2)])
  const p=residues({positions:range(m+1),words})
  const out={Class:[],Parity:[],Congruent:[],Sum:[],Product:[],Reach:[],Excluded:[],Period:[]}
  const mod=n=>Number((n%BigInt(m)+BigInt(m))%BigInt(m))
  inputs.forEach((x,i)=>{
    out.Class.push(['w'+i,mod(x)])
    out.Parity.push(['w'+i,Number(x&1n)])
    inputs.forEach((y,j)=>{
      if (!mod(x-y)) out.Congruent.push(['w'+i,'w'+j])
      out.Sum.push(['w'+i,'w'+j,mod(x+y)])
      out.Product.push(['w'+i,'w'+j,mod(x*y)])
    })
  })
  for (const a of range(m)) {
    let k=1
    while (a*k%m) k++
    out.Period.push([a,k])
    for (const x of range(m)) {
      const seen=new Set([x])
      for (const y of seen) seen.add((y+a)%m)
      for (const y of range(m)) out[seen.has(y)?'Reach':'Excluded'].push([a,x,y])
    }
  }
  check(p,out)
  stats.modules++
  stats.signedWords+=words.length
}
assert.throws(()=>residues({positions:[0],words:[]}),/module/)
// Témoin de retrait de B145. L'ajout d'une occurrence n'efface aucun
// fait d'entrée. Il retire pourtant le maximum précédent.
const old=groups({...partial,entries:[['a','a','0']]})
const added=groups({...partial,entries:[['a','a','0'],['b','a','1']]})
for (const k of ['Entry','Class','Group','Next','Strict','Value','Total']) {
  for (const row of sorted(old(k))) assert(sorted(added(k)).includes(row))
}
check(old,{MaxItem:[['a']]})
check(added,{MaxItem:[['b']]})
console.log(JSON.stringify({...stats,retraction:true}))
