// Development only. These targets have already been opened in U695b.
// Reuse identical draws and source relations. New data cannot change either.
import {writeFileSync,existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {families,digest} from './pulse-draw.mjs';
import {revisions,contrasts,witnesses} from './pulse-subject.mjs';
import {attempt,archive,replay} from './pulse-attempt.mjs';
import {informedPair} from './pulse-limits.mjs';
import {restore} from './pulse-campaign.mjs';
import {pair,aggregate} from './pulse-metrics.mjs';

const dir='docs/unified/evidence';
const total=(list,k)=>list.reduce((a,x)=>a+x[k],0);
function key(s){
  const {pre,post}=s;
  if(pre.prior){
    delete pre.prior.total;delete pre.prior.branches;delete pre.prior.calls;
  }
  return digest([pre,post]);
}

export function runRevisions(names){
  const bank=archive();
  const plan=restore(dir,'draw'),src=restore(dir,'sources');
  const rows=[];
  let checked=0,replicated=0;
  for(const family of families){
    const base=restore(dir,family);
    for(const p of plan.pairs.filter(t=>t.family===family)){
      const {tables}=informedPair(p.worlds);
      for(const r of base.rows.filter(t=>t.label===p.label&&t.force==null)){
        const {label,compact,image,side}=r;
        const world={...p.worlds[side],compact},style=p.artwork[image],table=tables[side];
        const memory=src.rotations.find(t=>t.compact===compact&&t.target===family&&t.kind==='pooled').memory;
        const outputs={};
        const at=rows.length%names.length;
        for(const name of names.slice(at).concat(names.slice(0,at))){
          const result=attempt({world,style,name,memory,bank,table});
          checked+=replay(world,style,result,bank);
          result.semantic=digest(result.steps.map(t=>key({pre:bank.read(t.pre),post:t.post})));
          if(name==='transfer'){
            if(result.transcript!==r.outputs.transfer.transcript)throw Error('The frozen control drifted');
            replicated++;
          }
          outputs[name]=result;
        }
        rows.push({family,label,compact,side,image,outputs});
      }
    }
  }
  if(rows.length!==576||replicated!==576)throw Error('Incomplete development');
  return {seed:plan.seed,names,rows,checked,replicated,bank};
}

export function assessments(rows,names){
  return Object.fromEntries(names.map(name=>{
    const a=aggregate(rows,name);
    const cuts=total(rows.flatMap(t=>t.outputs[name].times).map(c=>({n:c.calls?.filter(v=>v.status==='budget').length??0})),'n');
    return [name,{...a,cuts,pair:pair(rows,'transfer',name),groups:Object.fromEntries(
      families.map(f=>[f,pair(rows.filter(t=>t.family===f),'transfer',name)]))}];
  }));
}

export function serialize(result,source,output){
  const {bank,rows,names,...info}=result;
  const summary=assessments(rows,names);
  const files={source,...info,names,summary,rows,dictionary:Object.fromEntries(bank.rows)};
  writeFileSync(output,gzipSync(JSON.stringify(files),{level:8}),{flag:'wx'});
  console.log('Archived',source,rows.length,info.checked);
  for(const [k,r]of Object.entries(summary))console.log(k,r.wins,r.steps,r.pair.gains,r.pair.losses,r.pair.changed,r.cuts);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const output=process.argv[2];
  if(!output||existsSync(output))throw Error('Supply a fresh destination');
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  if(git('status','--porcelain'))throw Error('Use a clean checkout');
  const source=git('rev-parse','HEAD');
  const collection=process.argv[3]==='witness'?witnesses:process.argv[3]==='contrast'?contrasts:revisions;
  const data=runRevisions(['transfer',...Object.keys(collection)]);
  if(git('rev-parse','HEAD')!==source)throw Error('Changed revision');
  serialize(data,source,output);
}
