// B255. Les juges évaluent les définitions sur des ensembles, sans lire les arbres.
import assert from 'node:assert/strict'
import {queue,checker} from './juge-gt01.mjs'
import {queries} from './relations-gt01.mjs'
import {goals} from './mondes-gt01.mjs'
import {announcement} from './modeles-gi03.mjs'
import {common,macro,call,modal,distributed,residual,frontier,regress,information,updates} from './division-gt01.mjs'

const ids=queue.batches[3],trees=queries()
const checks=Object.fromEntries(ids.map(id=>[id,checker([id],false,trees)]))
const d=[0,1],col=xs=>xs.map(x=>[x]),square=xs=>xs.flatMap(x=>xs.map(y=>[x,y]))
const one=col(d),pairs=square(d)
const masks=rows=>Array.from({length:2**rows.length},(_,m)=>rows.filter((_,i)=>m>>i&1))
const unary=masks(one),binary=masks(pairs),ternary=masks(pairs.flatMap(row=>d.map(x=>[...row,x])))
const has=(rows,...args)=>rows.some(r=>r.length===args.length&&r.every((x,i)=>x===args[i]))
const subset=(a,b)=>a.every(row=>has(b,...row))
const signature=rows=>new Set(rows.map(JSON.stringify))
const same=(proof,name,rows)=>assert.deepEqual(signature(proof(name)),signature(rows),name)
const verify=(id,tables,answers,domain=d)=>checks[id].verify(domain,tables,{[id]:answers})
const bit=b=>b?[[]]:[]
const image=(r,x)=>r.filter(([s])=>s===x).map(([,y])=>y)
const stats={bridge:0,factActions:0,identityChecks:0,public:0,orders:0,ambiguous:0,unexplained:0,unguarded:0}

// Régression existentielle R01 et regression.ts sur faits positifs.
// Le juge applique l'opérateur en avant dans chacun des quatre états.
for(const T of ternary)for(const G of unary){
  const expected=pairs.filter(([s,a])=>G.some(([t])=>has(T,s,a,t)))
  verify('R01',{T,G},[expected])
  // Comparer le nouveau schéma aux deux divisions optimisées de B252.
  const B=unary[Math.floor(stats.bridge/4)%4],Property=one,Holds=binary[(stats.bridge*7)%16]
  const previous=goals({T,G,B,Property,Holds})
  same(previous,'Possible',expected)
  const composed=common({Domain:one,B,Property,Holds,Works:previous('Works'),Producer:previous('Producer')})
  for(const name of ['Common','Necessary'])same(composed,name,previous(name))
  stats.bridge++
}
for(const Goal of unary)for(const pre of unary)for(const add of unary)for(const del of unary){
  if(add.some(([x])=>has(del,x)))continue
  const action=rows=>rows.map(([x])=>['op',x])
  const p=regress({Goal,Action:[['op']],Need:action(pre),Add:action(add),Remove:action(del)})
  const admitted=unary.filter(state=>{
    if(!subset(pre,state))return false
    const after=one.filter(([f])=>has(add,f)||(has(state,f)&&!has(del,f)))
    return subset(Goal,after)
  })
  const common=one.filter(([f])=>admitted.length&&admitted.every(state=>has(state,f)))
  same(p,'Feasible',admitted.length?[['op']]:[])
  same(p,'Before',action(common))
  same(p,'Productive',admitted.length&&add.some(([f])=>has(Goal,f))?[['op']]:[])
  stats.factActions++
}

for(const T1 of binary)for(const Garde of unary)for(const T2 of binary){
  const reachable=pairs.filter(([s,u])=>Garde.some(([t])=>has(T1,s,t)&&has(T2,t,u)))
  verify('S01',{T1,Garde,T2},[reachable])
}
for(const Appel of unary)for(const Requis of binary)for(const Fourni of binary){
  const t={Appel,Requis,Fourni}
  const accepted=Appel.filter(([p])=>subset(Requis.filter(([x])=>x===p),Fourni))
  verify('U03',t,[accepted])
  same(call(t),'Applicable',accepted)
}

