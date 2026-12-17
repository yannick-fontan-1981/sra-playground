import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {gridProof,graphProof,temporalProof} from './chemins-gi02.mjs'
import {graphQueries} from './graphes-extremes.mjs'

const native = process.argv.includes('--sic')
const {rasterComponents} = native ? await import('../../../../../../../src/logos-engine/v6-native-observer.ts') : {}
const totals={grids:0,nativeComparisons:0,graphs:0,b105Comparisons:0,temporal:0}
function compare(p,expected) {
  const order=rows=>rows.map(r=>JSON.stringify(r)).sort()
  for (const [k,rows] of Object.entries(expected)) assert.deepEqual(order(p(k)),order(rows),k)
}
const bit=v=>v?[[]]:[]

// Composantes par exploration directe, contact et alignement par différences.
function grid(rows) {
  const p=gridProof(rows), w=rows[0].length, values=rows.flat(), ids=range(values.length)
  const out={Side:[],Corner:[],Diag:[],Row:[],Column:[],Reach:[],Neighbor:[]}
  for (const i of ids) for (const j of ids) {
    const dx=Math.abs(i%w-j%w), dy=Math.abs(Math.floor(i/w)-Math.floor(j/w))
    if (dx+dy===1) out.Side.push([i,j])
    if (dx===1 && dy===1) out.Corner.push([i,j])
    if (!dx) out.Column.push([i,j])
    if (!dy) out.Row.push([i,j])
    if (dx===dy) out.Diag.push([i,j])
  }
  for (const mode of [4,8]) {
    const edges=mode===4?out.Side:[...out.Side,...out.Corner]
    for (const [i,j] of edges) out.Neighbor.push([mode,i,j])
    for (const i of ids) {
      const seen=new Set([i])
      for (const j of seen) for (const [from,to] of edges)
        if (j===from && values[i]===values[to]) seen.add(to)
      for (const j of seen) out.Reach.push([mode,i,j])
    }
    if (native) {
      const groups=rasterComponents(rows,mode)
      const pairs=groups.flatMap(({pixels})=>pixels.flatMap(i=>pixels.map(j=>[mode,i,j])))
      compare(k=>p(k).filter(([m])=>m===mode),{Reach:pairs})
      totals.nativeComparisons++
    }
  }
  compare(p,out)
  totals.grids++
}
for (const [h,w] of [[1,1],[1,4],[2,3],[3,2],[3,3]])
  for (const mask of range(2**(w*h)))
    grid(range(h).map(y=>range(w).map(x=>(mask>>(y*w+x))&1)))
grid([[0,1,2,3],[4,0,5,6],[0,7,0,0]])
assert.throws(()=>gridProof([[1],[0,1]]),/rectangulaire/)

