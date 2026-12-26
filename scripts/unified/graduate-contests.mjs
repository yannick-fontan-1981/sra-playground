// Validate the factual choice, then ask what each other visible
// address would do. Only the native rival chooses an actual reply.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Occupation} from '../../src/gsa/factors/occupation.mjs';
import {ground,opportunities,continuations} from '../../src/gsa/factors/contests.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {reviewCase,archive} from './graduate-archive.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
const view=t=>scan(decode(t.frame,t.w));
async function options(b,i,p,o,opening){
  const {g,board,rule,proposal}=p;
  const paths=ground(g,rule.forms,proposal.stretch);
  const stacks=opportunities(g,proposal.gravity);
  const alternatives=[];
  for(const line of stacks){
    const site=line.find(q=>!board[q]);
    if(site==null)continue;
    const follow=continuations(board,paths,stacks,site,rule.reply);
    const cell=g.items[site],command=click(cell.p);
    let v=await b.call(command);
    const credited=v.levelsCompleted>opening.levelsCompleted;
    const test={...p,cell,proof:{...p.proof,follow}};
    const observed=credited?undefined:o.effect(test,scan(v.frame));
    const row={site,p:cell.p,follow,credited,observed,signature:signature(v),
      repeated:signature(v)===b.expected(i+1),unchanged:signature(v)===b.expected(i)};
    const continuation=observed?.continuation?.[0];
    if(continuation!=null){
      const u=await b.call(click(g.items[continuation].p));
      row.next={site:continuation,credited:u.levelsCompleted>v.levelsCompleted,signature:signature(u)};
      await b.prefix(i);
      row.restoration='prefix';
    }else{
      row.restoration=(await b.restore(i,v,credited,false)).restoration;
    }
    const alternate=line.find(t=>t!==site&&t===line.at(-1));
    if(alternate!=null){
      const w=await b.call(click(g.items[alternate].p));
      row.sameColumn={site:alternate,equal:signature(w)===row.signature,
        restoration:(await b.restore(i,w,w.levelsCompleted>opening.levelsCompleted,false)).restoration};
    }
    alternatives.push(row);
  }
  return alternatives;
}
export async function diagnose(){
  const r=sources.find(t=>t.code==='CONN');
  const c=read(archive).cases.find(t=>t.code===r.code);
  reviewCase(r,c.trace,c.audit);
  const {events}=c.trace,o=new Occupation(),rows=[];
  const h=dispatcher(r.seed),b=bench(h,r);
  try{
    let board=await b.prefix(0);
    for(const [i,t] of events.entries()){
      if(!i||events[i-1].credit)o.boundary();
      const {shapes:forms,law:op,examples:n,reply}=r.intents[i].inference;
      const p=o.offer(view(t),t.menu,{forms,op,n,reply});
      assert.deepEqual(p.command.p,t.xy);
      const questions=await options(b,i,p,o,board);
      const witness=questions.find(q=>q.site===p.cell.i);
      assert(witness.repeated);
      board=await b.advance(i);
      const actual=o.observe(p,t.credit?null:view(events[i+1]),t.credit);
      assert(actual.ok);
      const future=actual.observed?.continuation;
      const followed=future?.length?future.includes(r.intents[i+1]?.inference?.site):null;
      rows.push({i,level:r.steps[i].level,selected:p.cell.i,grid:[p.g.n,p.g.m],before:p.board,
        proposal:p.proposal,questions,actual,followed});
    }
    return {code:r.code,source:r.hash,rows,costs:b.costs,proof:digest(rows)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const a=await diagnose();
  save(process.argv[2]??evidence+'U148m-contests.json.gz',a);
  console.log(a.rows.length,a.costs);
}
