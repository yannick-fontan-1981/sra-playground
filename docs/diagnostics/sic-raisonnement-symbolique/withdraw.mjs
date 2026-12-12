// Only for counterfactuals in an isolated process. The native solver still
// generates every command from scratch and receives every public observation.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
const [cut,dir] = process.argv.slice(2);
const limits = {access:1,memory:2,'memory-l3':3,'ss11-frontier':4,'ss11-cont':3};
assert.ok(Object.hasOwn(limits,cut) && dir);
mkdirSync(dir,{recursive:true});
Object.assign(process.env, {SIC_STUDY_CONTINUITY:'1',SIC_STUDY_WORKERS:'1',SIC_STUDY_SOLVER:'sic'});
const hook=registerHooks({load(url,context,next){
  const out=next(url,context);
  if(url.endsWith('/observed-actor-composition.ts')){
    const replace=(anchor,tail)=>{
      const source=String(out.source);
      assert.equal(source.split(anchor).length,2);
      out.source=source.replace(anchor,anchor+tail);
    };
    if(cut==='memory'||cut==='memory-l3'){
      const scope=cut==='memory-l3'?'o.levels_completed===2':'true';
      replace('h.roles=Object.fromEntries(peers.map(([ink,role])=>[ink,structuredClone(role!)]));',
        `for(const role of Object.values(h.roles)){if(role.transpose && ${scope}){console.log("mask",role.transpose.reference.split(":epoch:").at(-1));delete role.transpose;}}`);
    }
    if(cut==='access')replace('function contactForMissingAccess(scene:Scene,h:History,pool:Offer[],remaining:number){','return;');
  }
  return out;
}});
process.argv=[process.argv[0],'scripts/compare-source100.mjs','.','.',join(dir,cut+'.jsonl'),'SS11','1',String(limits[cut]),'240'];
try {await import('../../../scripts/compare-source100.mjs');} finally {hook.deregister();}
