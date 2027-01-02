// R138. Auto-contrôle autonome sur exemples inventés, hors banc et hors moteur.
// Aucune lecture de fichier, aucun argument métier, aucun accès à l’examinateur.
import assert from 'node:assert/strict'
if(process.argv.length!==2) throw Error('Exemples internes uniquement')
const ref={levels:455,games:62,commands:16410}
const caps={levels:931,games:138}
const nonnegative=n=>assert.ok(Number.isSafeInteger(n)&&n>=0)
function delta(v,b,max,flows){
  nonnegative(v); nonnegative(b)
  assert.ok(v<=max&&b<=max)
  if(flows!==undefined){
    assert.equal(flows.length,2)
    const [up,down]=flows
    nonnegative(up); nonnegative(down)
    assert.ok(up<=max-b&&down<=b)
    assert.equal(up-down,v-b)
  }
  return {count:v,delta:v-b,pct:(100*v/max).toFixed(2),
    points:(100*(v-b)/max).toFixed(2),flows:flows??'NR'}
}
function compare(row){
  assert.equal(row.complete,true)
  assert.equal(row.denGames,138); assert.equal(row.denLevels,931)
  assert.equal(row.comparable,true)
  assert.ok(Object.keys(row).every(k=>[
    'complete','comparable','denGames','denLevels','levels','games',
    'commands','gameFlows','levelFlows'].includes(k)))
  nonnegative(row.commands)
  const L=delta(row.levels,ref.levels,caps.levels,row.levelFlows)
  const J=delta(row.games,ref.games,caps.games,row.gameFlows)
  assert.ok(L.count>=J.count)
  assert.ok(caps.levels-L.count>=caps.games-J.count)
  if(J.count===caps.games)assert.equal(L.count,caps.levels)
  if(row.levelFlows&&row.gameFlows){
    // Sur les mêmes ouvertures linéaires et le même comparateur.
    for(let j=0;j<2;j++)assert.ok(row.gameFlows[j]<=row.levelFlows[j])
  }
  return {L,J,signs:[Math.sign(L.delta),Math.sign(J.delta)],
    costVsLast:row.commands-ref.commands,costVsReference:row.commands-16541}
}
// Mini-univers linéaire artificiel. Les entrées et essais ne sont pas des crédits.
// Les répétitions après remise à zéro ne rapportent pas un nouveau niveau.
function mock(size,events){
  const credited=new Set()
  let terminal=false
  for(const [kind,n] of events){
    assert.ok(!terminal)
    if(kind==='reset'||kind==='undo')continue
    assert.ok(Number.isInteger(n)&&n>=1&&n<=size)
    if(kind==='open'||kind==='forecast'||kind==='try')continue
    assert.ok(kind==='credit'||kind==='finish')
    assert.ok(n===1||credited.has(n-1))
    assert.equal(kind==='finish',n===size)
    credited.add(n)
    terminal=kind==='finish'
  }
  return [credited.size,Number(terminal)]
}
const base={complete:true,comparable:true,denGames:138,denLevels:931,...ref}
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function reject(fn){assert.throws(fn,assert.AssertionError);checks++}
const p=[['open',1],['credit',1],['try',2],['credit',2],['open',3],['forecast',3]]
eq(mock(4,p),[2,0])
eq(mock(4,[...p,['undo'],['reset'],['credit',1],['credit',2]]),[2,0])
eq(mock(4,[...p,['credit',3],['finish',4]]),[4,1])
eq(mock(1,[['open',1]]),[0,0])
eq(mock(1,[['finish',1]]),[1,1])
reject(()=>mock(3,[['credit',2]]))
reject(()=>mock(3,[['finish',1]]))
reject(()=>mock(1,[['finish',1],['finish',1]]))
eq(compare(base).L.pct,'48.87')
eq(compare(base).J.pct,'44.93')
eq(compare(base).costVsReference,-131)
eq(compare(base).L.flows,'NR')
eq(compare({...base,levels:480}).L.delta,25)
eq(compare({...base,levels:451,games:65}).signs,[-1,1])
eq(compare({...base,levels:463,games:63,levelFlows:[13,5],gameFlows:[2,1]}).L.flows,[13,5])
eq(compare({...base,levelFlows:[4,4],gameFlows:[2,2]}).J.flows,[2,2])
for(const l of [-1,0,1])for(const j of [-1,0,1])
  eq(compare({...base,levels:ref.levels+l,games:ref.games+j}).signs,[l,j])
for(const bad of [{complete:false},{comparable:false},{denGames:137},{denLevels:930},
  {levels:undefined},{levels:-1},{levels:455.5},{games:139},{levels:932},{games:138},
  {levels:931},{levels:30},{commands:-1},{gameFlows:[1,0]},{levelFlows:[-1,-1]},
  {levelFlows:[1,1],gameFlows:[2,2]},{levelFlows:[500,500]},{individual:[]}])
  reject(()=>compare({...base,...bad}))
eq(compare({...base,...caps}).signs,[1,1])
eq(compare({...base,levels:0,games:0}).signs,[-1,-1])
console.log(JSON.stringify({mode:'fictif uniquement',checks,signCombinations:9,ok:true}))
