import type { GameObservation } from '../../runtime/browser-games.ts';
import { readBoard } from './read.ts';

import type { Reply } from './planner.ts';

export function bindPlanner(
  button: HTMLButtonElement,
  status: HTMLElement,
  current: () => GameObservation | null,
  play: (action: number) => Promise<void>,
  recover: (control: 'undo' | 'reset') => Promise<void>,
  experimental = false,
) {
  let task: Worker | undefined;
  function stop(message = '') {
    task?.terminate();
    task = undefined;
    button.textContent = 'Solve';
    button.disabled = current()?.state === 'WIN';
    status.textContent = message;
  }
  button.onclick = () => {
    if (task) return stop();
    const initial = current();
    if (!initial) return;
    let start = initial;
    let recovery: 'undo' | 'reset' | undefined;
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    const search = () =>
      worker.postMessage({ frame: start.frame, enginePerceptions: start.enginePerceptions, experimental });
    task = worker;
    button.textContent = 'Stop';
    status.textContent = 'Searching…';
    worker.onerror = () => {
      if (task === worker) stop('Search failed');
    };
    worker.onmessage = async ({ data }: MessageEvent<Reply>) => {
      if (task !== worker) return;
      if (current() !== start) return stop('Position changed');
      try {
        if (data.status === 'deadlock') {
          if (recovery === 'reset' || (!start.canUndo && recovery === 'undo')) return stop('No solution');
          recovery = start.canUndo && !recovery ? 'undo' : 'reset';
          status.textContent = recovery === 'undo' ? 'Undoing blocked move…' : 'Resetting blocked level…';
          await recover(recovery);
          if (task !== worker) return;
          const retry = current();
          if (!retry || retry === start || retry.level !== start.level || retry.state !== start.state)
            return stop('Position changed');
          start = retry;
          status.textContent = 'Searching…';
          return search();
        }
        if (data.status !== 'solved')
          return stop(data.status === 'budget' ? 'Search limit reached' : 'Search failed');
        let before = start;
        for (const [i, step] of data.steps.entries()) {
          if (task !== worker) return;
          if (current() !== before) return stop('Position changed');
          status.textContent = i + 1 + ' / ' + data.steps.length;
          await play(step.action);
          if (task !== worker) return;
          const next = current();
          if (!next) return stop();
          if (next.level !== start.level || next.state === 'WIN') return stop(i + 1 + ' moves');
          const { player, boxes } = readBoard(next).start;
          if (player !== step.player || boxes.join() !== step.boxes.join()) return stop('Position changed');
          before = next;
          await new Promise((resolve) => setTimeout(resolve, 48));
        }
        stop('Check position');
      } catch {
        if (task === worker) stop('Playback interrupted');
      }
    };
    search();
  };
  return (show: boolean, enabled: boolean) => {
    button.hidden = status.hidden = !show;
    if (!show) stop();
    button.disabled = !task && !enabled;
  };
}
