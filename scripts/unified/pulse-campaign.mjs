import {execFileSync} from 'node:child_process';
import {existsSync,writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync,gunzipSync} from 'node:zlib';
import {arms} from './pulse-subject.mjs';
import {draw,families,channels,digest} from './pulse-draw.mjs';
import {prepare} from './pulse-sources.mjs';
import {attempt,replay,archive} from './pulse-attempt.mjs';
import {informedPair} from './pulse-limits.mjs';

const filename=(dir,key)=>join(dir,'U695b-'+key+'.json.gz');
export function restore(dir,key){
  const data=JSON.parse(gunzipSync(readFileSync(filename(dir,key))));
  if(!data.dictionary)return data;
  const bank=archive();
  for(const [k,value]of Object.entries(data.dictionary))bank.rows.set(k,value);
  delete data.dictionary;
  return {...data,bank};
}

function save(dir,key,value){
  const {bank,...record}=value;
  if(bank)record.dictionary=Object.fromEntries(bank.rows);
  writeFileSync(filename(dir,key),gzipSync(JSON.stringify(record),{level:8}),{flag:'wx'});
}

const forced=Object.freeze(['transfer','cold','direct','boundOnly','single','noChallenge','fixed']);
const canonical=(r,bank)=>digest(r.steps.map(({pre,post})=>{
  const a=bank.read(pre);
  if(a.prior){
    delete a.prior.total;
    delete a.prior.calls;
    delete a.prior.branches;
  }
  return [a,post];
}));

function target(blueprint,rotations,family){
  const bank=archive(),rows=[],oracles=[];
  let replayed=0;
  for(const item of blueprint.pairs.filter(t=>t.family===family)){
    const {label,category,worlds,artwork}=item;
    const {tables,full,public:joint}=informedPair(worlds);
    oracles.push({label,category,full,joint});
    for(const compact of channels)for(const [image,style]of artwork.entries()){
      const memory=kind=>rotations.find(t=>t.compact===compact&&t.target===family&&t.kind===kind).memory;
      const seed=[blueprint.seed,family,label,compact,image];
      for(const [side,model]of worlds.entries()){
        const world={...model,compact};
        const play=(choices,force)=>{
          const outputs={};
          // Balance the first and last places without communicating
          // execution order or world attributes to a reader.
          const off=parseInt(digest([seed,side]).slice(0,8),16)%choices.length;
          const order=choices.slice(off).concat(choices.slice(0,off));
          for(const name of order){
            const result=attempt({world,style,name,memory:memory(name==='single'?'single':'pooled'),
              bank,table:tables[side],force,random:seed});
            replayed+=replay(world,style,result,bank);
            outputs[name]=result;
          }
          const directMatch=canonical(outputs.direct,bank)===canonical(outputs.transfer,bank);
          const passiveMatch=force!=null||outputs.gap.trajectory===outputs.observe.trajectory;
          rows.push({label,category,side,compact,image,force,order,outputs,directMatch,passiveMatch});
        };
        play(Object.keys(arms));
        if(family==='record'&&category==='maintain')play(forced,0);
      }
    }
  }
  return {family,rows,oracles,replayed,bank};
}

function current(){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  if(git('status','--porcelain','--untracked-files=all'))throw Error('Use a clean checkout');
  return git('rev-parse','HEAD');
}

function run(dir){
  if(!dir||existsSync(dir))throw Error('Supply a fresh output directory outside this checkout');
  const seed=current(),blueprint=draw(seed);
  mkdirSync(dir,{recursive:true});
  save(dir,'draw',blueprint);
  const sources=prepare(blueprint);
  save(dir,'sources',sources);
  const results={seed,blueprint:digest(blueprint),rotations:digest(sources.rotations),completed:[]};
  // No score or trace is emitted while the four held-out rotations run.
  for(const family of families){
    const data=target(blueprint,sources.rotations,family);
    save(dir,family,data);
    results.completed.push(family);
  }
  if(current()!==seed)throw Error('Changed revision');
  save(dir,'closed',results);
  console.log('All rotations closed',seed);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run(process.argv[2]);
