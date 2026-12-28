import {panel,fixture,commands} from './native-judge.mjs';
import {CriticalEpisode} from '../../src/gsa/critical-episode.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import {MethodMemory} from '../../src/gsa/method-memory.mjs';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const board=(rows,film,i)=>({rows,film,left:10-i,o:{frame_hash:hash(rows),observation_ref:'r'+i}});
export function run(create,first,s){
  const game=create(),steps=[];
  let b=board(game.frame,null,0);
  const start=game.position(),claims=[];
  for(let i=0;i<10;i++){
    const offer=s.suggest(b,commands,first);
    if(!offer)break;
    const {command,stage,transfer}=offer;
    const out=game.send(+command.at(-1));
    const next=board(out.frame,out.frames,i+1);
    const r=s.review(b,command,next,!!out.levelsCompleted);
    const after=game.position();
    if(['role-suspended','method-supported','attribution-suspended'].includes(r.status))claims.length=0;
    const actor=r.diagnosis?.actor?.centre??r.actor;
    if(actor)claims.push(equal(actor,start));
    if(r.centre)claims.push(equal(r.centre,after)&&equal(r.origin??r.centre,start));
    steps.push({command,stage,status:r.status,source:b.o.frame_hash,after,actor,centre:r.centre,
      ...(r.response?{response:r.response,probe:offer.response}:{}),
      ...(r.status.startsWith('attribution-')?{audit:r,offer}:{}),
      ...(r.status.startsWith('local-')?{local:r,offer}:{}),
      ...(offer.principle?{decision:offer.principle,displaced:offer.displaced,comparison:r.principleReview}:{}),
      learned:r.learned,...(r.recall?.matches.length?{recall:r.recall}:{}),
      ...(transfer?{transfer,observed:r.transfer,accurate:equal(transfer.prediction,after)&&equal(transfer.h.dest,steps.at(-1).after)
        &&equal(transfer.prediction,start)}:{})});
    b=next;
  }
  const uses=steps.filter(t=>t.transfer);
  return {start,steps,score:{actions:steps.length,correct:+(claims.length>0&&claims.every(Boolean)),
    wrong:+claims.includes(false),open:+!claims.length,tests:uses.length,
    confirmed:uses.filter(t=>t.observed.hit).length,falseSupport:uses.filter(t=>t.observed.hit&&!t.accurate).length,
    revised:uses.filter(t=>t.status==='method-supported').length}};
}
const write=(name,data)=>writeFileSync('docs/meta/'+name+'.json',JSON.stringify(data)+'\n');
const adapt=process.argv.includes('--adapt');
const train=process.argv.includes('--learn');
const held=process.argv.includes('--held');
if(train){
  const sources=[];
  for(const code of panel)for(let level=1;level<=5;level++){
    const create=await fixture(code,level-1);
    for(const first of commands){
      const memory=new MethodMemory();
      const trial=run(create,first,new MemoryEpisode(memory,false));
      sources.push({code,level,first,checkpoint:memory.checkpoint(),actions:trial.steps.length});
    }
  }
  write('M17',sources);
  const combined=bank(sources);
  console.log(sources.length,combined.checkpoint().records.length,combined.rules('no-source'));
}else if(process.argv.includes('--compare')){
  const sources=JSON.parse(readFileSync('docs/meta/M17.json'));
  const level=adapt?(held?7:6):held?6:5,rows=[];
  const m16=held||adapt?null:JSON.parse(readFileSync('docs/meta/M16.json'))[1].rows;
  const family=c=>c.startsWith('SS')?'SS':'HD';
  for(const code of panel){
    const create=await fixture(code,level-1);
    const eligible=sources.filter(r=>r.level<level&&r.code!==code);
    const outside=eligible.filter(r=>family(r.code)!==family(code));
    const all=bank(eligible).checkpoint(),distant=bank(outside).checkpoint();
    for(const first of commands){
      const cold=run(create,first,new CriticalEpisode());
      if(m16){
        const old=m16.find(t=>t.code===code&&t.first===first);
        for(const k of ['correct','wrong','open','actions'])assert.equal(cold.score[k],old.final[k]);
        assert.deepEqual(cold.steps.map(t=>t.command),old.steps.map(t=>t.command));
      }
      const row={code,level,first,cold};
      for(const [name,data] of Object.entries(adapt?{exact:distant,analogy:distant,transfer:all}:{transfer:all,distant})){
        const warm=run(create,first,new MemoryEpisode(new MethodMemory(data),true,name==='analogy'));
        assert.deepEqual(warm.start,cold.start);
        assert.equal(warm.steps[0].source,cold.steps[0].source);
        assert.equal(warm.steps[0].command,first);
        row[name]=warm;
        if(warm.score.correct!==cold.score.correct)console.log(name,code,first,warm.steps.map(t=>t.status).join('/'),warm.score.correct-cold.score.correct);
      }
      rows.push(row);
    }
  }
  const totals={};
  for(const k of Object.keys(rows[0]).filter(k=>rows[0][k].score)){
    const scores=rows.map(r=>r[k].score);
    totals[k]=Object.fromEntries(Object.keys(scores[0]).map(key=>[key,scores.reduce((n,r)=>n+r[key],0)]));
    totals[k].lost=rows.filter(r=>r.cold.score.correct&&!r[k].score.correct).length;
  }
  console.table(totals);
  write(adapt?(held?'M22':'M21'):held?'M19':'M18',{source:hash(sources),totals,rows});
}
export function bank(sources){
  const m=new MethodMemory();
  for(const s of sources)for(const r of s.checkpoint.records)m.record(r);
  return m;
}
