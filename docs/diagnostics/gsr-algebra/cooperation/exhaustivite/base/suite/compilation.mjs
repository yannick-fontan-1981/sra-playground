// B19. Seconde exécution des requêtes B11 sur les piles de B16.
import assert from 'node:assert/strict'
import {machine} from './piles.mjs'
import {witnesses,normalized,queries,derived} from './retraits.mjs'

// Entrée postfixée sur R. L contient les résultats. Les états 0,1,2
// mémorisent le premier opérande dépilé pour une égalité ou un NON-ET.
const cpu=machine('012=!N',['done0','done1','read','eq0','eq1','eq2','n0','n1'],'read',(q,l,r)=>{
  const error=['non','','']
  if(q.startsWith('done'))return l==='_'?['ok','','',q.at(-1)]:error
  if(!'_012'.includes(l))return error
  if(q!=='read'){
    if(l==='_'||q.startsWith('n')&&l==='2')return error
    const result=q.startsWith('n')?!(l==='1'&&q==='n1'):q.at(-1)===l
    return ['read',result?'1':'0',r==='_'?'':r]
  }
  if(r==='_')return l==='0'||l==='1'?['done'+l,'','']:error
  if('012'.includes(r))return ['read',(l==='_'?'':l)+r,'']
  if(l==='_')return error
  if(r==='=')return ['eq'+l,'','']
  if(l==='2')return error
  return r==='!'?['read',l==='0'?'1':'0','']:['n'+l,'','']
})

// Les liaisons nommées parcourent le domaine fini.
// Tous les noms des variables fictives du noyau sont des symboles frais.
function compile(p,env,n,data){
  if(p.tag==='=')return p.args.map(x=>env.get(x)).join('')+'='
  if(p.tag==='R'){
    const position=p.args.reduce((i,x)=>i*n+env.get(x),0)
    assert(Object.hasOwn(data,p.name)&&Number.isInteger(position)&&position<32)
    return String((data[p.name]>>>position)&1)
  }
  assert.equal(p.tag,'B')
  const parts=[]
  // Les noms textuels sont déroulés même s'ils sont superflus.
  const count=typeof p.x==='symbol'?1:n
  for(let i=0;i<count;i++){
    const local=new Map(env).set(p.x,i)
    const first=compile(p.p,local,n,data)
    parts.push(p.p===p.q?first+'!':first+compile(p.q,local,n,data)+'N')
  }
  // AND des absences pour chaque valeur de la variable liée.
  return parts.reduce((a,b)=>a+b+'N!')
}
export const replay=new Map()
let cases=0,outputs=0,longest=0
for(const [rows,programs] of [[witnesses,queries],[normalized,derived]]){
  for(const {key,env,left,right,a,b} of rows){
    const words=programs[key].map(p=>[left,right].map(data=>
      compile(p,new Map(Object.entries(env)),key==='I04'?3:2,data)))
    for(const pair of words){
      assert.equal(pair[0].replace(/[012]/g,'?'),pair[1].replace(/[012]/g,'?'))
      longest=Math.max(longest,pair[0].length)
    }
    for(const j of [0,1]){
      const answer=words.map(pair=>{
        const code=pair[j]
        const r=cpu(code,2*code.length+2)
        assert.equal(r.state,'ok')
        outputs++
        return r.out
      }).join('')
      assert.equal(answer,j===0?a:b,key)
      cases++
      replay.set(key,(replay.get(key)??0)+1)
    }
  }
}
assert.equal(replay.size,47)
console.log({queries:replay.size,cases,outputs,longest})
