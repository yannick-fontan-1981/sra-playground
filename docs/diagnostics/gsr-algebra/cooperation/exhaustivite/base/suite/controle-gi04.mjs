// B118. La liste d'identifiants est contrôlée sur l'index B104 en fin de banc.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bounds,formulas,guard,signed} from './bornes-gi04.mjs'
import {chart,parse,fromAutomaton} from './derivations-gi04.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {infer,audit,follow,letters} from './apprentissage.mjs'
import {matching} from './couplage.mjs'
import {build,projections,gate,witness,evaluate,leaf,binary} from './expressions.mjs'
import {induce} from './variables.mjs'
import {distinguish} from './departager.mjs'

const cases=new Set()
function test(id,run){
  assert(!cases.has(id))
  run()
  cases.add(id)
}
const cube=n=>words([0,1],n)
const ids=(p,k)=>p(k).flat().sort((a,b)=>a-b)
const sample=(r,y)=>({history:[r],target:y})

test('D04',()=>{
  // Le dernier épisode entier est inconnu. Le troisième bit change de rôle.
  const p=bounds([[1,0,1],[0,1,0],[1,1,0],[0,0,1]],[1,0,null,null])
  assert.deepEqual(ids(p,'True'),[])
  assert.deepEqual(ids(p,'Undecided'),[2,3])
  const revised=bounds([[1,0,1],[0,1,0],[1,0,0],[0,0,1],[1,1,0],[0,0,0]],
    [1,0,1,0,null,null])
  assert.deepEqual(ids(revised,'True'),[4])
  assert.deepEqual(ids(revised,'False'),[5])
})
test('F04',()=>{
  const rows=cube(3)
  const exception=rows.map(([a,b])=>Number(a&&!b))
  const p=bounds(rows.map(signed),exception.map((y,i)=>i===5?null:y))
  const active=ids(p,'Strongest')
  assert.deepEqual(active,[0,3,5])
  assert.deepEqual(ids(p,'Undecided'),[5])
  const f=bounds(rows.map(signed),exception)
  assert.deepEqual(rows.filter(r=>!ids(f,'Strongest').every(i=>signed(r)[i])),rows.filter((_,i)=>!exception[i]))
})
test('J02',()=>{
  // Mesurer séparément le déplacement et la modification distante.
  const rows=cube(3),moves=rows.map(([a])=>a),remote=rows.map(([a,b])=>a&b)
  assert.deepEqual(ids(bounds(rows,moves),'Strongest'),[0])
  assert.deepEqual(ids(bounds(rows,remote),'Strongest'),[0,1])
  assert(rows.some((_,i)=>moves[i]&&!remote[i]))
})
test('K09',()=>{
  const rows=cube(2),target=rows.map(([a,b])=>a^b)
  assert(bounds(rows,target)('Clash').length)
  const widened=bounds(rows.map(signed),target)
  assert(widened('Exists').length&&!widened('Fits').length)
  const f=formulas(widened)
  for(const r of rows)assert.equal(f.at(signed(r))[0],r[0]^r[1])
})
const languages=[]
test('L04',()=>{
  for(const period of [3,4,5]){
    const seen=new Set(),accept=w=>Number([...w].filter(x=>x==='x').length%period===0)
    const read=w=>{seen.add(w);return accept(w)}
    const model=audit(read,infer(read),5).model
    assert.equal(model.transitions.length,period)
    const a=follow(model,0,'x'),b=follow(model,0,'xx')
    assert.equal(model.observations[a],model.observations[b])
    const continuation='x'.repeat(period-2)
    assert.notEqual(model.observations[follow(model,a,continuation)],model.observations[follow(model,b,continuation)])
    languages.push({model,seen,accept})
  }
})
test('M05',()=>{
  const rows=cube(2),special=rows.map(([a,b])=>a&b),features=rows.concat(rows)
  const stable=bounds(features,special.concat(special))
  assert.deepEqual(ids(stable,'Strongest'),[0,1])
  // Ordre et effets des deux procédures sont fournis. La garde est apprise.
  const choose=r=>ids(stable,'Strongest').every(i=>r[i])?'secours':'ordinaire'
  const effects={ordinaire:n=>[n+1,0],secours:n=>[n+2,1]}
  for(const [i,r] of rows.entries())
    assert.deepEqual(effects[choose(r)](23),[24+special[i],special[i]])
  const noisy=bounds(features,special.concat([0,0,0,0]))
  assert.deepEqual(noisy('Clash'),[[3,7]])
  assert(!noisy('Fits').length)
})
test('M10',()=>{
  const rows=cube(3),enabled=rows.map(([a])=>a)
  const use=rows.filter((_,i)=>enabled[i])
  const effect=bounds(use.map(r=>r.slice(1)),use.map(([,b])=>b))
  assert.deepEqual(ids(bounds(rows,enabled),'Strongest'),[0])
  assert.deepEqual(ids(effect,'Strongest'),[0])
  for(const [a,b,c] of rows)if(a)assert.equal(formulas(effect).at([b,c])[0],b)
})
test('N01',()=>{
  const samples=['a','b','c'].flatMap(a=>['a','b','c'].map(b=>sample([a,b],Number(a===b))))
  const learned=induce(samples,{relations:true})
  assert.equal(learned.count,1n)
  assert.equal(learned.predict([['red','red']]).value,1)
  assert.equal(learned.predict([['red','blue']]).value,0)
})
test('P05',()=>{
  const features=actors=>[Number(new Set(actors).size===2),Number(actors[0]===0&&actors[1]===1)]
  const history=[sample(features([0,0]),0),sample(features([0,1]),1)]
  const pool=[[0,1],[1,0]].map(r=>({history:[features(r)],price:1}))
  const decision=distinguish(induce(history),pool,1)
  assert.equal(decision.status,'essai')
  assert.equal(decision.index,1)
  for(const y of [0,1]){
    const f=induce([...history,{history:pool[decision.index].history,target:y}])
    assert.equal(f.count,1n)
    assert.equal(f.predict([[1,0]]).value,y)
  }
})
test('P06',()=>{
  const p=bounds([[1,1,1],[1,0,1],[1,1,0]],[1,0,1])
  assert.deepEqual(p('Reject').filter(([n])=>n===1),[[1,1]])
})
test('Q03',()=>{
  const examples=[[[0,1],[0,1,2],[2,3]],[[0,1,3],[0,2],[2]]]
  const allowed=(i,j)=>examples.every(e=>e[i].includes(j))
  const p=matching(range(3),range(4),allowed)
  assert.deepEqual(p('Support').sort(),[[0,1],[1,0],[2,2]])
  const many=matching(range(8),range(8),()=>true)
  assert.equal(many('Support').length,64)
})
test('R05',()=>{
  const g={read:[['go','walk'],['go','sail'],['prep','board']],rules:[['go','prep','go']]}
  const f=chart(g,[[0,'walk',1],[0,'board',2],[2,'sail',3]],2)
  assert.deepEqual(f.extract(['go',0,1,1]),['walk'])
  assert.deepEqual(f.extract(['go',0,3,2]),['board','sail'])
  assert.equal(f.extract(['go',0,3,1]),undefined)
})
test('U02',()=>{
  const rows=cube(3),values=rows.map(([a,,c])=>a+c)
  const leaves=range(3).map(i=>leaf('x'+i,'n',r=>r[i]))
  const forest=build([...leaves,binary('+','n',(a,b)=>a+b),binary('-','n',(a,b)=>a-b)],rows,1)
  const learned=forest.find('n',values)
  assert.equal(learned.ways,2n)
  for(const index of [0n,1n]){
    const expression=witness(learned,index)
    assert.deepEqual(expression.args.map(t=>t.op.name).sort(),['x0','x2'])
    assert.equal(evaluate(expression,[17,40,6]),23)
  }
})
test('U05',()=>{
  const p=bounds(cube(2),[0,null,null,1])
  const f=formulas(p)
  const ask=p('Open')[0][0]
  const point=cube(2)[ask]
  assert.deepEqual(f.at(point),[0,1])
  for(const y of [0,1]){
    const labels=[0,null,null,1]
    labels[ask]=y
    const refined=bounds(cube(2),labels)
    assert.deepEqual(formulas(refined).at(point),[y,y])
  }
})
test('U08',()=>{
  const seed=[[0,0],[1,1]],rows=cube(2)
  const grammar=[...projections(2),gate(7)]
  const goal=rows.map(([a,b])=>a&b)
  assert.equal(build(grammar,rows,2).find('bit',goal),undefined)
  let forest=build(grammar,seed,3)
  const repairs=[]
  for(;;){
    const term=witness(forest.find('bit',seed.map(([a,b])=>a&b)))
    for(const r of seed)assert.equal(evaluate(term,r),r[0]&r[1])
    const counter=rows.find(r=>evaluate(term,r)!==(r[0]&r[1]))
    if(!counter)break
    repairs.push(counter)
    assert(repairs.length<=2)
    seed.push(counter)
    forest=forest.refine(counter)
  }
  assert.equal(repairs.length,2)
})
let unseen=0
test('Z03',()=>{
  for(const {model,seen,accept} of languages){
    const grammar=fromAutomaton(model)
    assert.equal(grammar.empty,!!accept(''))
    for(const w of words(letters,7)){
      if(seen.has(w.join('')))continue
      assert.equal(!!parse(grammar,w,0),!!accept(w.join('')))
      unseen++
    }
  }
  assert(unseen>=300)
})
test('AB01',()=>{
  const symptoms=([local,far],[a,b])=>[Number(local===a),Number(far!==b)]
  const p=bounds(cube(2),[0,0,0,1])
  const diagnosis=formulas(p)
  for(const [x,y] of [['open','closed'],[8,13]]){
    assert.deepEqual(diagnosis.at(symptoms([x,y],[x,x])),[1,1])
    assert.deepEqual(diagnosis.at(symptoms([x,y],[y,y])),[0,0])
  }
})
test('E3-02',()=>{
  // Projections des modèles de chaque théorie sur le seul symbole q.
  const left=cube(2).filter(([p,q])=>p&&(!p||q)).map(([,q])=>[q])
  const right=cube(2).filter(([q,r])=>(!q||r)&&!r).map(([q])=>[q])
  const p=bounds([...left,...right].map(signed),[...left.map(()=>1),...right.map(()=>0)])
  assert.deepEqual(formulas(p).low,[[0]])
  assert.deepEqual(bounds([[1],[1]],[1,0])('Clash'),[[0,1]])
})
test('E25-08',()=>{
  for(const n of [5,6,7,8,9]){
    const d=range(n),pairs=words(d,2)
    const p=guard(d.map(a=>pairs.map(([x,y])=>Number(a*x%n!==a*y%n||x===y))))
    const accepted=ids(p,'Safe')
    for(const a of d)assert.equal(accepted.includes(a),new Set(d.map(x=>a*x%n)).size===n)
    if(n===6){
      assert(p('Refute').some(([a,i])=>a===2&&pairs[i][0]===0&&pairs[i][1]===3))
      assert.deepEqual(accepted,[1,5])
    }
  }
  assert.throws(()=>guard([[0,null]]),/inconnue/)
})
const index=readFileSync(new URL('INDEX-B104.md',import.meta.url),'utf8').replaceAll('\r','')
const section=index.split('## GI04\n')[1].split('## GI05\n')[0]
const expected=[...section.matchAll(/^\| \[([A-Z0-9-]+)\]/gm)].map(m=>m[1])
assert.equal(expected.length,19)
assert.deepEqual(cases,new Set(expected))
console.log({contracts:cases.size,unseen})
