import fs from 'node:fs';
import assert from 'node:assert/strict';
const prior=JSON.parse(fs.readFileSync(new URL('../delivery/site-387/counts.json',import.meta.url)));
const reviews=JSON.parse(fs.readFileSync(new URL('./verdicts.json',import.meta.url)));
const field=['reason','expectation','result'];
const total=[0,0,0], games=[];
const d=process.argv[2];
for(const old of prior.games){
 const r=JSON.parse(fs.readFileSync(d+'/'+old.game+'-ordinary.json'));
 assert.ok(r.verified&&r.c13Compared);
 const gains=reviews.filter(v=>r.game==='CGWL'&&v.previous.startsWith('Prewritten explanation · '));
 assert.deepEqual([r.gained,r.lost,r.composed,r.orange,r.absent],[gains.length,0,old.composed+gains.length,old.orange-gains.length,0]);
 for(const [i,c] of field.entries())total[i]+=r.counts[c][1];
 games.push({game:r.game,previous:old.scoreC13,composed:r.composed,orange:r.orange,gain:r.gained,byField:r.counts});
 if(r.game==='CGWL')console.log('Boards',JSON.stringify(r.transport?.map(t=>[t.action,t.images.length,t.links.length])));
}
for(const [i,k] of field.entries())assert.equal(total[i]+reviews.filter(x=>x.field===k&&x.previous.startsWith('Prewritten explanation · ')).length,prior.channels[k].orange);
const counts={sha:process.env.GITHUB_SHA,orange:total,composed:11664-total.reduce((a,b)=>a+b),games};
fs.writeFileSync(d+'/counts-c14.json',JSON.stringify(counts,null,2)+'\n');
console.log('C14',counts.sha,total,counts.composed);
