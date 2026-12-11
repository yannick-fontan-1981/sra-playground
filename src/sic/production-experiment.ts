// Experimental branch configuration. The replay runner sets this before loading the runtime.
export const productionExperiment: {
  mode: 'reference' | 'candidate' | 'deprived';
  targets: 'reference' | 'candidate' | 'deprived';
  fallback: 'coupled' | 'withdraw-only' | 'priority-only';
} = { mode: 'candidate', targets: 'reference', fallback: 'coupled' };
