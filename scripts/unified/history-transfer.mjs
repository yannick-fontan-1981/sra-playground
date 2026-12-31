// A sealed draw contains all source evidence before the first
// evaluation. Reruns and reconstructing the journal use that draw.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {save,read} from './indicator-transfer.mjs';
import {fingerprint} from './indicator-study.mjs';
import {exercise} from './history-study.mjs';
import {stable} from './history-choice.mjs';
import {lanes,laws,kind,settings,memories,budget,minimum,draw} from './history-population.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
function checkedHead(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  return git('rev-parse','HEAD');
}
export function lock(dir,seed=randomBytes(16).toString('hex')){
  assert.match(seed,/^[0-9a-f]{32}$/);
  mkdirSync(dir);
  const sha=checkedHead(),bank=memories();
  const prior={sha,seed,bank,settings:fingerprint(settings(bank))};
  save(dir+'/inputs.json',prior);
  save(dir+'/draw.json.gz',{...prior,worlds:draw(seed)});
}

function summary(trial){
  const {log,...run}=trial;
  let committed=0,correct=0,silent=0,revised=0,exhausted=0,conflict=0,unknown=0;
  let firstWrong,eliminated;
  for(const {before:b,after:a}of log){
    if(!b.command)continue;
    const p=b.application?.prediction;
    const h=a.reply.history;
    if(h?.selection?.after<h?.selection?.before)revised++;
    if(h?.selection?.uncovered){exhausted++;eliminated??=b.at}
    if(h?.conflict)conflict++;
    const effect=a.credit?1:h?.effect;
    if(effect===0)silent++;
    if(p==null||effect==null)unknown++;
    else{
      committed++;
      if(p===effect)correct++;
      else firstWrong??=b.at;
    }
  }
  return {...run,committed,correct,silent,revised,exhausted,conflict,unknown,firstWrong,eliminated};
}
function compare(row){
  for(const [x,y]of [['directA','a'],['directB','b']]){
    for(const k of ['commands','roles','credit','spent','memory','conflict','correct','committed'])
      assert.deepEqual(row.arms[x][k],row.arms[y][k]);
  }
}
export function evaluate(world,options){
  const rows=[],keys=Object.keys(options),witnesses=new Map();
  for(const lane of lanes)for(const law of laws){
    const left=budget(world.d,lane),arms={};
    // Alternate billing order across laws. No option receives these indices.
    const first=rows.length%keys.length;
    for(const name of [...keys.slice(first),...keys.slice(0,first)]){
      const t=exercise(world.m,law.split('/'),left,options[name],true);
      assert.equal(t.log[0].before.visible,world.visible);
      const prev=[];
      for(const {before:b,after:a}of t.log){
        const key=fingerprint([name,b.remaining,prev,b.visible]);
        if(witnesses.has(key))assert.equal(b.command&&fingerprint(b.command),witnesses.get(key));
        witnesses.set(key,b.command&&fingerprint(b.command));
        if(b.command)prev.push([b.command,a.visible]);
      }
      assert(!t.credit||t.commands.length>=minimum(world.d,law));
      arms[name]=summary(t);
    }
    const row={law,lane,feasible:minimum(world.d,law)<=left,kind:kind(law),arms};
    compare(row);
    rows.push(row);
  }
  return rows;
}

export function worker(dir,i,n){
  const data=read(dir+'/draw.json.gz');
  assert.equal(checkedHead(),data.sha);
  assert(i>=0&&i<n&&Number.isInteger(n)&&Number.isInteger(i));
  const options=settings(data.bank);
  assert.equal(fingerprint(options),data.settings);
  for(const [j,w]of data.worlds.entries())if(j%n===i){
    const rows=evaluate(w,options);
    save(dir+'/part-'+j+'.json.gz',{key:fingerprint([w,data.settings]),rows});
    console.log(j,rows.length);
  }
}

export function collect(dir,path){
  const data=read(dir+'/draw.json.gz');
  assert.equal(data.sha,checkedHead());
  const results=data.worlds.map((w,j)=>{
    const part=read(dir+'/part-'+j+'.json.gz');
    assert.equal(part.key,fingerprint([w,data.settings]));
    return {id:w.id,rows:part.rows};
  });
  const bundle={...data,results};
  console.log(JSON.stringify(verify(bundle)));
  save(path,bundle);
}

export function verify(data){
  assert.deepEqual(memories(),data.bank);
  const options=settings(data.bank);
  assert.equal(data.settings,fingerprint(options));
  assert.deepEqual(draw(data.seed),data.worlds);
  assert.deepEqual(data.results.map(t=>t.id),data.worlds.map(w=>w.id));
  let n=0,steps=0,peak=0,cuts=0;
  for(const [i,w]of data.worlds.entries()){
    const {rows}=data.results[i];
    assert.deepEqual(rows.map(t=>[t.lane,t.law]),lanes.flatMap(l=>laws.map(w=>[l,w])));
    for(const row of rows){
      compare(row);
      assert.equal(kind(row.law),row.kind);
      const limit=budget(w.d,row.lane);
      assert.equal(minimum(w.d,row.law)<=limit,row.feasible);
      assert.deepEqual(Object.keys(row.arms).sort(),Object.keys(options).sort());
      for(const t of Object.values(row.arms)){
        assert(t.peak<=32&&t.budget===limit&&t.commands.length<=limit);
        assert(!t.credit||row.feasible);
        assert.equal(t.committed+t.unknown,t.commands.length);
        assert(t.correct<=t.committed);
        n++;steps+=t.commands.length;peak=Math.max(peak,t.peak);cuts+=t.cuts;
      }
    }
  }
  return {n,steps,peak,cuts};
}
export function inspect(data,id,lane,law,arm){
  const w=data.worlds.find(t=>t.id===id);
  const row=data.results.find(t=>t.id===id).rows.find(t=>t.lane===lane&&t.law===law);
  const t=exercise(w.m,law.split('/'),budget(w.d,lane),settings(data.bank)[arm],true);
  assert.deepEqual(JSON.parse(JSON.stringify(stable(summary(t)))),stable(row.arms[arm]));
  return t;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,dir,...args]=process.argv.slice(2);
  if(op==='lock')lock(dir,args[0]);
  else if(op==='worker')worker(dir,Number(args[0]),Number(args[1]));
  else if(op==='collect')collect(dir,args[0]);
  else if(op==='check')console.log(verify(read(dir)));
  else{
    assert.equal(op,'trace');
    console.log(JSON.stringify(inspect(read(dir),...args)));
  }
}