// Distances de référence par Floyd-Warshall. Le modèle contient des
// réponses explicites, le tableau d'arêtes autorisées est reconstruit ici.
function graph(spec) {
  const {size,allowed:V,initial,goals,safe,actions,responses,prefix} = spec
  const p=graphProof(spec)
  const out={Gap:[],Edge:[],Pred:[],Toward:[],Distance:[],Reached:[],Missing:[],Dead:[],
    Loses:[],Irreversible:[],Counterexample:[],Verified:[],NoGoal:[],Impossible:[],
    Doomed:[],Preserves:[],Continuation:[],End:[],Can:[],ToGoal:[],PrefixPred:[]}
  for (const x of V) for (const a of actions) {
    const row=responses.find(([i,b])=>i===x && b===a)
    if (!row) {out.Gap.push([x,a]);continue}
    for (const y of new Set(row[2])) if (V.includes(y)) out.Edge.push([x,a,y])
  }
  const closed=!out.Gap.length
  out.Closed=bit(closed)
  const d=range(size).map(i=>range(size).map(j=>i===j?0:Infinity))
  for (const [x,,y] of out.Edge) if (x!==y) d[x][y]=1
  for (const k of V) for (const x of V) for (const y of V)
    d[x][y]=Math.min(d[x][y],d[x][k]+d[k][y])
  const reaches=(x,y)=>Number.isFinite(d[x][y])
  const can=x=>goals.some(g=>reaches(x,g))
  for (const x of V) {
    if (can(x)) out.Can.push([x])
    else if (closed) out.Dead.push([x])
    for (const y of V) if (reaches(x,y)) out.Distance.push([d[x][y],x,y])
  }
  for (const [x,a,y] of out.Edge) {
    if (closed && !reaches(y,x)) out.Irreversible.push([x,a,y])
    if (closed && can(x) && !can(y)) out.Loses.push([x,a,y])
    for (const s of initial) if (reaches(s,x) && d[s][x]+1===d[s][y]) out.Pred.push([s,y,x,a])
    for (const g of goals) if (reaches(y,g) && d[y][g]+1===d[x][g]) out.Toward.push([x,a,y,g])
  }
  for (const s of initial) {
    const reached=V.filter(y=>reaches(s,y))
    if (closed && reached.every(y=>safe.includes(y))) out.Verified.push([s])
    if (closed && !can(s)) out.NoGoal.push([s])
    for (const y of V) {
      if (reaches(s,y)) {
        out.Reached.push([s,y])
        if (!safe.includes(y)) out.Counterexample.push([s,y])
      } else if (closed) out.Missing.push([s,y])
    }
    let states=new Set([s])
    prefix.forEach((a,i)=>{
      const next=new Set()
      for (const [x,b,y] of out.Edge) if (a===b && states.has(x)) {
        next.add(y)
        out.PrefixPred.push([i+1,s,y,x,a])
      }
      states=next
    })
    for (const y of states) {
      out.End.push([s,y])
      if (can(y)) out.Continuation.push([s,y])
      for (const g of goals) if (reaches(y,g)) out.ToGoal.push([s,y,g])
    }
    if ([...states].some(can)) out.Preserves.push([s])
    else if (closed) (states.size?out.Doomed:out.Impossible).push([s])
  }
  compare(p,out)
  totals.graphs++
  if (size>0 && size<=3 && closed && V.length===size && totals.b105Comparisons<20) {
    const successors=V.map(x=>out.Edge.filter(([i])=>i===x).map(([, ,y])=>y))
    const prior=graphQueries(successors,V.map(x=>Number(goals.includes(x))))
    assert.deepEqual(prior.reach,V.map(x=>Number(can(x))))
    totals.b105Comparisons++
  }
}
const V=range(3)
const base={size:3,allowed:V,initial:V,goals:[2],safe:[0,1],actions:['go'],prefix:['go']}
for (const mask of range(512)) {
  const responses=V.map(x=>[x,'go',V.filter(y=>mask & (1<<(3*x+y)))])
  graph({...base,responses,prefix:range(mask%4).map(()=>'go')})
}
const multi={...base,actions:['x','y'],prefix:['x','y'],goals:[1,2],
  responses:[[0,'x',[1,2]],[0,'y',[]],[1,'x',[]],[1,'y',[0]],[2,'x',[0]],[2,'y',[2]]]}
graph(multi)
graph({...multi,responses:multi.responses.slice(0,-1)})
graph({...multi,initial:[0],allowed:[0,2],goals:[2],safe:[0]})
graph({...multi,goals:[],prefix:[]})
graph({size:0,allowed:[],initial:[],goals:[],safe:[],actions:[],prefix:[],responses:[]})
assert.throws(()=>graphProof({...multi,responses:[...multi.responses,multi.responses[0]]}),/rapport/)

// L'oracle temporel énumère les chaînes strictement datées sans calcul
// de couche. Un contact à la naissance est utilisable.
function temporal(spec) {
  const {size,birth,contacts}=spec
  const p=temporalProof(spec)
  const all={Pass:new Set(),Arrive:new Set(),Reach:new Set()}
  for (const s of range(size)) {
    all.Reach.add(JSON.stringify([s,s]))
    function walk(x,last) {
      for (const [a,y,t] of contacts) if (x===a && t>=birth && (last===null || t>last)) {
        all.Pass.add(JSON.stringify([s,x,y,t]))
        all.Arrive.add(JSON.stringify([s,y,t]))
        all.Reach.add(JSON.stringify([s,y]))
        walk(y,t)
      }
    }
    walk(s,null)
  }
  for (const [name,set] of Object.entries(all)) compare(p,{[name]:[...set].map(x=>JSON.parse(x))})
  totals.temporal++
}
const times=[0,2,5]
const events=times.flatMap(t=>[[0,1,t],[1,2,t],[2,0,t]])
for (const mask of range(512)) for (const birth of times)
  temporal({size:3,times,birth,contacts:events.filter((_,i)=>mask & (1<<i)).reverse()})
assert.throws(()=>temporalProof({size:1,times,birth:0,contacts:[[0,0,1]]}),/contact/)
console.log(JSON.stringify(totals))