function checkMacro(T1,Garde,T2,G){
  const t={T1,Garde,T2,G},p=macro({...t,Domain:one})
  const ok=pairs.filter(([s,a])=>{
    const first=image(T1,s)
    return first.length&&first.every(mid=>{
      const ends=T2.filter(([x,b])=>x===mid&&b===a).map(([,,u])=>[u])
      return has(Garde,mid)&&ends.length&&subset(ends,G)
    })
  })
  verify('U07',t,[ok])
  same(p,'Guaranteed',ok)
  const baseline=goals({T:T2,G,B:[],Property:[],Holds:[]})
  same(p,'Safe',baseline('Works').filter(([mid])=>has(Garde,mid)))
  if(!Garde.length||!T2.length||!T1.length)assert(!ok.length)
}
// La réponse en a ne lit que la tranche T2(_,a,_). Toutes les tranches en 0.
for(const T1 of binary)for(const Garde of unary)for(const slice of binary)for(const G of unary)
  checkMacro(T1,Garde,slice.map(([x,y])=>[x,0,y]),G)
// Une action différente dans chaque branche ne suffit pas.
checkMacro([[0,0],[0,1]],one,[[0,0,0],[1,1,0]],[[0]])
checkMacro([[0,0],[0,1]],one,[[0,1,0],[1,1,0],[0,0,1]],[[0]])

for(const Acc of binary)for(const P of unary){
  const restricted=Acc.filter(([x,y])=>has(P,x)&&has(P,y))
  verify('Y04',{Acc,P},[restricted])
  const possible=one.filter(([w])=>image(Acc,w).some(v=>has(P,v)))
  const known=one.filter(([w])=>subset(col(image(Acc,w)),P))
  verify('E2-04',{Acc,P},[possible,known])
  same(modal({Domain:one,Acc,P}),'Necessary',known)
  const update=information({Access:Acc.map(row=>['i',...row]),EventAccess:[['i','e','e']],
    Enabled:P.map(([w])=>[w,'e'])})
  same(update,'After',restricted.map(([w,v])=>['i',w,'e',v,'e']))
  same(update,'Survive',P.map(([w])=>[w,'e']))
  stats.public++
  for(const Acc2 of binary){
    const t={Acc1:Acc,Acc2,P}
    const group=one.filter(([w])=>!d.some(v=>has(Acc,w,v)&&has(Acc2,w,v)&&!has(P,v)))
    verify('E2-08',t,[group])
    same(distributed({...t,Domain:one}),'Group',group)
  }
}
// Un agent entend une annonce vraie, l'autre ne la distingue pas du silence.
const all=pairs.map(([x,y])=>['a',x,y])
const privateEvent=information({
  Access:[...all,...pairs.map(([x,y])=>['b',x,y])],
  Enabled:[[0,0],[0,1],[1,1]],
  EventAccess:[['a',0,0],['a',1,1],...pairs.map(([x,y])=>['b',x,y])]
})
assert(!has(privateEvent('After'),'a',0,0,1,1))
assert(has(privateEvent('After'),'b',0,0,1,1))
same(announcement({size:2,agents:[['a',['x','x']]],atoms:['p'],facts:[['p',0]],formula:'p'}).prior,'Survive',[[0]])

// A sait x=y, B sait y=1, ensemble ils savent x=1 au monde (1,1).
const worlds=[0,1,2,3],links=f=>square(worlds).filter(([u,v])=>f(...pairs[u])===f(...pairs[v]))
const views={Acc1:links((x,y)=>x===y),Acc2:links((x,y)=>y),P:[[2],[3]]}
const joint=distributed({Domain:col(worlds),...views})
same(joint,'Group',views.P)
for(const Acc of [views.Acc1,views.Acc2])
  assert(!has(modal({Domain:col(worlds),Acc,P:views.P})('Necessary'),3))
verify('E2-08',views,[views.P],worlds)

// Résidu : énumérer les solutions par la composition, sans utiliser la formule universelle.
for(const R of binary)for(const S of binary){
  const solves=X=>R.every(([x,y])=>image(X,y).every(z=>has(S,x,z)))
  const solutions=binary.filter(solves)
  const greatest=pairs.filter(row=>solutions.some(X=>has(X,...row)))
  const p=residual({Domain:one,R,S})
  same(p,'X',greatest)
  verify('E3-07',{R,S},[greatest])
  for(const X of binary){
    assert.equal(solves(X),subset(X,p('X')))
    stats.identityChecks++
  }
  if(!R.length){same(p,'X',pairs);stats.unguarded++}
}

