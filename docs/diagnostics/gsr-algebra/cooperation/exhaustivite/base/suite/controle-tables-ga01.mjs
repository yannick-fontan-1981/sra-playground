import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {quantities} from './unites-ga01.mjs'
import {conditional,prudence} from './tables-ga01.mjs'

const stats={unitGraphs:0,unitQueries:0,conversions:0,conflicts:0,games:0,laws:0}
const word=x=>x.toString(2)
const read=x=>BigInt('0b'+x)
const bit=b=>b?[[]]:[]
const sorted=rows=>rows.map(r=>JSON.stringify(r)).sort()
function check(p,out) {
  for (const [k,rs] of Object.entries(out)) assert.deepEqual(sorted(p(k)),sorted(rs),k)
}
const length=['quantity','length']
const units=['a','b','c'].map(id=>({id,type:length,level:id}))
function unitGraph(links) {
  const ids=units.map(u=>u.id)
  const measure=(id,i)=>[id,i===1?'-':'+',word(i+1),word(i+2)]
  const queries=ids.flatMap((a,i)=>ids.map((b,j)=>[measure(a,i),measure(b,j)]))
  const {proof,results}=quantities({units,links,queries})
  for (const [id,[[a,sa,na,da],[b,sb,nb,db]]] of queries.entries()) {
    // Propagation directe de fractions BigInt depuis b. Une seconde visite
    // vérifie l'équation, sans choisir l'arbre de calcul du programme.
    const seen=new Map([[b,[1n,1n]]])
    let conflict=false
    for (const [x,[p,q]] of seen) for (const [u,v,n,d] of links) {
      if (x!==u && x!==v) continue
      const y=x===u?v:u, ny=p*read(x===u?n:d),dy=q*read(x===u?d:n)
      if (!seen.has(y)) seen.set(y,[ny,dy])
      const [prev,den]=seen.get(y)
      if (prev*dy!==ny*den) conflict=true
    }
    const status=!seen.has(a)?'Missing':conflict?'Disputed':'Allowed'
    for (const k of ['Missing','Disputed','Allowed','Incompatible'])
      assert.equal(proof(k).some(([i])=>i===id),k===status)
    const answer=results.find(r=>r.id===id)
    if (status==='Allowed') {
      const [n,d]=seen.get(a)
      const x=(sa==='+'?1n:-1n)*read(na)*read(db)*d
      const y=(sb==='+'?1n:-1n)*read(nb)*read(da)*n
      assert.equal(answer.order,x<y?'Less':x>y?'More':'Equal')
      const [p,m,z]=answer.sum.map(read)
      assert.equal((p-m)*read(da)*read(db)*d,(x+y)*z)
      assert(z>0n && answer.unit===a)
      stats.conversions++
    } else assert.equal(answer,undefined)
    if (status==='Disputed') stats.conflicts++
    stats.unitQueries++
  }
  stats.unitGraphs++
}
const triangle=[['a','b','10','1'],['b','c','11','10'],['a','c','11','1']]
for (const mask of range(8)) unitGraph(triangle.filter((_,i)=>mask&(1<<i)))
unitGraph([...triangle,['c','a','1','10']])
unitGraph([['a','b','1','1'],['b','a','1','10']])
const typeds=[...units,{id:'t',level:'duration',type:['quantity','time']},{id:'u',level:'other',type:null}]
const m=(u,n)=>[u,'+',word(n),'1']
const example={units:typeds,parts:[['a','b'],['b','c']],
  links:[['a','b',word(100),'1'],['a','t','1','1']],
  queries:[[m('a',1),m('b',100)],[m('a',1),m('c',1)],[m('a',1),m('t',1)],[m('u',0),m('a',0)]]}
const result=quantities(example)
check(result.proof,{Allowed:[[0]],Missing:[[1],[3]],Incompatible:[[2]],Disputed:[]})
assert.equal(result.results[0].order,'Equal')
assert.equal(result.results.length,1)
check(result.tree,{LevelLink:[['a','a','b','b'],['a','a','c','c'],['b','b','c','c']]})
// Un chemin long et son inverse, après permutation des déclarations.
const reversed=quantities({units:[...units].reverse(),links:[...triangle].reverse(),
  queries:[[m('a',1),m('c',3)],[m('c',3),m('a',1)]]})
assert.deepEqual(reversed.results.map(x=>x.order),['Equal','Equal'])
const nested=quantities({units:[{id:'px',level:'pixel',type:['length','space']},
  {id:'cell',level:'case',type:['length','space']},{id:'part',level:'pièce',type:['count','piece']}],
  links:[['cell','px','100','1']],parts:[['px','cell'],['cell','part']],
  queries:[[m('px',4),m('cell',1)],[m('cell',1),m('part',1)]]})
