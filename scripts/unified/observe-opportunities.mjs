// A stream for online learning. Neither the set of teacher questions
// nor the order verdicts are read during enumeration or acquisition.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {catalogue} from './recipient-options.mjs';
import {equivalences} from '../../src/gsa/factors/refine-roles.mjs';
import {recentlyMoved} from '../../src/gsa/factors/credited-relations.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
function sequences(examples){
  let s=scan(examples[0].view),motion;
  const events=[];
  for(const [i,t]of examples.entries()){
    const next=examples[i+1],a=cmd(t),n=next&&scan(next.view);
    if(t.credit||!Number.isInteger(a.d)){
      events.push({i,credit:t.credit,restored:!t.credit});
    }else{
      assert(n);
      const menu=catalogue(s,a,n,t.menu,next.menu,motion);
      const records=menu.map(t=>t.record);
      const groups=equivalences(records);
      const options=groups.map(g=>[g.row,g.indices.length]);
      // Only now attach a receipt for the next command. The reader sees
      // it after making predictions for the whole menu.
      const b=cmd(next),label=menu.findIndex(t=>sameCommand(t.command,b));
      const issued=label<0?-1:groups.findIndex(t=>t.indices.includes(label));
      const reason=issued>=0?'known':!Number.isInteger(b.d)?'recovery':sameCommand(a,b)?'repeat':'missing';
      events.push({i,options,receipt:{issued,reason}});
    }
    motion=!n||t.credit?undefined:recentlyMoved(s,a,n,motion);
    s=n;
  }
  return events;
}
export function main(input,library,out,part,count){
  const p=read(evidence+'U511a-protocol.json');
  const {rows}=admitted(input),data=[],protocol=digest(p);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(out,row.code+'.json.gz');
    if(!existsSync(file)){
      assert(part>=0);
      const {examples,hash,digest:proof}=read(join(library,row.code+'.json.gz'));
      assert.equal(row.hash,hash);assert.equal(digest(examples),proof);
      save(file,{code:row.code,source:hash,protocol,events:sequences(examples)});
    }
    const d=read(file);
    assert.equal(d.source,row.hash);assert.equal(d.protocol,protocol);
    assert.equal(d.events.length,row.steps.length);
    data.push(d);
    console.log(i,d.events.length,d.events.filter(t=>t.receipt?.issued>=0).length);
  }
  if(part<0){
    const q=data.flatMap(t=>t.events),e=q.filter(t=>t.options);
    const summary={protocol,proof:digest(data),games:data.length,total:q.length,pairs:e.length,
      credits:q.filter(t=>t.credit).length,recoveries:q.filter(t=>t.restored).length,
      options:sum(e,t=>sum(t.options,v=>v[1])),groups:sum(e,t=>t.options.length),
      issued:Object.fromEntries([...Map.groupBy(e,t=>t.receipt.reason)].map(([k,v])=>[k,v.length]))};
    save(evidence+'U511b-streams.json.gz',{summary,data});console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,library,out,i,n]=process.argv.slice(2);
  main(input,library,out,Number(i),Number(n));
}