// E4-05. Les deux expériences partent de la même croyance.
for(const B of unary)for(const P of unary)for(const T of binary){
  const posterior=B.filter(([x])=>has(P,x))
  const reached=one.filter(([y])=>B.some(([x])=>has(T,x,y)))
  verify('E4-05',{B,P,T},[posterior,reached])
}
// 00,01,10,11. Éclairer la première lampe préserve la seconde.
verify('E4-05',{B:[[1],[2]],P:[[2],[3]],T:[[0,2],[1,3],[2,2],[3,3]]},[[[2]],[[2],[3]]],worlds)

// E5-09. Juge par exécution des deux affectations sur le couple de registres.
const tuples=pairs.flatMap(row=>pairs.map(end=>[...row,...end]))
const ops=masks(pairs).map(ones=>pairs.map(([x,y])=>[x,y,+has(ones,x,y)]))
const modes=['Sync','AB','BA']
function compareOrders(A,B,Observed){
  const read=(law,x,y)=>law.filter(([i,j])=>i===x&&j===y).map(([,,v])=>v)
  const expected={Sync:[],AB:[],BA:[]}
  for(const [x,y] of pairs){
    for(const u of read(A,x,y)){
      for(const v of read(B,x,y))expected.Sync.push([x,y,u,v])
      for(const v of read(B,u,y))expected.AB.push([x,y,u,v])
    }
    for(const v of read(B,x,y))for(const u of read(A,x,v))expected.BA.push([x,y,u,v])
  }
  verify('E5-09',{A,B},[expected.Sync,expected.AB])
  const p=updates({A,B,Observed})
  const fits=modes.filter(m=>subset(Observed,expected[m]))
  for(const m of modes){
    same(p,m,expected[m])
    same(p,'Fits'+m,bit(fits.includes(m)))
    same(p,'Reject'+m,Observed.filter(row=>!has(expected[m],...row)))
  }
  stats.orders++
  if(!fits.length)stats.unexplained++
  if(fits.length>1)stats.ambiguous++
  return fits
}
for(const [i,A] of ops.entries())for(const [j,B] of ops.entries())
  compareOrders(A,B,[tuples[(i+j)%16],tuples[(i*3+j+1)%16]])
const swapA=pairs.map(([x,y])=>[x,y,y]),swapB=pairs.map(([x,y])=>[x,y,x])
for(const [end,expected] of [[[1,0],['Sync']],[[1,1],['AB']],[[0,0],['BA']],[[0,1],[]]])
  assert.deepEqual(compareOrders(swapA,swapB,[[0,1,...end]]),expected)
assert.deepEqual(compareOrders(swapA,swapB,[]),modes)
assert.deepEqual(compareOrders(swapA,swapB,[[0,0,0,0]]),modes)
assert.deepEqual(compareOrders(swapA,swapB,[[0,1,1,0],[1,0,0,0]]),[])
compareOrders([],[],[])
compareOrders(ternary.at(-1),ternary.at(-1),tuples)

// E5-14. Comparer les coûts numériques du juge aux seules relations d'ordre.
function compareCosts(domain,C,x,y){
  const order=cost=>square(domain).filter(([i,j])=>cost[i]<=cost[j])
  const t={C,Gain1:order(x),Gain2:order(y)}
  const best=C.filter(([m])=>!C.some(([n])=>
    x[n]<=x[m]&&y[n]<=y[m]&&(x[n]<x[m]||y[n]<y[m])))
  verify('E5-14',t,[best],domain)
  same(frontier(t),'Best',best)
  return best
}
const rankings=[[0,1],[1,0],[0,0]]
for(const C of unary)for(const x of rankings)for(const y of rankings)compareCosts(d,C,x,y)
assert.deepEqual(compareCosts([0,1,2],[[0],[1],[2]],[1,3,4],[5,2,4]),one)
assert.deepEqual(compareCosts(d,one,[1,1],[3,3]),one)

assert.equal(stats.bridge,1024)
assert.equal(stats.identityChecks,4096)
assert.equal(stats.factActions,144)
assert(stats.ambiguous&&stats.unexplained)
const counts=Object.fromEntries(ids.map(id=>[id,checks[id].counts]))
assert(Object.values(counts).every(c=>c.instances>0&&c.positive>0&&c.negative>0))
console.log(JSON.stringify({total:Object.values(counts).reduce((n,c)=>n+c.instances,0),counts,stats}))
