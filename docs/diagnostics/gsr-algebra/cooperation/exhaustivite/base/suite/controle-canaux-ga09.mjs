import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {observe,interpret} from './canaux-ga09.mjs'

const bin=n=>n.toString(2)
function check(table,a,n,d){
  const [,x,y]=table.find(([b])=>a===b)
  assert.equal(parseInt(x,2)*d,parseInt(y,2)*n)
}
let grades=0
for(const x of seq(4))for(const y of seq(4)){
  const r=interpret({top:3,atoms:[['x',x],['y',y]],expressions:[
    ['c','And','x','y'],['n','Not','x'],['t','Or','x','n']],
    worlds:[['both','1',['x','y']],['none','11',[]]]})
  rows(r.proof,'Degree',[['x',x,3],['y',y,3],['n',3-x,3],['c',Math.min(x,y),3],['t',Math.max(x,3-x),3]])
  check(r.probabilities,'c',1,4);check(r.probabilities,'t',1,1)
  grades++
}
const empty=interpret({top:1,atoms:[['a',1]],expressions:[],worlds:[]})
rows(empty.check,'NoMass',[[]]);assert.deepEqual(empty.probabilities,[])
const speech={priors:[['plain','1'],['striped','1']],signals:['red','stripes'],reading:'red',
  support:[['plain','red'],['striped','red'],['striped','stripes']]}
const word=observe({...speech,law:[['plain','red','1'],['striped','red','1'],['striped','stripes','11']]})
check(word.posterior,'plain',4,5)
const missing=observe(speech)
rows(missing.proof,'Ambiguous',[[]]);assert.deepEqual(missing.posterior,[])
const mask={priors:[['red','1'],['green','1']],signals:['visible','masked'],reading:'masked',
  support:[['red','masked'],['green','visible']]}
rows(observe(mask).proof,'Identified',[['red']])
rows(observe({...mask,support:[...mask.support,['green','masked']]}).proof,'Ambiguous',[[]])
let channels=0
const states=['X','Y'],signals=['0','1']
const spec={priors:[['X','10'],['Y','1']],signals,support:states.flatMap(a=>signals.map(v=>[a,v]))}
for(const i of seq(3))for(const j of seq(4))for(const reading of signals){
  const samples=states.flatMap((a,k)=>seq(k+2).map(h=>[a,h<[i,j][k]?'1':'0']))
  const r=observe({...spec,reading,samples})
  rows(r.proof,'Structural',[['X'],['Y']])
  const u=reading==='1'?i:2-i,v=reading==='1'?j:3-j
  rows(r.proof,'Unseen',states.filter((_,k)=>[u,v][k]===0).map(a=>[a]))
  const weights=[6*u,2*v],total=weights[0]+weights[1]
  rows(r.proof,'Possible',states.filter((_,k)=>weights[k]>0).map(a=>[a]))
  if(total)states.forEach((a,k)=>check(r.posterior,a,weights[k],total))
  else {rows(r.proof,'Impossible',[[]]);assert.deepEqual(r.posterior,[])}
  channels++
}
const partial=observe({...spec,reading:'0',samples:[['Y','0']]})
rows(partial.proof,'Unknown',[['X']]);assert.equal(partial.posterior.length,0)
console.log(JSON.stringify({grades,channels,plain:'4/5',visibility:'red'}))