check(nested.proof,{Allowed:[[0]],Incompatible:[[1]]})
assert.equal(nested.results[0].order,'Equal')
check(result.tree,{Ignored:[[1]],Above:[['a','b'],['b','c'],['a','c']]})
assert.throws(()=>quantities({...example,parts:[['a','b'],['b','a']]}),/cyclique/)
assert.throws(()=>quantities({...example,links:[['a','b','1','0']]}),/rapport/)
assert.throws(()=>quantities({...example,units:[{...units[0],type:{variable:'x'}}]}),/clos/)

// Vérification par les gains et regrets numériques directs.
function game(values,criterion=null) {
  const options=values.map((_,i)=>'o'+i),scenarios=values[0].map((_,i)=>'s'+i)
  const gains=options.flatMap((a,i)=>scenarios.map((s,j)=>[a,s,word(values[i][j])]))
  const result=prudence({options,scenarios,gains,unit:'u',criterion})
  assert.equal(result.status,'complete')
  const best=scenarios.map((_,j)=>Math.max(...values.map(row=>row[j])))
  const regrets=values.map(row=>row.map((v,j)=>best[j]-v))
  const floors=values.map(row=>Math.min(...row)), caps=regrets.map(row=>Math.max(...row))
  const maximin=options.flatMap((a,i)=>floors[i]===Math.max(...floors)?[[a]]:[])
  const minimax=options.flatMap((a,i)=>caps[i]===Math.min(...caps)?[[a]]:[])
  function where(test) {
    return options.flatMap((a,i)=>scenarios.flatMap((s,j)=>test(i,j)?[[a,s]]:[]))
  }
  check(result.rank,{Worst:where((i,j)=>values[i][j]===floors[i]),Best:where((i,j)=>values[i][j]===best[j])})
  check(result.proof,{Maximin:maximin,Minimax:minimax,NeedCriterion:bit(criterion===null),
    WorstRegret:where((i,j)=>caps[i]===regrets[i][j]),
    Selected:criterion===null?[]:criterion==='maximin'?maximin:minimax})
  for (const [a,s,p,m] of result.regrets)
    assert.equal(read(p)-read(m),BigInt(regrets[options.indexOf(a)][scenarios.indexOf(s)]))
  stats.games++
}
for (const n of range(81)) game([0,1].map(i=>[0,1].map(j=>Math.floor(n/3**(2*i+j))%3-1)))
for (const criterion of [null,'maximin','minimax-regret']) game([[4,4],[2,10]],criterion)
game([[0,2,4],[2,0,4],[2,0,4]])
assert.equal(prudence({options:['a'],scenarios:['s'],unit:'u',gains:[]}).status,'incomplete')

// Factorisation indépendante par tous les mineurs 2x2 de chaque strate.
function law(tables) {
  const xs=['a','b'],zs=['c','d'],ys=tables.map((_,i)=>'y'+i)
  const masses=ys.flatMap((y,i)=>tables[i].flatMap((v,j)=>v===null?[]:[[xs[j>>1],y,zs[j%2],word(v)]]))
  const {proof}=conditional({xs,ys,zs,masses})
  const out={Factorized:[],Dependent:[],Null:[],Missing:[]}
  tables.forEach(([a,b,c,d],i)=>{
    const category=[a,b,c,d].includes(null)?'Missing':a+b+c+d===0?'Null':
      a*d===b*c?'Factorized':'Dependent'
    out[category].push([ys[i]])
  })
  out.Independent=bit(!out.Dependent.length && !out.Missing.length && out.Factorized.length)
  out.ZeroLaw=bit(out.Null.length===ys.length)
  check(proof,out)
  stats.laws++
}
for (const n of range(81)) law([range(4).map(i=>Math.floor(n/3**i)%3)])
// Chaîne avec Y uniforme et erreurs indépendantes de probabilité 1/3.
// Collision Y = X ou Z avec X et Z indépendants uniformes.
law([[4,2,2,1],[1,2,2,4]])
law([[1,0,0,0],[0,1,1,1]])
law([[1,2,2,4],[0,0,0,0]])
law([[1,1,1,1],[0,1,1,1]])
law([[1,2,2,null],[1,1,1,1]])
assert.throws(()=>conditional({xs:['x'],ys:['y'],zs:['z'],masses:[['x','y','z','-1']]}),/invalide/)
// Loi rectangulaire 3x4 de rang un. Perturber une seule cellule.
const xs=['0','1','2'],ys=['u'],zs=['a','b','c','d']
const masses=xs.flatMap((x,i)=>zs.map((z,j)=>[x,'u',z,word((i+1)*(j+1))]))
for (const changed of [false,true]) {
  const grid=masses.map((r,i)=>changed && !i?[...r.slice(0,3),'0']:r)
  const {proof}=conditional({xs,ys,zs,masses:grid})
  check(proof,{Independent:bit(!changed),Counterexample:bit(changed)})
}
assert.throws(()=>conditional({xs,ys,zs,masses:[...masses,masses[0]]}),/répétée/)
assert.throws(()=>prudence({options:['a'],scenarios:['s'],gains:[['a','s','1']]}),/unité/)
console.log(JSON.stringify({...stats,rectangularLaws:2}))
