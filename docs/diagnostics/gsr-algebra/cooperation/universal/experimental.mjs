// B87 et B91. Banc de validation. Les images de contrôle complètes ne
// sont consultées par le juge qu'après le choix du capteur et de la méthode.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {codes,learn} from './learn-worlds.mjs'
import {trajectories,fitOutside} from './motion-worlds.mjs'
import {sameImage} from '../../../../../src/sic/algebra/displacement.ts'
import {sensor} from '../exhaustivite/base/suite/capteurs-actifs.mjs'

const paths=Array.from({length:4},(_,i)=>Array(8).fill(i+1))
async function check(code){
  const {select}=await fitOutside(code)
  const records=await trajectories(code,paths)
  const r={code,records:records.length,eligible:0,disagreement:0,reads:0,isolated:0,outside:0,
    confirmed:0,rest:0,transfer:0,issued:0}
  for(const {scene:s,after} of records){
    if(!s)continue
    r.eligible++
    const stay=s.b,step=s.slide()?.frame,plain=s.slide(false)?.frame
    const {method}=select(s.exposure)
    const guess=method==='stay'?stay:method==='step'?step:undefined
    const probe=sensor([stay,step,plain])
    if(probe.hypotheses>1)r.disagreement++
    const chosen=probe.observe((x,y)=>after[y][x])
    assert(chosen.reads<=probe.cost)
    r.reads+=chosen.reads
    if(chosen.frame)r.isolated++
    if(guess)r.issued++
    if(guess&&sameImage(guess,after))r.transfer++
    if(sameImage(stay,after))r.rest++
    if(chosen.frame&&sameImage(chosen.frame,after))r.confirmed++
    else{
      assert(![stay,step,plain].some(f=>f&&sameImage(f,after)))
      r.outside++
    }
  }
  return r
}
const game=codes.DIM4()
const first=game.dispatch({type:'load',code:'DIM4',level:1})
assert.equal(first.gameCode,'DIM4')
assert.equal(first.level,1)
assert.equal(first.state,'NOT_FINISHED')
const report={start:{code:first.gameCode,level:first.level,actions:first.availableActionIds},
  prediction:learn('DIM4'),sensors:[]}
for(const code of ['DIM4','DIM3','HDLE','SS12'])report.sensors.push(await check(code))
assert(report.prediction.heldOut&&report.prediction.longer.heldOut)
assert(report.sensors[0].disagreement>0)
console.table(report.sensors)
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n')
