import assert from 'node:assert/strict'
import {policies} from './politiques-gi01.mjs'

const single=(states,initial,edges,view,horizon)=>({states,agents:['i'],actions:['a','b'],initial,
  goals:['g'],edges,view:states.map((x,i)=>[x,'i',view[i]]),project:[['a','i','a'],['b','i','b']],horizon})
const win=p=>Boolean(p('Policy').length)
let cases=0,won=0
for(let m=0;m<256;m++){
  const actions=['a','b'],initial=['x','y']
  const edges=initial.flatMap(x=>actions.flatMap(a=>['g','f'].map(y=>[x,a,y]))).filter((_,i)=>m>>i&1)
  const safe=(x,a)=>edges.some(([u,b])=>x===u&&a===b)&&!edges.some(([u,b,y])=>x===u&&a===b&&y==='f')
  for(const visible of [false,true]){
    const p=policies(single(['x','y','g','f'],initial,edges,[0,+visible,2,3],1)).proof
    const expected=visible?initial.every(x=>actions.some(a=>safe(x,a))):actions.some(a=>initial.every(x=>safe(x,a)))
    assert.equal(win(p),expected)
    for(const [q] of p('Policy'))assert.equal(p('Cover').filter(([k])=>q===k).length,2)
    cases++;won+=+expected
  }
}
// Le dernier signal seul ne suffit pas. Au troisième tour le premier signal est encore mémorisé.
const memory=single(['s','x','y','l','r','g'],['s'],[
  ['s','a','x'],['s','a','y'],['x','a','l'],['y','a','r'],['l','a','g'],['r','b','g']],[0,1,2,3,3,4],3)
const mp=policies(memory).proof
assert(win(mp))
assert.equal(mp('Cover').length,6*mp('Policy').length)
assert(!win(policies({...memory,view:memory.states.map(x=>[x,'i',0])}).proof))
assert.equal(policies(memory,5).status,'interrupted')
assert(!win(policies({...memory,horizon:0}).proof))
assert(win(policies({...memory,initial:['g'],horizon:0}).proof))
assert(!win(policies({...memory,actions:[],edges:[],project:[]}).proof))

// Deux bits privés possibles à la source. Les commandes non autorisées n'ont aucun arc.
// Envoi obligatoire par A. B ne distingue le contenu qu'après livraison effective.
function channel(mode){
  const agents=['A','B'],states=['x','y','l','r','g','u','v'],actions=['send0','send1','00','11']
  const project=actions.flatMap(a=>[['send0','send1'].includes(a)?[a,'A',a]:[a,'A',a[0]],
    [a,'B',a.startsWith('send')?'wait':a[1]]])
  const view=states.flatMap(x=>[[x,'A',x],[x,'B',x==='l'||x==='r'?x:'?']])
  const edges=[['l','00','g'],['r','11','g'],['u','00','g'],['v','11','g']]
  if(mode!=='lost')edges.push(['x','send0','l'],['y','send1','r'])
  if(mode!=='sent')edges.push(['x','send0','u'],['y','send1','v'])
  return {agents,states,actions,view,project,edges,initial:['x','y'],goals:['g'],horizon:2}
}
const delivery=[]
for(const mode of ['sent','lost','delayed']){
  const r=policies(channel(mode))
  assert.equal(r.status,'complete');delivery.push(win(r.proof))
}
assert.deepEqual(delivery,[true,false,false])
// Seule la réception de B change. Les deux branches gardent exactement les mêmes arcs.
const noRead=channel('sent')
noRead.view=noRead.view.map(([x,p,v])=>[x,p,p==='B'?'?':v])
assert(!win(policies(noRead).proof))
assert.throws(()=>policies({...memory,project:[['a','i',0],['b','i',0]]}),/ambigu/)
console.log(JSON.stringify({cases,won,delivery,memory:mp('Policy').length}))
