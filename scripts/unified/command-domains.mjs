// Separate the availability of an effect, its discovery and the point
// at which the model is justified in using it. Historical samples are
// development inputs. An additional sample uses a subsequent source seed.
import {evaluate,generate,summary,readings} from './latent-commands.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const current=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const previous=readings.active;
const scope={...previous,scopeEffect:true};
const rank={...previous,allocateControls:true};
const joint={...rank,...scope};
const distributed={...joint,sharePlaces:true};
const adaptive={...distributed,reviseControls:true};
export const arms={
  previous,scope,rank,joint,
  cut:{...joint,cutControls:true},large:{...joint,byExtent:true},
  distributed,adaptive,
  seen:{...adaptive,instanceOnly:true},
  noThreshold:{...adaptive,withdraw:['reasoning.induction.threshold']},
  noEstimate:{...adaptive,withdraw:['reasoning.evidence.binary']},
  simpleAdaptive:{...adaptive,cutControls:true},
  direct:{...adaptive,direct:true}
};

export function contrast(world,small,plain){
  assert(world.click);
  const palette=[...world.palette,13,14,15];
  return {...world,palette,contrast:{small,plain}};
}

function experiment(worlds,conditions=arms){
  const names=Object.keys(conditions),rows=[];
  let high=0;
  for(const [i,world] of worlds.entries()){
    const arms={};
    for(const [j] of names.entries()){
      const name=names[(i+j)%names.length];
      arms[name]=evaluate(world,conditions[name]);
    }
    const {adaptive:a,direct:b}=arms;
    for(const id of ['word','images','trace','credit','budget','loss'])assert.deepEqual(a[id],b[id]);
    high=Math.max(high,...Object.values(arms).map(t=>t.branches));
    rows.push({world,arms});
  }
  const stats=Object.fromEntries(names.map(k=>[k,summary(rows,k)]));
  return {rows,stats,high};
}

export function comparison(mode,seed){
  if(mode==='open'){
    const archived=JSON.parse(gunzipSync(readFileSync(new URL(
      '../../docs/unified/evidence/U684b-effects.json.gz',import.meta.url))));
    const results=experiment(archived.rows.map(t=>t.world));
    for(const [i,t] of results.rows.entries()){
      const old=archived.rows[i].arms.active;
      assert.equal(t.arms.previous.word,old.word);
      assert.equal(t.arms.previous.credit,old.credit);
    }
    const example=results.rows[47].world;
    return {...results,witness:evaluate(example,adaptive,true)};
  }
  const pairs=mode==='trial'?4:48;
  const inputs=[];
  for(let i=0;i<pairs;i++){
    const id=i%6+6+12*Math.floor(i/6);
    const world=generate((seed+Math.imul(i+1,0x9e3779b9))>>>0,id);
    for(const small of [false,true])for(const plain of [false,true])
      inputs.push(contrast(world,small,plain));
  }
  const selected=['previous','cut','large','joint','distributed','adaptive','noEstimate','simpleAdaptive','direct'];
  return experiment(inputs,Object.fromEntries(selected.map(k=>[k,arms[k]])));
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const source=current(),[mode,file]=process.argv.slice(2);
  assert(['open','trial','reserve'].includes(mode));
  if(mode==='reserve')assert.equal(source,process.argv[4]);
  const seed=mode==='reserve'?parseInt(source.slice(0,8),16):493;
  const result=comparison(mode,seed);
  const data={source,mode,node:process.version,seed,peakKiB:process.resourceUsage().maxRSS,
    arms:Object.fromEntries(Object.keys(result.stats).map(k=>[k,arms[k]])),...result};
  if(file)writeFileSync(file,gzipSync(JSON.stringify(data)),{flag:'wx'});
  for(const [k,r] of Object.entries(data.stats))
    console.log(k,r.wins,r.gestures,r.lostToChoice,r.stoppedWithKnownRoute,r.probes,r.nodes,r.edges);
}
