// Preregistered synthetic experiment only. Freeze before generating the
// first draw. A worker handles whole worlds, never a subset of arms.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {machine} from './indicator-world.mjs';
import {drawPopulation,sources,families} from './indicator-population.mjs';
import {fingerprint,calibrate,play,pair,variants} from './indicator-study.mjs';
import {possible} from './indicator-limits.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
export const save=(name,value)=>{
  const temp=name+'.'+process.pid+'.tmp';
  const data=JSON.stringify(value)+'\n';
  writeFileSync(temp,name.endsWith('.gz')?gzipSync(data,{level:6}):data);
  renameSync(temp,name);
};
export const read=name=>JSON.parse(name.endsWith('.gz')?gunzipSync(readFileSync(name)):readFileSync(name,'utf8'));
function calibration(family,polarity){
  const t=sources(family).map(m=>pair({...m,polarity})),reference=calibrate(t,{},true);
  const direct=calibrate(t,{direct:true},true);
  const withdrawal=calibrate(t,{withdraw:['reasoning.induction.threshold']});
  assert(!withdrawal.fit.memory);
  assert.deepEqual(reference.fit.memory,direct.fit.memory);
  assert(reference.fit.memory);
  const records=reference.runs.map(group=>group.map(({commands,samples,spent,calls,log})=>({
    commands,samples,spent,calls,log
  })));
  return {family,polarity,reference:reference.fit,direct:direct.fit,withdrawal:withdrawal.fit,records};
}

export function lanes(world){
  const {early,late}=world.limit;
  return [
    {name:'tight',budget:early,silent:false},
    {name:'short',budget:early-1,silent:false},
    {name:'hidden',budget:early,silent:true},
    {name:'patient',budget:late,silent:true},
    {name:'repair',budget:late+Math.max(...world.limit.solo)+2,silent:false}
  ].map(t=>({...t,ceiling:possible(world.limit,t.budget,t.silent)}));
}

export function lock(directory,manual){
  const changes=git('status','--porcelain','--','src/gsa','scripts/unified');
  assert.equal(changes,'','use an isolated committed checkout');
  const sha=git('rev-parse','HEAD');
  mkdirSync(directory);
  // Write the seed before any acquisition, solvability calculation or evaluation.
  const seed=manual??randomBytes(16).toString('hex');
  save(directory+'/seed.json',{sha,seed});
  const sources=families.flatMap(f=>[1,-1].map(p=>calibration(f,p)));
  const population=drawPopulation(seed);
  save(directory+'/frozen.json.gz',{sha,seed,sources,population});
  console.log('Frozen',sha,population.length,fingerprint(population));
}

function uniform(m,key){
  const game=machine(m),commands=[];
  let t=game.show();
  while(t.remaining){
    const u=parseInt(fingerprint([key,commands.length]).slice(0,3),16);
    const action={d:6,p:[u%64,Math.floor(u/64)]};
    commands.push(action);t=game.send(action);
  }
  return {commands,credit:t.credit};
}

const micro=ms=>Math.round(ms*1000);
export function compact(result){
  const {commands,credit,samples,peak,cuts,spent,changes,retracted,observation,law,
    decision,lack,calls,log,timings}=result;
  const failed=log.findIndex(t=>t.after?.response?.lack);
  const gestures=log.flatMap(t=>t.after?.response?[t.after.response]:[]);
  const moved=gestures.filter(t=>t.motion||t.removed).length;
  const exact=log.filter(t=>t.before.offer.restored?.exact).length;
  const changed=log.filter(t=>t.after?.response?.change?.repair).length;
  const stamps=timings.map(t=>[micro(t.total),micro(t.total-t.sensors),micro(t.total-t.sensors-t.search)]);
  return {commands,credit,samples,peak,cuts,spent,changes,retracted,observation,law,
    decision,lack,calls,failed,moved,exact,changed,stamps,witness:fingerprint(log)};
}

export function settings(bundle,world,p){
  const t=bundle.sources.find(t=>t.family===world.family&&t.polarity===p);
  const memory=t.reference.memory;
  const list=variants(memory);
  // A balanced, frozen permutation of source messages. It is built from
  // structure indices only, including both possible causes on each draw.
  const reverse=world.m.serial%2===0;
  return {...list,direct:{direct:true,memory:t.direct.memory},shuffle:reverse?list.reverse:list.use,
    blindFast:{noProtection:true},noPanel:{memory,noRemote:true}};
}

