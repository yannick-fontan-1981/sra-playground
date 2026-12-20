// I1/I2. Même transport public et superviseur que universal/paired-native.mjs.
// L'enfant ne connaît ni le nom du donneur ni les commandes de l'autre bras.
import assert from 'node:assert/strict';
import { beforeI3 } from './before-i3.mjs';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');

function patch(file, from, to) {
  registerHooks({load(url, context, next) {
    const r=next(url, context);
    if(url.endsWith('/'+file)){
      const s=String(r.source);
      assert.equal(s.split(from).length,2,from);
      r.source=s.replace(from,()=>to);
    }
    return r;
  }});
}
if (process.env.SIC_REPLAY_CHILD==='1') {
  const arm=process.env.GSA_ARM;
  let ticket;
  globalThis.gsaTicket=plan=>{ticket={family:plan?.family,id:plan?.id}};
  globalThis.gsaGame=request=>new Promise((ok,fail)=>{
    process.once('message',r=>r.error?fail(Error(r.error)):ok(r.board));
    process.send({kind:'public-request',request,ticket});
  });
  globalThis.gsaProof=e=>process.send({kind:'role-event',e});
  const runner='scripts/check-sic-chronological.mjs',route='sic/context-route.ts';
  patch(runner,'const game=request=>games.dispatch(request);','const game=globalThis.gsaGame;');
  patch(runner,'const previous=board;','globalThis.gsaTicket(plan);const previous=board;');
  if(arm==='before-i3')beforeI3();
  if(arm==='fixed-contact')patch(route, '&& !alternate && b.delivery?.links && !probes.length','&& !alternate && false && b.delivery?.links && !probes.length');
  if(arm==='no-revision')patch('sic/contact-library.ts','if (!b.delivery || !contact.mode)', 'if (true || !b.delivery || !contact.mode)');
  if(arm==='withdraw')patch(route,'ordinary && !ordinary.steps?.length','false && ordinary && !ordinary.steps?.length');
  if(arm==='only'){
    patch(route,'? await planDelivery(b, execution) : undefined;', '? {} : undefined;');
    patch(route,'!ordinary.steps?.length && b.delivery?.support','!ordinary.steps?.length && b.delivery');
  }
  if(arm==='no-support')patch('sic/stance-requirements.ts','const support = needs.some','const support = false && needs.some');
  const anchor=arm==='before-i3'?'const delivery = alternate ?? ordinary;':'const delivery = alternate ?? (replacement?.steps?.length ? replacement : ordinary);';
  patch(route,anchor,`
    if(ordinary) globalThis.gsaProof({stage:'search',ref,old:ordinary.steps?.length??null,alternative:alternate?.stance});
    ${anchor}`);
  patch('sic/coupled-motion.ts','if (won || role?.stopped) roleTransfer',`
    globalThis.gsaProof({stage:'record',ref:before.observation_ref,after:after.observation_ref,
      action:command.action_ref,aligned,win:won,stopped:!!role?.stopped,
      method:proposal.contextual.stance?'stance':'ordinary',index,
      trial:proposal.contextual.trial,contact:role?.contact?.ref===after.observation_ref?role.contact:undefined,linked:!!proposal.contextual.board.delivery?.links,motion:proposal.motions[index]});
    if (won || role?.stopped) roleTransfer`);
} else if(import.meta.main) {
  const [code,out,list='active,withdraw',target='1']=process.argv.slice(2);
  const {requireExecutionAllowed}=await import('../../../../../scripts/sic-active-receipts.mjs');
  requireExecutionAllowed(code);
  const {createGameDispatcher}=await import('../../../../../src/runtime/native-game-dispatcher.ts');
  // selectLevel creates a practice run ending at the first credit.
  // For multi-level comparisons share only the random palette seed, then
  // require identical public openings on two fresh chronological loads.
  const campaign=Number(target)>1;
  if(campaign){
    const seed=crypto.getRandomValues(new Uint32Array(1))[0];
    registerHooks({load(url,ctx,next){
      const r=next(url,ctx);
      if(url.includes('/src/games/') && url.endsWith('/backend.ts')){
        const line='const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;';
        r.source=String(r.source).replace(line,'const seed = '+seed+';');
      }
      return r;
    }});
  }
  const games=createGameDispatcher();
  let initial,log,events;
  globalThis.gsaServe=async(child,m)=>{
    if(m.kind==='role-event'){events.push({...m.e,at:log.length-1});return;}
    try {
      const {request:r,ticket}=m;
      let board;
      if(r.type==='load'){
        assert(!log.length&&r.level===1&&r.code===code);
        if(campaign){
          board=await games.dispatch(r);
          initial??=board;
        }else{
          initial??=await games.dispatch(r);
          board=await games.dispatch({type:'selectLevel',level:1});
        }
        assert.equal(hash(board),hash(initial));
      }else{
        assert.equal(r.type,'action');
        board=await games.dispatch(r);
      }
      log.push({action:r.actionId??null,data:r.data,frame:hash(board.frame),level:board.level,
        credits:board.levelsCompleted,family:ticket?.family,ticket:ticket?.id});
      child.send({board});
    }catch(e){child.send({error:String(e)});}
  };
  patch('scripts/sic-replay-watchdog.mjs','switch (message.kind) {',
    "if(['public-request','role-event'].includes(message.kind))return globalThis.gsaServe(child,message);switch (message.kind) {");
  const {superviseSicReplay}=await import('../../../../../scripts/sic-replay-watchdog.mjs');
  const arms={};
  process.execArgv.push('--import',import.meta.url);
  for(const name of list.split(',')){
    assert(['active','withdraw','only','no-support','before-i3','no-revision','fixed-contact'].includes(name));
    log=[];events=[];process.env.GSA_ARM=name;
    const r=await superviseSicReplay(resolve('scripts/check-sic-chronological.mjs'),
      [code,target,out+'.'+name,'1','sic'],code);
    assert.equal(r.status,'stopped',r.message??r.reason);
    assert(!campaign||r.reason!=='native_win'||r.levels>=Number(target));
    assert.equal(log.length,r.actions+1);
    assert.equal(r.authority,r.actions);
    assert.equal(log.at(-1).credits,r.levels);
    const level=r.levelStats[0];
    const record=events.filter(e=>e.stage==='record');
    // SIC can reconcile several motions after the final dispatch of the ticket.
    // Recover the actual dispatch using its ticket and offset, then check both frames.
    let previous=0;
    for(const e of record){
      e.reconciledAt=e.at;
      const ticket=log[e.at].ticket;
      e.at=log.findIndex(row=>row.ticket===ticket)+e.index;
      assert(ticket&&e.at>previous&&e.at<=e.reconciledAt&&log[e.at].ticket===ticket);
      assert(e.aligned&&e.action==='ACTION'+log[e.at].action);
      assert(e.ref.endsWith(':frame:'+log[e.at-1].frame.slice(0,16)));
      assert(e.after.endsWith(':frame:'+log[e.at].frame.slice(0,16)));
      previous=e.at;
    }
    const result={reason:r.reason,levels:r.levels,actions:r.actions,authority:r.authority,
      ms:level.ms,budget:level.budget,stats:r.levelStats.map(({level,actions,won,prefixHash,budget,ms})=>({level,actions,won,prefixHash,budget,ms})),
      records:record.length,stance:record.filter(x=>x.method==='stance').length,stops:record.filter(x=>x.stopped).length};
    console.log(code,name,JSON.stringify(result));
    arms[name]={...result,log,events};
    writeFileSync(out,JSON.stringify({code,start:hash(initial),arms})+'\n');
  }
}
