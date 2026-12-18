import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {decide} from './decisions-ga06.mjs'

// Juge récursif sur ensembles de noms. Aucune adresse de masque ni rang fourni.
function judge(s){
  const choices=[...s.acts,...s.probes]
  function value(b,d){
    if(b.some(x=>s.forbidden?.includes(x)))return Infinity
    if(b.every(x=>s.goals.includes(x)))return 0
    return Math.min(...choices.map(([a,c])=>price(b,d,a,c)))
  }
  function price(b,d,a,c,blind=false){
    if(c>d)return Infinity
    const branches=new Map()
    for(const x of b){
      const arcs=s.moves.filter(([u,k])=>x===u&&k===a)
      if(!arcs.length)return Infinity
      for(const [,,o,y] of arcs){
        const k=blind?'*':o
        if(!branches.has(k))branches.set(k,new Set())
        branches.get(k).add(y)
      }
    }
    return c+Math.max(...[...branches.values()].map(xs=>value([...xs],d-c)))
  }
  return {cost:value(s.initial,s.limit),price:(a,c,blind)=>price(s.initial,s.limit,a,c,blind)}
}
const base={states:['x','y','g'],goals:['g'],initial:['x','y'],acts:[['a',1],['b',1]],probes:[['read',1]],
  moves:[['x','a','ok','g'],['y','b','ok','g'],['x','read',0,'x'],['y','read',1,'y']],limit:2}
function check(s){
  const j=judge(s),p=decide(s).proof,[[h]]=p('Root')
  const r=k=>p(k).filter(([b])=>b===h).map(x=>x.slice(1)).sort()
  assert.deepEqual(r('Rank'),j.cost===Infinity?[]:[[j.cost]])
  const costs=[...s.acts,...s.probes].map(([a,c])=>[a,j.price(a,c)])
  const valid=costs.filter(([,d])=>isFinite(d))
  assert.deepEqual(r('Refusal'),costs.filter(([,d])=>!isFinite(d)).map(([a])=>[a]).sort())
  assert.deepEqual(r('Optimal'),valid.filter(([,d])=>d===j.cost).sort())
  assert.deepEqual(r('Useful'),s.probes.filter(([a,c])=>j.price(a,c)<j.price(a,c,true)).map(([a])=>[a]).sort())
  for(const [k,a,o,u,d] of p('Policy')){
    const rank=p('Rank').find(([x])=>x===k)[1]
    assert(d<rank)
  }
  return r
}
let cases=0,useful=0,won=0
for(const mask of seq(64))for(const limit of [1,2,3]){
  const moves=['x','y'].flatMap((x,i)=>[
    ...['a','b'].flatMap((a,k)=>mask>>(i*2+k)&1?[[x,a,'ok','g']]:[]),
    [x,'read',mask>>(4+i)&1,x]])
  const r=check({...base,moves,limit})
  cases++;useful+=r('Useful').length;won+=r('Rank').length
}
assert.deepEqual(check(base)('Deepen'),[['read',2]])
assert.deepEqual(check({...base,limit:1})('Impossible'),[[]])
// Même action suffisante malgré des lectures distinctes.
const trivial=check({...base,moves:[...base.moves,['y','a','ok','g']]})
assert.deepEqual(trivial('Uninformative'),[['read']])
assert.deepEqual(trivial('Decision'),[['a',1]])
// À coût égal, conserver les deux optima et recommander l'action.
const tie=check({...base,acts:[...base.acts,['sure',2]],moves:[...base.moves,['x','sure',0,'g'],['y','sure',0,'g']]})
assert.equal(tie('Optimal').length,2);assert.deepEqual(tie('Deepen'),[])
const hazard={...base,states:[...base.states,'bad'],forbidden:['bad'],moves:[...base.moves,['x','read',0,'bad']]}
assert.deepEqual(check(hazard)('Impossible'),[[]])
// Sonde qui change le monde. La seconde issue conserve deux possibilités.
const shifted={...base,limit:4,moves:[...base.moves,['x','read',1,'x']]}
assert.deepEqual(check(shifted)('Impossible'),[[]])
const staged={...base,initial:['p'],states:[...base.states,'p'],limit:3,moves:[...base.moves,['p','a',0,'x'],['p','a',0,'y']]}
assert.deepEqual(check(staged)('Decision'),[['a',3]])
// Les deux états imposent la même première commande, la lecture reste déterminante ensuite.
const memory={states:['x','y','l','r','g'],initial:['x','y'],goals:['g'],limit:3,
  acts:[['go',1],['a',1],['b',1]],probes:[['scan',1]],moves:[
    ['x','scan',0,'x'],['y','scan',1,'y'],['x','go',0,'l'],['y','go',0,'r'],
    ['l','a',0,'g'],['r','b',0,'g']]}
assert.deepEqual(check(memory)('Useful'),[['scan']])
assert.deepEqual(check({...base,limit:4,probes:[['read',3]]})('Deepen'),[['read',4]])
assert.equal(decide(base,2).status,'interrupted')
assert.throws(()=>decide({...base,acts:[['a',0]]}),/nul/)
rows(decide({...base,initial:['g'],limit:0}).proof,'Impossible',[])
console.log(JSON.stringify({cases,won,useful}))