export function caseAt(world,lane,polarity,cause){
  return {...world.m,polarity,cause,budget:lane.budget,silent:lane.silent};
}
export function evaluate(bundle,world){
  const records=[];
  for(const p of [1,-1]){
    const all=settings(bundle,world,p);
    for(const lane of lanes(world))for(const cause of [0,1]){
      const m=caseAt(world,lane,p,cause);
      const order=Object.keys(all).sort((a,b)=>fingerprint([bundle.seed,world.id,lane.name,cause,p,a])
        .localeCompare(fingerprint([bundle.seed,world.id,lane.name,cause,p,b])));
      const arms={};
      for(const arm of order){
        const result=play(m,all[arm],true);
        arms[arm]=compact(result);
      }
      arms.random=uniform(m,[bundle.seed,world.id,lane.name]);
      assert.deepEqual(arms.use.commands,arms.direct.commands);
      assert.deepEqual(arms.use.samples,arms.direct.samples);
      assert.deepEqual(arms.passive.commands,arms.cold.commands);
      for(const key of ['use','cold','cancel','reverse','direct','pooled','passive','absolute','rise','fall']){
        assert.deepEqual(arms[key].commands[0],arms.use.commands[0]);
      }
      records.push({p,cause,lane:lane.name,arms});
    }
  }
  for(const lane of lanes(world))for(const p of [1,-1]){
    const twins=records.filter(t=>t.p===p&&t.lane===lane.name);
    for(const arm of Object.keys(twins[0].arms)){
      const [a,b]=twins.map(t=>t.arms[arm]);
      assert(Number(a.credit)+Number(b.credit)<=lane.ceiling);
      if(lane.silent){
        const n=Math.min(a.commands.length,b.commands.length);
        assert.deepEqual(a.commands.slice(0,n),b.commands.slice(0,n));
      }else if(a.observation){
        assert.equal(a.observation.step,b.observation.step);
        const n=a.observation.step;
        assert.deepEqual(a.commands.slice(0,n),b.commands.slice(0,n));
      }
    }
  }
  return records;
}

export function execute(directory,i,n){
  const data=read(directory+'/frozen.json.gz');
  assert.equal(git('rev-parse','HEAD'),data.sha);
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  assert(Number.isInteger(i)&&Number.isInteger(n)&&i>=0&&i<n);
  const ids=[];
  for(const [j,world]of data.population.entries()){
    if(j%n!==i)continue;
    const rows=evaluate(data,world);
    save(directory+'/'+world.id+'.json.gz',{id:world.id,sha:data.sha,signature:world.signature,rows});
    ids.push(world.id);
    // Progress only. Keep every decision and verdict sealed until all
    // arms on all structures have finished.
    console.log('Finished',ids.length,'structures');
  }
}
export function collect(directory,file){
  const data=read(directory+'/frozen.json.gz');
  const results=data.population.map(w=>{
    const t=read(directory+'/'+w.id+'.json.gz');
    assert.equal(t.sha,data.sha);
    assert.equal(t.id,w.id);
    assert.equal(t.signature,w.signature);
    assert.equal(t.rows.length,20);
    return t.rows;
  });
  save(file,{...data,results});
  console.log('Complete',results.length);
}
export function reproduce(file,id,name,p,cause,arm){
  const data=read(file);
  const i=data.population.findIndex(t=>t.id===id),w=data.population[i];
  const lane=lanes(w).find(t=>t.name===name);
  const m=caseAt(w,lane,p,cause);
  const row=data.results[i].find(t=>t.p===p&&t.cause===cause&&t.lane===name).arms[arm];
  if(arm==='random'){
    assert.deepEqual(uniform(m,[data.seed,id,name]),row);return row;
  }
  const result=play(m,settings(data,w,p)[arm],true);
  const omit=({stamps,...t})=>t;
  assert.deepEqual(omit(JSON.parse(JSON.stringify(compact(result)))),omit(row));
  return result.log;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,path,a,b,c,d,e]=process.argv.slice(2);
  if(op==='lock')lock(path,a);
  else if(op==='worker')execute(path,Number(a),Number(b));
  else if(op==='collect')collect(path,a);
  else if(op==='show')console.log(JSON.stringify(reproduce(path,a,b,Number(c),Number(d),e),null,2));
  else throw Error('lock, worker, collect or show');
}
