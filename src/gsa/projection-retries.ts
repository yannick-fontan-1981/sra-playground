// A cutoff is a scheduling hint, never an answer. Expensive rechecks
// are reserved for frequently encountered projections. A caller offering
// a larger initial budget gets a fresh attempt immediately.
export function projectionRetries(capacity = 2048) {
  const uncertain = new Map<string, { initial: number; attempts: number }>();
  return {
    allowance(key: string, limit: number) {
      const entry = uncertain.get(key);
      if (!entry || limit > entry.initial) return limit;
      const count = ++entry.attempts;
      const factor = count === 8 ? 4 : count === 64 ? 16 : count === 512 ? 64 : 0;
      return Math.min(4096, entry.initial * factor);
    },
    record(key: string, limit: number, verdict: 'open' | 'blocked' | 'unknown') {
      if (verdict !== 'unknown') {
        uncertain.delete(key);
        return;
      }
      const old = uncertain.get(key);
      if (old && old.initial >= limit) return;
      if (uncertain.size >= capacity) uncertain.delete(uncertain.keys().next().value!);
      uncertain.set(key, { initial: limit, attempts: 0 });
    },
  };
}
