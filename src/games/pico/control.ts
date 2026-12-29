import type { GameObservation } from '../../runtime/browser-games.ts';
import { readBoard } from './read.ts';

type Reply =
  | { status: 'budget' | 'exhausted' }
  | { status: 'solved'; steps: { action: number; player: number; boxes: number[] }[] };

export function bindPlanner(
  button: HTMLButtonElement,
  status: HTMLElement,
  current: () => GameObservation | null,
  play: (action: number) => Promise<void>,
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
    const start = current();
    if (!start) return;
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    task = worker;
    button.textContent = 'Stop';
    status.textContent = 'Searching…';
    worker.onerror = () => {
      if (task === worker) stop('Search failed');
    };
    worker.onmessage = async ({ data }: MessageEvent<Reply>) => {
      if (task !== worker) return;
      if (current() !== start) return stop('Position changed');
      if (data.status !== 'solved')
        return stop(data.status === 'budget' ? 'Search limit reached' : 'No solution');
      let before = start;
      try {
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
    worker.postMessage({ frame: start.frame, enginePerceptions: start.enginePerceptions });
  };
  return (show: boolean, enabled: boolean) => {
    button.hidden = status.hidden = !show;
    if (!show) stop();
    button.disabled = !task && !enabled;
  };
}
