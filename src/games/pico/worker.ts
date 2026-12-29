import { readBoard } from './read.ts';
import { planPushes } from '../../gsa/push-portfolio.ts';

self.onmessage = ({ data }) => {
  const b = readBoard(data);
  const result = planPushes(b, b.start);
  if (result.status !== 'solved') return self.postMessage(result);
  let state = b.start;
  const steps = result.moves.map((action) => {
    state = b.step(state, action);
    return { action, player: state.player, boxes: state.boxes.slice().sort((a, b) => a - b) };
  });
  self.postMessage({ status: result.status, steps, expanded: result.expanded });
};
