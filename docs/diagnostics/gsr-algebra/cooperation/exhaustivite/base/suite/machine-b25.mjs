// B25. Un unique constructeur S(t), noté +t en tête de règle.
// Les étiquettes sont des constantes de l'alphabet, les références des
// couples (étiquette, date). Un nœud n'est jamais modifié après insertion.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {description} from './piles.mjs'
import {range} from './reductions.mjs'

const rules=[
  'Config t q g i h j,Start t q g i h j',
  'Cell g i x h j,Input g i x h j',
  'Step +t q l r u a v b,Config t q g i h j,Cell g i l u a,Cell h j r v b,Active q'
]
const moves=[]
// Les neuf formats et les règles sont indépendants de la machine simulée.
for(const m of range(3))for(const n of range(3)){
  const name='M'+m+n
  moves.push(name)
  const left=['c','d'].slice(0,m),right=['e','f'].slice(0,n)
  const cols=[...left,...right]
  const body=',Step t q l r u a v b,'+[name,'q','l','r','p','o',...cols].join(' ')+',Tags w x y z'
  function push(args,tags,old){
    for(const [i,s] of args.entries()){
      rules.push('Cell '+tags[i]+' t '+s+' '+old+body)
      old=tags[i]+' t'
    }
    return old
  }
  const l=push(left,['w','x'],'u a'),r=push(right,['y','z'],'v b')
  rules.push('Config t p '+l+' '+r+body,'Emit t o'+body)
}
const derive=program([rules],{successor:true})
export const machineLayers=[rules.slice()]
export function prepareVM(run){
  const {start,table,alphabet}=description(run)
  const facts=Object.fromEntries(moves.map(m=>[m,[]]))
  facts.Tags=[['L0','L1','R0','R1']]
  facts.Active=[...new Set(table.map(t=>t[0]))].map(q=>[q])
  for(const [q,l,r,p,left,right,out] of table){
    assert([...left].length<=2&&[...right].length<=2)
    facts['M'+[...left].length+[...right].length].push([q,l,r,p,out,...left,...right])
  }
  return input=>{
    const data=[...input]
    assert(data.every(x=>alphabet.includes(x)))
    const ref=i=>i<data.length?['in',i]:['nil',0]
    const Input=[['nil',0,'_','nil',0],...data.map((x,i)=>['in',i,x,...ref(i+1)])]
    return {...facts,Input,Start:[[0,start,'nil',0,...ref(0)]]}
  }
}
export function compileVM(run){
  const prepare=prepareVM(run)
  return (input,budget)=>{
    const db=derive(prepare(input),budget)
    const history=db('Config').sort((a,b)=>a[0]-b[0])
    const stream=db('Emit').sort((a,b)=>a[0]-b[0])
    const [steps,terminal]=history.at(-1)
    assert.equal(history.length,steps+1)
    assert.equal(stream.length,steps)
    assert.equal(db('Cell').length,new Set(db('Cell').map(([g,i])=>g+':'+i)).size)
    history.forEach(([t],i)=>assert.equal(t,i))
    stream.forEach(([t],i)=>assert.equal(t,i+1))
    const state=db.interrupted?'budget':terminal
    assert(['budget','ok','non'].includes(state))
    return {state,steps,out:stream.map(([,s])=>s).join('')}
  }
}
export const ruleCount=rules.length
