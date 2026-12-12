// Pure observer. Adapters own the meaning of the tokens and the execution of a proposal.
// A witness can refute a prediction only if the test actually took place.
export function review({premises, claims, goal, boundary, handled}) {
  const ids = claims.map(c => c.id);
  if (!ids.includes(goal) || new Set(ids).size !== ids.length ||
      claims.some(c => !c.id || !Array.isArray(c.needs))) throw Error('ambiguous contract');
  const missing = Object.fromEntries(claims.map(({id, needs}) =>
    [id, needs.filter(key => !Object.hasOwn(premises,key) || premises[key] !== true)]));
  const verdicts = Object.fromEntries(claims.map(({id, tested, witness}) => [
    id, missing[id].length ? 'suspended' :
      tested === false ? 'not-tested' :
      tested !== true || typeof witness !== 'boolean' ? 'unknown' :
      witness ? 'confirmed' : 'contradicted'
  ]));
  const keep = ids.filter(id => verdicts[id] === 'confirmed');
  const reopen = ids.filter(id => verdicts[id] !== 'confirmed');
  const suspend = reopen.filter(id => ['suspended','unknown'].includes(verdicts[id]));
  const has = verdict => Object.values(verdicts).includes(verdict);
  // The owner may have already handled the distinction. Preserve the audit, skip the interruption.
  const trigger = !boundary || handled || keep.includes(goal) ? null :
    has('suspended') ? 'premise' : keep.length && reopen.length ? 'partial' :
    has('unknown') ? 'uncertain' : has('contradicted') ? 'contradiction' : null;
  return {verdicts, missing, trigger, propose:{keep, reopen, suspend}};
}

// CR03. Exposure to a different test does not guarantee information gain.
// A missing terminal, or an unverified comparison, cannot justify a veto.
export function repeat({repeated, terminal, tried, gain, comparable}) {
  if (repeated === false) return {verdict:'first', trigger:null};
  const verdict = repeated !== true || comparable !== true || terminal == null ||
      terminal === '' || !Array.isArray(tried) ? 'unknown' :
    gain === true ? 'progress' : !tried.includes(terminal) ? 'new' :
    gain === false ? 'redundant' : 'unknown';
  return {verdict, trigger:'repeat'};
}

// CR11. Scope is the contract's scope of validity, not necessarily the current scene.
// The source and consumer must independently supply the same versioned fact.
// A citation alone and a diagnostic re-evaluation are never evidence of use.
export function reuse(fact, choice, twin) {
  const keys = ['session','scope','subject','property','version','before','after'];
  if (!fact || !choice || !Number.isSafeInteger(fact.order) ||
      !Number.isSafeInteger(choice.order) || choice.order <= fact.order ||
      keys.some(k => typeof fact[k] !== 'string' || !fact[k]) ||
      fact.before === fact.after || fact.verdict !== 'confirmed' ||
      fact.session !== choice.session || fact.scope !== choice.scope ||
      !choice.citations?.includes(fact.after)) return 'none';
  const matches = choice.reads?.filter(ref => keys.every(k => fact[k] === ref[k]));
  if (matches?.length !== 1) return 'cited';
  if (!twin || !keys.every(k => fact[k] === twin.removed?.[k]) ||
      !['context','budget','alternatives'].every(k => choice[k] != null && choice[k] === twin[k]) ||
      !choice.command || !twin.command || choice.command === twin.command) return 'used';
  return 'changed';
}

export const labels = ['why','check','observed','question','answer','revision','usedAt'];
// No admission to the production white register. Each text can fail independently.
export function fields(input) {
  return Object.fromEntries(labels.map(key => {
    const raw = input[key];
    const ok = typeof raw === 'string' && raw.trim() && !/\b(undefined|NaN)\b/.test(raw);
    return [key, ok ? {text:raw,status:'orange'} : {text:null,status:'missing'}];
  }));
}
