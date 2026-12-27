// Exhaustive public test over a finite movement alphabet up to the
// credited horizon. Each word starts with a fresh replay from level one.
// An early terminal or unavailable choice invalidates this fixed domain.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {folder,games,hash,loadTape,command} from './oracle-archive.mjs';
import {pixels} from './interventions.mjs';
import {seeds} from './public-lessons.mjs';

const input=folder+'bounded-words.json',file=evidence+'U176f-words.json.gz';
const packet=b=>[hash(pixels(b)),b.level,b.levelsCompleted,b.state,b.availableActionIds];
function words(alphabet,n){
  assert(Number.isInteger(n)&&n>0&&alphabet.length**n<=4096);
  assert(alphabet.length>1&&new Set(alphabet).size===alphabet.length);
  assert(alphabet.every(k=>Number.isInteger(k)&&k>0&&k<6));
  let list=[''];
  for(let t=0;t<n;t++)list=list.flatMap(s=>alphabet.map(x=>s+x));
  return list;
}

async function run(code,route){
  const e=dispatcher(seeds.get(code));
  try{
    let b=await e.send({type:'load',code,level:1});
    const frames=[packet(b)];
    for(const a of route){
      assert.equal(b.state,'NOT_FINISHED');
      assert(b.availableActionIds.includes(a));
      b=await e.send({type:'action',actionId:a});
      frames.push(packet(b));
    }
    return frames;
  }finally{e.close()}
}

async function capture(design,dir){
  const {code,alphabet,levels}=design;
  const tape=loadTape(dir,code),runs=[];
  for(const [i,{width}]of levels.entries()){
    const route=tape.slice(0,i).flatMap(t=>t.steps.map(command));
    const base=tape[i].steps.map(command);
    assert(tape[i].won&&base.length===width);
    const expected=tape.slice(0,i+1).flatMap(t=>t.steps.map(t=>hash(t.grid)));
    const outcomes={};
    for(const word of words(alphabet,width)){
      const frames=await run(code,[...route,...Array.from(word,Number)]);
      if(word===base.join(''))assert.deepEqual(frames.slice(0,-1).map(a=>a[0]),expected);
      outcomes[word]=frames;
    }
    runs.push({route,base,outcomes});
    console.log(i+1,Object.keys(outcomes).length);
  }
  return runs;
}

export function assess(design,runs){
  const {code,alphabet,levels}=design;
  assert.equal(runs.length,levels.length);
  let route=[];
  const rows=runs.map(({route:prior,base,outcomes},i)=>{
    const {width,expected}=levels[i];
    const domain=words(alphabet,width);
    assert.deepEqual(Object.keys(outcomes).sort(),domain.slice().sort());
    assert.deepEqual(prior,route);
    assert(domain.includes(base.join('')));
    const common=new Map(),wins=[],images=new Set(),prefix=route.length;
    for(const word of domain){
      const frames=outcomes[word];
      assert.equal(frames.length,prefix+width+1);
      assert.equal(frames[0][2],0);
      for(const [j,k]of [...prior,...Array.from(word,Number)].entries()){
        const pkt=frames[j];
        assert.equal(pkt[3],'NOT_FINISHED');
        assert(pkt[4].includes(k));
        if(j<prefix)continue;
        assert.equal(pkt[1],i+1);
        assert.equal(pkt[2],i);
        assert.deepEqual(pkt[4].filter(x=>x!==7).sort(),[...alphabet].sort());
      }
      const head=frames.slice(0,prefix+1);
      if(i)assert.deepEqual(head,runs[i-1].outcomes[runs[i-1].base.join('')]);
      for(let j=0;j<=width;j++){
        const id=word.slice(0,j);
        const seen=j?frames[prefix+j]:head;
        if(common.has(id))assert.deepEqual(seen,common.get(id));
        else common.set(id,seen);
      }
      assert([i,i+1].includes(frames.at(-1)[2]));
      if(frames.at(-1)[2]===i+1){
        wins.push(word);
        images.add(digest(frames.slice(prefix).map(x=>x[0])));
      }
    }
    assert(wins.includes(base.join('')));
    const falsePositive=expected.filter(w=>!wins.includes(w)),unexpected=wins.filter(w=>!expected.includes(w));
    route=route.concat(base);
    return {level:i+1,width,trials:domain.length,gestures:domain.length*(prefix+width),
      wins,visual:images.size,falsePositive,unexpected};
  });
  return {source:digest(design),trace:games[code].traceSHA256,seed:seeds.get(code),runs,rows,
    totals:{trials:sum(rows,t=>t.trials),gestures:sum(rows,t=>t.gestures),wins:sum(rows,t=>t.wins.length),
      errors:sum(rows,t=>t.falsePositive.length+t.unexpected.length)}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const design=read(input),kept=mode==='--check'?read(file):null;
  const value=assess(design,dir?await capture(design,dir):kept.runs);
  if(kept)assert.equal(digest(value),digest(kept));
  else save(file,value);
  console.log(value.rows.map(t=>[t.level,t.wins,t.visual]),value.totals);
}
