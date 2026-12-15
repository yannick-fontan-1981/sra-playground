// Preload in the chronological runner's child only. The journal contains public
// frames and ticket links. No policy, game or solver state is changed.
import { appendFileSync } from 'node:fs';
import { V6AgentService } from '../../../../src/runtime/v6-agent-service.ts';
import { tracker } from './transfer.mjs';

if (process.env.SIC_REPLAY_CHILD === '1') {
  const handle = V6AgentService.prototype.handle;
  const sessions = new WeakMap();
  V6AgentService.prototype.handle = async function (op, signal) {
    const prior = sessions.get(this);
    const response = await handle.call(this,op,signal);
    const board = op.observation ?? prior?.board;
    const ticket = response.ticket;
    const reader = prior?.reader ?? tracker();
    if(op.type==='init' || (op.observation && op.type!=='advance'))reader.reset();
    if (op.type === 'advance') {
      if (!prior?.ticket || prior.ticket.id !== op.ticketId || !op.observation) throw Error('Unlinked return');
      const {id,actionRef,data,observationRef} = prior.ticket;
      const take = ({frame,level,levelsCompleted,state}) => ({frame,level,levelsCompleted,state});
      appendFileSync(process.argv[4]+'.public', JSON.stringify({
        id, actionRef, data, observationRef, before:take(prior.board), after:take(board),
        ...prior.forecast.issued,...prior.forecast.end(board),
      })+'\n');
    }
    const forecast = ticket && reader.prepare(ticket,board);
    sessions.set(this,{board,ticket,reader,forecast});
    return response;
  };
}
