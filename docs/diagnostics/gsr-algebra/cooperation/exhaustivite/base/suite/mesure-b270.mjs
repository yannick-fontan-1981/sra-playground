// B270. Un processus par moteur et par paire. Aucun compteur dans le chemin mesuré.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {cpus} from 'node:os'
import {suites} from './charges-b270.mjs'
import {program as direct} from './strates.mjs'
import {program as height} from './hauteur.mjs'

const engines={direct,height}
const rounds=8,warmup=3,repeats=5
function measure(engine,round){
  const jobs=Object.entries(suites).map(([name,suite])=>{
    const prepared=suite.map(({layers,cases,options})=>({run:engines[engine](layers,options),cases}))
    return [name,()=>{
      let cuts=0
      for(const {run,cases} of prepared)for(const [input,budget] of cases)
        if(run(input,budget).interrupted)cuts++
      return cuts
    }]
  })
  const result={}
  for(let j=0;j<jobs.length;j++){
    const [name,run]=jobs[(round+j)%jobs.length]
    for(let i=0;i<warmup;i++)run()
    const start=performance.now()
    let cuts=0
    for(let i=0;i<repeats;i++)cuts+=run()
    result[name]=(performance.now()-start)/repeats
    assert.equal(cuts,name==='vm'?22*repeats:0)
  }
  return {...result,maxRSSMiB:process.resourceUsage().maxRSS/1024}
}

function quantile(xs,q){
  const ordered=xs.slice().sort((a,b)=>a-b)
  const t=(xs.length-1)*q,i=Math.floor(t)
  return ordered[i]+(t-i)*(ordered[Math.ceil(t)]-ordered[i])
}
export function summarize(samples){
  const summary={}
  for(const key of [...Object.keys(suites),'maxRSSMiB']){
    const a=samples.map(x=>x.direct[key]),b=samples.map(x=>x.height[key])
    assert([...a,...b].every(x=>Number.isFinite(x)&&x>0))
    const ratios=a.map((x,i)=>b[i]/x)
    summary[key]={direct:quantile(a,.5),height:quantile(b,.5),
      ratio:[.25,.5,.75].map(q=>quantile(ratios,q)),directLower:ratios.filter(x=>x>1).length}
  }
  return summary
}
function bench(){
  const samples=[]
  for(let i=0;i<rounds;i++){
    const pair={},names=Object.keys(engines)
    for(const name of i%2?names.reverse():names){
      pair[name]=JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),name,String(i)],
        {encoding:'utf8'}))
    }
    samples.push(pair)
  }
  return {node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0].model,
    rounds,warmup,repeats,samples,summary:summarize(samples)}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,engine,round]=process.argv
  console.log(JSON.stringify(engine?measure(engine,Number(round)):bench()))
}
