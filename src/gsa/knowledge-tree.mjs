import { relationPath } from './relational-path.mjs';
import frozen from './relational-sources.json' with { type: 'json' };
import { KnowledgeBranches } from './knowledge-branches.mjs';
export class KnowledgeTree extends KnowledgeBranches {
  constructor(fold, enabled, records = frozen.records) {
    super();
    if (!Number.isInteger(fold) || fold < 0) throw Error('Missing family');
    this.enabled = enabled;
    for (const [path, family, yes, no] of records) {
      if (fold === family || !(yes + no)) continue;
      this.record(path.split('/'),family,yes,no);
    }
  }
  // The intermediate has to be both a constituent and a prerequisite.
  bridge() {
    const h = this.echo(['compose', 'C28', 'C07+C21', 'key']);
    return h?.path.split('/').length >= 3 && h.yes > h.no && !h.veto ? h : undefined;
  }
  read(j, peers, cmd, previous) {
    return this.echo(relationPath(j, peers, cmd, previous));
  }
}
