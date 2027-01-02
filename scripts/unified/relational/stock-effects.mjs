// Post hoc trace interpretation. This summary remains outside the learner.
import '../readiness/closed.mjs';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {mark} from './stock-draw.mjs';
import {check} from './stock-results.mjs';
const run=(s,c)=>s.includes(c);
const note=(s,p)=>run(s.crates,p)?'load':run(s.agents,p)?'actor':'open-site';
export function occupancy(data){
  const {manifest,rows,report:{raw,sibling}}=data;
  const get=(i,k)=>rows[manifest.tasks.findIndex(t=>t.i===i&&t.arm===k)].result.records.map(t=>t.event);
  const positive=[];
  for(const r of raw){
    const a=r.comparisons['live-eager'];
    if(a.delta<=0)continue;
    const {i}=r;
    const at=a.project;
    assert(at&&a.first&&at<a.first.at);
    const events=get(i,'eager'),base=get(i,'live'),passive=get(i,'inspect');
    const z=events[at-1].proof,u=base[at-1].proof;
    const lease=p=>p.attempts.find(x=>x.replacement)?.replacement;
    const need=lease(z),quote=lease(passive[at-1].proof);
    const m=u.attempts.find(x=>x.margin)?.margin;
    assert(m?.spare>0&&!m.due&&quote&&need);
    assert.deepEqual(need.plates,quote.plates);
    const p=need.plates[0],g=need.charges[0];
    const read=q=>q.proof.forecasts?.find(f=>f.change==='pooled-contact')?.from;
    assert.equal(mark(read(events[at-1])),mark(read(base[at-1])));
    const history=stream=>{
      const changes=[];
      for(const [j,e]of stream.entries()){
        if(j+1<at)continue;
        const s=read(e);if(!s)continue;
        const v=note(s,p);
        if(v!==changes.at(-1)?.occupant)changes.push({before:j+1,occupant:v});
      }
      const first=stream.findIndex(e=>read(e)?.bridges.includes(g))+1;
      return {changes,bridgeBefore:first||null,credit:!!stream.at(-1).review?.credit};
    };
    positive.push({i,at,first:a.first.at,spare:m.spare,
      checks:need.checks,risks:need.risks,near:need.near,base:history(base),alternative:history(events)});
  }
  const opposites=[];
  for(const t of sibling){
    const event=t.runs.live;
    if(!event)continue;
    const e=get(t.i,'live')[event.at-1];
    const f=e.proof.forecasts.find(v=>v.change==='pooled-contact');
    const receipt=e.review.reads.find(v=>v.relation==='mobility');
    assert(receipt&&receipt.status==='contradicted'&&!receipt.revision);
    assert.equal(receipt.prior,receipt.left);
    assert.equal(f.from.crates.length,receipt.actual.crates.length+1);
    assert.equal(f.from.bridges.length,receipt.actual.bridges.length);
    assert(f.ways.length&&f.ways.every(v=>v.state.bridges.length>receipt.actual.bridges.length));
    opposites.push({i:t.i,at:event.at,left:receipt.left,following:event.later});
  }
  return {positive,opposites};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U930b-stock.json.gz')));
  check(data);
  const {positive,opposites}=occupancy(data);
  console.log(JSON.stringify(positive),opposites.length,opposites.reduce((n,t)=>n+t.following,0));
}
