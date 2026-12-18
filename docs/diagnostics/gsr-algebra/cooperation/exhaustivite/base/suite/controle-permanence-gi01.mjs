import assert from 'node:assert/strict'
import {follow} from './permanence-gi01.mjs'
import {rows} from './juge-gi03.mjs'

const tokens=['a','b'],live=(id,place,look='same',v='empty')=>({id,place,look,properties:[['charge',v]]})
const states=[live('L','left'),live('R','right'),live('H','behind')]
const ids=states.map(s=>s.id)
const full={seen:[['left','same'],['right','same']]},hidden={seen:[['left','same']],mask:['behind']}
const initial=[['a','L'],['b','R']],frames=[full,hidden,full]
const cross={tokens,states,initial,frames,question:[0,'left',2,'left']}
const all=[0,1].flatMap(i=>ids.flatMap(a=>ids.map(b=>[i,a,b])))
const f=follow({...cross,moves:all}).proof
rows(f,'Ambiguous',[[]]);rows(f,'Identified',[[0,'left','a'],[0,'right','b']])
// Le juge énumère les trajectoires de chaque objet puis en prend le produit.
let journals=0,paths=0,empty=0
const pair=(a,b)=>ids.indexOf(a)+3*ids.indexOf(b)
for(let m=0;m<128;m++){
  const optional=[[0,'L','L'],[0,'L','H'],[0,'R','L'],[0,'R','H'],[1,'H','L'],[1,'H','R']]
  const moves=[[1,'L','L'],[1,'L','R'],...optional.filter((_,i)=>m>>i&1)]
  const forbidden=m&64?[[1,'a','L','R','b','H','L']]:[]
  const p=follow({...cross,moves,forbidden}).proof
  const trajectory=from=>moves.filter(([i,a])=>!i&&a===from)
    .flatMap(([, ,b])=>moves.filter(([i,a])=>i===1&&a===b).map(([, ,c])=>[from,b,c]))
  const expected=[]
  for(const a of trajectory('L'))for(const b of trajectory('R')){
    if(a[1]===b[1]||a[2]===b[2])continue
    if(forbidden.length&&a[1]==='L'&&a[2]==='R')continue
    expected.push(a.map((s,i)=>pair(s,b[i])))
  }
  const found=[]
  function walk(path){
    if(path.length===3){found.push(path);return}
    for(const [i,h,,g] of p('Step'))if(i===path.length-1&&h===path[i])walk([...path,g])
  }
  for(const [i,h] of p('Visit'))if(i===0)walk([h])
  assert.deepEqual(found.sort(),expected.sort())
  const ends=new Set(expected.map(path=>path[2]))
  assert.equal(p('Ambiguous').length,Number(ends.size===2))
  assert.equal(p('SameOnly').length,Number(ends.size===1&&ends.has(3)))
  assert.equal(p('Impossible').length,Number(!expected.length))
  if(!expected.length){empty++;rows(p,'Certain',[])}
  journals++;paths+=found.length
}
const three=['a','b','c']
const neq=[['L','R'],['R','L']]
rows(follow({tokens:three,states:states.slice(0,2),initial:three.flatMap(x=>['L','R'].map(y=>[x,y])),
  constraints:three.map((x,i)=>({scope:[x,three[(i+1)%3]],rows:neq})),frames:[full],moves:[]}).proof,'Impossible',[[]])
// Apparences permutées, charge interne persistante ou déchargement explicite.
const swap={tokens,initial,states:[live('L','left','red','full'),live('R','right','blue'),
  live('A','left','blue','full'),live('B','right','red'),live('C','left','blue'),live('D','right','red','full')],
  frames:[{seen:[['left','red'],['right','blue']]},{seen:[['left','blue'],['right','red']]}],
  moves:[[0,'L','A'],[0,'R','B']],question:[0,'left',1,'left']}
const same=follow(swap).proof
rows(same,'SameOnly',[[]])
assert(same('Certain').some(r=>r.join()==='1,left,charge,full'))
const uncertain=follow({...swap,moves:[...swap.moves,[0,'L','D'],[0,'R','C']]}).proof
rows(uncertain,'Ambiguous',[[]])
assert.equal(uncertain('Possible').filter(([i])=>i===1).length,4)
assert(!uncertain('Certain').some(([i])=>i===1))
const off=follow({...swap,moves:[[0,'L','C'],[0,'R','B']]}).proof
assert(off('Certain').some(r=>r.join()==='1,left,charge,empty'))
assert.equal(follow(swap,35).status,'interrupted')

// Saut discontinu ou remplacement entre les mêmes observations.
const jump={tokens,states:[live('s','near','red'),live('t','far','gold'),{id:'w',kind:'waiting'},
  {id:'d',kind:'retired'}],initial:[['a','s'],['b','w']],question:[0,'near',1,'far'],
  frames:[{seen:[['near','red']]},{seen:[['far','gold']]}]}
const transform=[[0,'s','t'],[0,'w','w']],replacement=[[0,'s','d'],[0,'w','t']]
rows(follow({...jump,moves:transform}).proof,'SameOnly',[[]])
rows(follow({...jump,moves:replacement}).proof,'ReplacementOnly',[[]])
const both=follow({...jump,moves:[...transform,...replacement]}).proof
rows(both,'Ambiguous',[[]]);rows(both,'ReplacementOnly',[])
assert(both('Continuous').length&&both('Replaced').length)
assert.throws(()=>follow({...jump,moves:[[0,'d','s']]}),/résurrection/)
// Deux chemins avec mêmes extrémités. Seul l'un comporte coexistence.
const midway=follow({...jump,question:[0,'near',2,'far'],
  frames:[jump.frames[0],{seen:[],mask:['near','far']},jump.frames[1]],
  moves:[[0,'s','d'],[0,'s','s'],[0,'w','t'],[1,'t','t'],[1,'d','d'],[1,'s','d']]}).proof
rows(midway,'MixedCause',[[]]);rows(midway,'ReplacementOnly',[])
console.log(JSON.stringify({journals,paths,empty,uncertain:uncertain('Possible').length,competing:both('Ambiguous').length}))
