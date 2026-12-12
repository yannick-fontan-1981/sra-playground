// The panel and the comparison share action numbers. A reset/undo belongs
// to the preceding action but has its own ordered, separately reviewed fields.
type Channel = 'reason' | 'expectation' | 'result';
interface Captured {
  readonly sequence: number;
  readonly level: number;
  readonly fields: Readonly<Record<Channel, {
    readonly id: string; readonly verdict: string; readonly candidate: string | null;
  }>>;
}
interface Recovery extends Captured {
  readonly operation: 'reset' | 'undo';
  readonly occurrence: number;
  readonly operationIndex: number;
}
type Action = Captured & { readonly recoveries?: readonly Recovery[] };
interface DisplayedField {
  readonly field?: string;
  readonly status?: string;
  readonly text: string | null;
  readonly recovery?: string;
}

const normalized = (text: string | null): string => (text ?? '').replace(/\s+/g, ' ').trim();

export function validRetainedOrder(actions: readonly Action[]): boolean {
  let index = 0;
  for (const [i, action] of actions.entries()) {
    ++index;
    if (action.sequence !== i + 1) return false;
    for (const [j, recovery] of (action.recoveries ?? []).entries()) {
      ++index;
      if (recovery.sequence !== action.sequence || recovery.level !== action.level
        || !['reset', 'undo'].includes(recovery.operation) || recovery.occurrence !== j + 1
        || recovery.operationIndex !== index) return false;
    }
  }
  return true;
}

export function matchesRetainedSummary(code: string, action: Action, displayed: readonly DisplayedField[], full: boolean): boolean {
  let offset = 0;
  for (const [i, record] of [action, ...action.recoveries ?? []].entries()) {
    const recovery = 'operation' in record ? record : undefined;
    const key = recovery && [recovery.operation, action.sequence, i].join(':');
    const prefix = [code, action.level, key ?? action.sequence].join(':');
    for (const channel of ['reason', 'expectation', 'result'] as const) {
      const span = displayed[offset];
      // A condensed command with no prediction can omit its Check.
      if (!full && !recovery && channel === 'expectation' && span?.field !== channel) continue;
      const approved = record.fields[channel];
      if (span?.field !== channel || span.recovery !== key || approved?.id !== prefix + ':' + channel) return false;
      if (span.status === 'composed_qualified') {
        if (approved.verdict !== 'approved' || !normalized(approved.candidate)
          || normalized(span.text) !== normalized(approved.candidate)) return false;
      } else if (span.status !== 'prewritten' && span.status !== 'absent') return false;
      ++offset;
    }
  }
  return offset === displayed.length;
}
