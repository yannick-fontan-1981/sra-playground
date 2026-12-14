import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { measureComponentTranslations } from './observed-translation.ts';

export type MotionFact = {
  before: string;
  after: string;
  episode: string;
  command: string;
  interface: string;
  direction: string;
  marks: readonly string[];
};
const mark = (part: { color: number; mask: unknown }) => JSON.stringify([part.color, part.mask]);
export function visibleMarks(rows: NativeRows) {
  return new Set(geometricComponents(rows).map(mark));
}
export function motionFact(
  before: NativeRows,
  after: NativeRows,
  context: Omit<MotionFact, 'direction' | 'marks'>,
): MotionFact | undefined {
  if (
    !context.before ||
    !context.after ||
    context.before === context.after ||
    !context.interface ||
    !context.command ||
    !context.episode
  )
    return;
  const area = before.length * (before[0]?.length ?? 0);
  const moving = measureComponentTranslations(before, after, (part) => part.area > 1 && part.area * 4 < area);
  const directions = new Set<string>();
  for (const {
    displacement: [x, y],
  } of moving) {
    if ((x === 0) === (y === 0)) return;
    directions.add(JSON.stringify([Math.sign(x), Math.sign(y)]));
  }
  if (directions.size !== 1) return;
  return { ...context, direction: [...directions][0]!, marks: [...new Set(moving.map((m) => mark(m.from)))] };
}
export class MotionKnowledge {
  private history: MotionFact[] = [];
  private ids = new Set<string>();
  acquire(fact: MotionFact) {
    const id = JSON.stringify([fact.before, fact.after]);
    if (this.ids.has(id)) return false;
    this.ids.add(id);
    this.history.push({ ...fact, marks: [...fact.marks] });
    return true;
  }
  read(
    contract: string,
    episode: string,
    commands: readonly string[],
    mode: 'local' | 'visual' | 'functional',
    marks: ReadonlySet<string>,
    withdraw?: string,
  ) {
    const latest = new Map<string, MotionFact>();
    for (const fact of this.history) {
      if (fact.interface !== contract || !commands.includes(fact.command) || fact.after === withdraw)
        continue;
      latest.set(fact.command, fact);
    }
    // Never undo a newer contrary observation merely because an older
    // appearance matches the new image.
    for (const [c, f] of latest) {
      if (
        f.episode !== episode &&
        (mode === 'local' || (mode === 'visual' && !f.marks.some((m) => marks.has(m))))
      )
        latest.delete(c);
    }
    return {
      predictions: new Map(
        [...latest].map(([key, f]) => [key, { direction: f.direction, source: f.after, episode: f.episode }]),
      ),
      commandsFor(direction: string) {
        return [...latest.values()].filter((f) => f.direction === direction).map((f) => f.command);
      },
    };
  }
}
