// Examiner for generated worlds only. Keep the public observation,
// commitment and receipt contract of stock-trial unchanged.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {resourceWorld} from './resource-world.mjs';
import {budget,mark} from './stock-draw.mjs';
import {quote,receipt} from './cognitive-receipts.mjs';
import {build} from '../readiness/commitment-acquisition.mjs';
import {policies} from './stock-trial.mjs';
const {start}=await import('../transmission/room.mjs');
export const chamber='34a37fc715ebb468987616fa8a6b8a6a5ebb76bb1f3576db07231c15df3e5bee';
const profile=controls=>({...policies.live,controls:{inspectRoles:true,...controls}});
export const settings={
  old:policies.live,
  quiet:profile({blindRoles:true}),
  neither:profile({ignoreOccupied:true,ignoreAlternative:true}),
  occupied:profile({ignoreAlternative:true}),
  cost:profile({ignoreOccupied:true}),
  active:profile({}),
  direct:profile({direct:true}),
  eager:policies.eager,
  distance:{...policies.eager,controls:{ignoreReservation:true}},
  shortfall:{...policies.eager,controls:{onlyReservation:true}}
};
export async function open(){
  const bundle=await build();
  assert.equal(bundle.manifest.seal,chamber);return bundle;
}
const visible=(g,s)=>({frame:g.frame(s),menu:g.menu});
export async function assess(bundle,{layout,law},arm){
  assert(Object.hasOwn(settings,arm)&&bundle.manifest.seal===chamber);
  const g=resourceWorld({layout,law});
  let state=g.start,prior,stop='limit';
  const channel=await start(bundle,settings[arm]);
  const records=[];
  const begun=performance.now();
  try{
    for(let i=0;i<budget;i++){
      const v=visible(g,state),image=mark(v),remaining=budget-i;
      const call=await channel.send({input:{...v,remaining}});
      const q=call.result;
      if(!q.command){
        const event=q.event;
        assert(!event.applied&&!event.review&&event.proof.lack);
        records.push({image,remaining,event,offerMs:call.ms});
        stop='abstention';break;
      }
      // The restricted candidate seals its private forecast and actual
      // assignment before this public emission can have any effect.
      assert(q.prior&&q.commitment);
      const next=g.move(state,q.command),credit=g.win(next);
      const echo=credit?{credit:true}:{credit:false,...visible(g,next)};
      const {result:reply,ms}=await channel.send({feedback:echo});
      const {event:e}=reply;
      assert.equal(q.commitment,reply.commitment);
      assert.equal(q.prior,mark([e.before,e.proof,e.applied]));
      assert.deepEqual(q.command,e.proof.command);
      assert.deepEqual(q.command,e.applied.actual);
      assert.equal(e.review.credit,credit);
      // Sealed pre-action fields are disclosed to the examiner only after
      // reception. This is a reconstruction, not an online intervention.
      const pre=quote({before:e.before,proof:e.proof},image,prior);
      const seen=receipt(pre,e,credit?null:mark(echoWithoutCredit(echo)));
      records.push({image,remaining,event:e,prior:q.prior,commitment:q.commitment,offerMs:call.ms,
        responseMs:ms,profile:mark([pre,seen])});
      prior=seen;
      state=next;
      if(credit){stop='credit';break}
    }
    const runtime=await channel.finish();
    assert.equal(runtime.state.counts.committed,records.filter(t=>!!t.prior).length);
    assert.equal(runtime.state.counts.observed,runtime.state.counts.committed);
    return {records,stop,runtime,playingMs:performance.now()-begun};
  }finally{channel.abort()}
}
function echoWithoutCredit({frame,menu}){return {frame,menu}}
