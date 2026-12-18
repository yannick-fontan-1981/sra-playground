import assert from 'node:assert/strict'
import {rule,procedures,relations,symptoms,action} from './gardes-gi04.mjs'
import {bounds,signed} from './bornes-gi04.mjs'
const eq=(p,k,r)=>assert.deepEqual(p(k).sort(),r.sort(),k)
const cube=[[0,0],[0,1],[1,0],[1,1]]
let tables=0
for(const sign of [false,true])for(let m=0;m<81;m++){
  const labels=cube.map((_,i)=>[0,1,null][Math.floor(m/3**i)%3])
  if(labels.every(v=>v===null))continue
  const p=rule(cube.map((bits,i)=>({bits,episode:String(i),label:labels[i]})),{signed:sign})
  const base=bounds(sign?cube.map(signed):cube,labels)
  eq(p,'Fit',base('Fits'))
  if(p('Fit').length){
    eq(p,'Guard',base('Strongest').map(([j])=>sign?[j>>1,1-(j&1)]:[j,1]))
    for(const [i,y] of labels.entries())if(y===null)for(const [name,alt] of [['True','True'],['False','False'],['Open','Undecided']])
      assert.equal(p(name).some(([j])=>j===i),base(alt).some(([j])=>j===i))
  }
  tables++
}
const study=[...cube,...cube,...cube].map((bits,i)=>({episode:String(i>>2),bits,label:bits[0]}))
const p=rule(study,{held:['2']})
eq(p,'Validated',[[]]);eq(p,'Default',[[0],[1],[4],[5],[8],[9]])
eq(p,'Defeated',[[2],[3],[6],[7],[10],[11]])
const changed=rule(study.map((r,i)=>i>=8?{...r,label:1-r.label}:r),{held:['2']})
eq(changed,'Prediction',p('Prediction'));eq(changed,'Validated',[])
const near=rule([[1,1,1],[1,0,1],[1,1,0]].map((bits,i)=>({episode:'a',bits,label:Number(i!==1)})),{signed:false})
eq(near,'Near',[[1,1,1]]);eq(near,'Twin',[[1,0,1]])
eq(rule([{episode:'a',bits:[1,1],label:1},{episode:'b',bits:[0,0],label:0}]),'Near',[])
const scenes=[['a','a'],['a','b'],['b','b'],['b','a'],['red','red'],['red','blue']]
const rel=relations(scenes.map((parts,i)=>({episode:i<4?String(i):'blind',parts,label:Number(parts[0]===parts[1])})),['blind'])
eq(rel.proof,'Guard',[[0,1]]);eq(rel.proof,'Prediction',[[4,1],[5,0]])
const ab=symptoms([{expected:['A','B'],actual:['A','X']},{expected:[4,7],actual:[4,8]},{expected:[4,7],actual:[5,7]}])
eq(ab,'Analog',[[0,0],[0,1],[1,0],[1,1],[2,2]])
const moves=study.map(({episode,bits:[a,b]})=>({episode,bits:[a,b],label:a,before:[0,0],after:[a,a&b]}))
const model=action(moves,['2'])
eq(model.allowed,'Guard',[[0,1]])
eq(model.effects[1].change,'Guard',[[0,1],[1,1]])
eq(model.effects[1].outcomes.get(1),'True',[[3],[7],[11]])
eq(model.effects[1].change,'Discriminant',[[1,1]])
const changedHeld=action(moves.map((r,i)=>i>=8?{...r,after:[9,9]}:r),['2'])
assert(!changedHeld.effects[1].outcomes.has(9))
eq(model.trace,'Kept',[[2,1],[6,1],[10,1]])
eq(model.effects[1].change,'Neg',[[2],[6]])
const trials=study.slice(0,8).flatMap(({episode,bits})=>['normal','rescue'].map((method,i)=>({
  episode,bits,method,expected:[1,0],actual:[1,i^(bits[0]&bits[1])]})))
const questions=cube.map(bits=>({bits,episode:'new'}))
const select=rows=>procedures([['normal'],['rescue']],rows,questions)
const full=select(trials)
eq(full.verdict,'Selected',[[16,'normal'],[17,'normal'],[18,'normal'],[19,'rescue']])
eq(select(trials.slice(0,8)).verdict,'Abstain',[[11]])
eq(select([...trials,{...trials[6],actual:[1,0]}]).verdict,'Abstain',[[17],[18],[19],[20]])
const ties=procedures([['x','y']],['x','y'].map(method=>({...trials[0],method})),questions)
eq(ties.verdict,'Selected',[[2,'x'],[2,'y']])
console.log(JSON.stringify({tables,held:p('Prediction').length,actions:model.trace('Change').length,
  selected:full.verdict('Selected').length,relations:rel.proof('Prediction').length}))
