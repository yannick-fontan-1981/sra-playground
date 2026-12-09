import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ResolutionEvidence } from './native-resolution.ts';

type Focus = NonNullable<ResolutionEvidence['boardFocus']>;
const record = (value: unknown): Record<string, unknown> | undefined =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
const point = (value: unknown): value is [number, number] => Array.isArray(value) && value.length === 2
  && value.every(n => Number.isSafeInteger(n) && n >= 0);

/** Locate only positions retained before the recovery. The baseline reflector
 * arrangement is deliberately not painted on the initial/reset board. */
export function recoveryBoardFocus(choice: ResolutionEvidence['choice'], board: NativeRows,
  knownEvidence: ReadonlySet<string>): Focus {
  if (!choice || !board.length || !board[0]?.length) return [];
  const cause = record(choice.facts.cause), detail = record(cause?.revisionDetail);
  const grid = record(detail?.grid), current = record(detail?.current);
  if (detail?.schema !== 'sic.actor-revision-recovery.v1' || !point(grid?.phase)
    || !Number.isSafeInteger(grid.pitch) || Number(grid.pitch) < 1
    || typeof current?.observation !== 'string' || current.observation !== choice.capturedAt.observationRef
    || !knownEvidence.has(current.observation)) return [];
  const [phaseX, phaseY] = grid.phase, pitch = Number(grid.pitch), width = board[0].length;
  const result: { label: string; box: NativeBox }[] = [], seen = new Set<string>();
  const add = (position: unknown, label: string) => {
    if (!point(position)) return;
    const left = phaseX + position[0] * pitch, top = phaseY + position[1] * pitch;
    const right = left + pitch - 1, bottom = top + pitch - 1;
    if (left < 0 || top < 0 || right >= width || bottom >= board.length) return;
    const key = `${label}:${left}:${top}`;
    if (seen.has(key)) return;
    seen.add(key); result.push({ label, box: [left, top, right, bottom] });
  };
  for (const reflector of Array.isArray(current.reflectors) ? current.reflectors : [])
    add(record(reflector)?.at, 'Reflector position before recovery');
  for (const destination of Array.isArray(detail.goals) ? detail.goals : [])
    add(destination, 'Observed destination');
  const supports = new Map<string, number>();
  for (const value of Array.isArray(detail.gateLaws) ? detail.gateLaws : []) {
    const law = record(value);
    if (!law || !point(law.control) || !point(law.passage) || typeof law.closedWhenOccupied !== 'boolean'
      || !Array.isArray(law.evidence) || !law.evidence.length
      || !law.evidence.every(ref => typeof ref === 'string' && choice.evidence.includes(ref) && knownEvidence.has(ref))) continue;
    const key = law.control.join(','), support = supports.get(key) ?? supports.size + 1;
    supports.set(key, support);
    add(law.control, `Support ${support} used by the measured passage rule`);
    add(law.passage, `Passage ${law.closedWhenOccupied ? 'closed' : 'open'} while support ${support} is occupied`
      + (law.provisional === true ? ' · provisional rule' : ''));
  }
  return result;
}
