/** Refine the material interface at each already archived junction. No level is executed. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const [output] = process.argv.slice(2);
assert.ok(output);
const root=new URL('../',import.meta.url);
const source='docs/diagnostics/sic-plan-arbitration/cycle-30-matrice-sources-ss10-ss25.json';
const raw=await readFile(new URL(source,root));
const {levels}=JSON.parse(raw);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const hash=value=>digest(JSON.stringify(value));
const materials=['stones','supports','monsters','mirrors'];
const positions=(stage,kind)=>stage[kind].map(entry=>JSON.stringify(kind==='mirrors'?entry.at:entry));
const difference=(left,right)=>left.filter(site=>!right.includes(site));
const summary={levels:0,adjacent:0,stoneToStone:0,stoneToStoneSingleMove:0,stoneJointOverlap:0,
  stoneJointOverlapSingleMove:0,stoneJointDisjointSingleMove:0,stoneUniqueAtAllThree:0};
const rows=[];
for(const level of levels){
  const {game,level:number}=level;
  const resourcePath='experiments/sinking-star-'+game.toLowerCase()+'/reference/level'+number+'-design.json';
  const {spec,actions,stages}=JSON.parse(await readFile(new URL(resourcePath,root)));
  assert.equal(hash(spec),level.sourceSpecSha256);
  assert.equal(hash(actions),level.witnessSha256);
  assert.equal(stages.length,level.checkpoints.length);
  summary.levels++;
  const junctions=[];
  for(let slot=1;slot<stages.length-1;slot++){
    summary.adjacent++;
    const [first,center,last]=stages.slice(slot-1,slot+2);
    const row={afterCheckpoint:slot,materials:{}};
    for(const kind of materials){
      const pre=positions(first,kind), relay=positions(center,kind), post=positions(last,kind);
      const added=difference(relay,pre), removed=difference(pre,relay);
      const addedLater=difference(post,relay), removedLater=difference(relay,post);
      if(!(added.length||removed.length)||!(addedLater.length||removedLater.length))continue;
      const overlap=added.filter(site=>removedLater.includes(site)).length;
      const singleMove=[added.length,removed.length,addedLater.length,removedLater.length].every(count=>count===1);
      const uniquePopulation=pre.length===1&&relay.length===1&&post.length===1;
      const prior=level.checkpoints[slot].resources[kind], following=level.checkpoints[slot+1].resources[kind];
      assert.deepEqual([added.length,removed.length,addedLater.length,removedLater.length],
        [prior.appeared,prior.disappeared,following.appeared,following.disappeared]);
      row.materials[kind]={overlap,singleMove,uniquePopulation};
      if(kind==='stones'){
        summary.stoneToStone++;
        if(overlap)summary.stoneJointOverlap++;
        if(singleMove){
          summary.stoneToStoneSingleMove++;
          if(overlap)summary.stoneJointOverlapSingleMove++;
          else summary.stoneJointDisjointSingleMove++;
          if(uniquePopulation)summary.stoneUniqueAtAllThree++;
        }
      }
    }
    if(Object.keys(row.materials).length)junctions.push(row);
  }
  rows.push({game,level:number,adjacent:Math.max(0,stages.length-2),junctions});
}
assert.equal(summary.levels,128);
assert.equal(summary.adjacent,831);
await writeFile(output,JSON.stringify({
  summary,source,sourceSha256:digest(raw),scope:'endpoint_occupancy_at_the_shared_archived_checkpoint',rows,
},null,2)+'\n');
console.log(JSON.stringify(summary));
