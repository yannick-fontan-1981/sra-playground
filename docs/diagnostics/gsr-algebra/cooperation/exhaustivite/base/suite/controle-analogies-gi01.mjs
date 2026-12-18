import assert from 'node:assert/strict'
import {structure,instantiate} from './analogies-gi01.mjs'
import {history,rows} from './juge-gi03.mjs'
import {memory,model} from './juge-gi06.mjs'

const left=['a','b','c'],right=['x','y','z']
const graph=(vertices,m)=>[[0,1],[1,2],[2,0]].flatMap(([i,j],k)=>
  m>>k&1?[['arc',vertices[i],vertices[j]]]:[])
let graphs=0,maps=0
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(const mode of ['iso','induced','motif']){
  const source=graph(left,a),target=graph(right,b)
  const {proof}=structure({left,right,source,target,mode})
  const expected=[]
  for(const x of right)for(const y of right)for(const z of right){
    const perm=[x,y,z]
    if(new Set(perm).size!==3)continue
    const image=source.map(([,s,t])=>[perm[left.indexOf(s)],perm[left.indexOf(t)]].join())
    if(image.every(q=>target.some(([,u,v])=>q===[u,v].join()))&&
      (mode==='motif'||image.length===target.length))
      expected.push([right.indexOf(x)+3*right.indexOf(y)+9*right.indexOf(z)])
  }
  rows(proof,'Map',expected);graphs++;maps+=expected.length
}
const shape={left:['rim','core'],right:['c','r'],source:[['in','core','rim']],
  target:[['in','c','r']],leftValues:[['rim','color','red'],['core','color','red']],
  rightValues:[['r','color','red'],['c','color','blue']]}
const fitted=structure(shape).proof
rows(fitted,'Same',[[1,'rim','r']]);rows(fitted,'Difference',[[1,'core','c']])
rows(structure({...shape,transforms:[['c','r']]}).proof,'Same',[])
rows(structure({left:[],right:[],source:[['true']]}).witness,'None',[[]])
const aside={left:['key','label'],right:['tool','extra'],mode:'partial',
  allowed:[['key','tool',0]],leave:[['label',0,'décor']],enter:[['extra',0,'option']],
  source:[['open','key'],['next','key','label']],target:[['open','tool']]}
rows(structure(aside).witness,'None',[[]])
const ok=structure({...aside,waive:[[1,'annotation facultative']]})
const required={...aside,waive:[[1,'annotation']],target:[...aside.target,['needs','extra']],requireTarget:[1]}
rows(structure(required).witness,'None',[[]])
rows(ok.proof,'Unused',[[6,'label','décor']]);rows(ok.proof,'Spare',[[6,'extra','option']])
rows(structure({...aside,waive:[[1,'annotation']],enter:[]}).witness,'None',[[]])
// Deux actions réifiées doivent partager une ressource unique et garder leur ordre.
const pair={left:['e1','e2','k'],right:['u','v','tap','gate'],mode:'motif',
  source:[['before','e1','e2'],['needs','e1','k'],['needs','e2','k']],
  target:[['before','u','v'],['needs','u','tap'],['needs','v','gate']]}
rows(structure(pair).witness,'None',[[]])
pair.target.push(['needs','v','tap'])
const analog=structure(pair)
assert.equal(analog.proof('Evidence').length,3)
assert(analog.proof('Role').some(([,x,y])=>x==='k'&&y==='tap'))
assert.equal(structure(pair,63).status,'interrupted')
const skill={roles:['input','output'],kind:'activate',input:'input',output:'output',
  links:[['connect','input','output']],pre:[['ready','input','output']],add:[['open','input','output']]}
const view=history([memory('s',{skill}),memory('banned',{skill},'target'),
  memory('derived',{skill},'other',['banned'])])
const spec=model(['start','ok','miss'],[0],[1],{turn:[[1],[],[]],fake:[[2],[],[]],risk:[[1,2],[],[]]},
  {objects:['valve','gate'],links:[['connect','valve','gate']],
   holds:[[0,'ready','valve','gate'],[1,'open','valve','gate']],
   commands:['turn','fake','risk'].map(a=>[a,'activate','valve','gate'])})
const run=x=>instantiate(view,{target:'target'},x)
const applied=run(spec)
rows(applied.proof,'Grounded',[['s',2,0,'turn']])
rows(applied.proof,'Evidence',[['s',2,0,'turn',1]])
rows(run({...spec,commands:[]}).proof,'Grounded',[])
rows(run({...spec,holds:spec.holds.slice(1)}).proof,'Grounded',[])
assert.equal(run({...spec,responses:spec.responses.slice(1)}).status,'unknown')
console.log(JSON.stringify({graphs,maps,incidences:analog.proof('Evidence').length,local:applied.proof('Grounded').length}))
