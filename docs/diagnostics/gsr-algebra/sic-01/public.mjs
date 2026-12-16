// The observer never writes an action. Record actual tickets after their return.
import { appendFileSync } from 'node:fs';
if(process.env.SIC_REPLAY_CHILD==='1'){
  if(process.env.GSA_ARM==='B')await import('./activate.mjs');
  const {V6AgentService}=await import('../../../../src/runtime/v6-agent-service.ts');
  const handle=V6AgentService.prototype.handle;
  const sessions=new WeakMap();
  V6AgentService.prototype.handle=async function(op,signal){
    const prior=sessions.get(this);
    const response=await handle.call(this,op,signal);
    const board=op.observation??prior?.board;
    if(op.type==='advance'){
      if(!prior?.ticket||prior.ticket.id!==op.ticketId||!op.observation)throw Error('Missing ticket');
      const {id,actionRef,data,observationRef}=prior.ticket;
      appendFileSync(process.argv[4]+'.public',JSON.stringify({id,actionRef,data,observationRef,
        level:prior.board.level,frame:prior.board.frame,after:board.frame,credits:board.levelsCompleted})+'\n');
    }
    sessions.set(this,{board,ticket:response.ticket});
    return response;
  };
}
