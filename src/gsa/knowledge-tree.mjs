import { relationPath } from './relational-path.mjs';
import frozen from './relational-sources.json' with { type: 'json' };
const node = () => ({ children: new Map(), families: new Map() });
export class KnowledgeTree {
  constructor(fold, enabled, records = frozen.records) {
    if (!Number.isInteger(fold) || fold < 0) throw Error('Missing family');
    this.enabled = enabled;
    this.root = node();
    this.doubts = new Set();
    for (const [path, family, yes, no] of records) {
      if (fold === family || !(yes + no)) continue;
      let n = this.root;
      for (const label of path.split('/')) {
        if (!n.children.has(label)) n.children.set(label, node());
        n = n.children.get(label);
        n.families.set(family, (n.families.get(family) ?? 0) + yes - no);
      }
    }
  }
  echo(labels) {
    let n = this.root,
      best;
    for (const [i, label] of labels.entries()) {
      n = n.children.get(label);
      if (!n) break;
      // Never back off across distinct coherence ids.
      if (i < 1) continue;
      const votes = [...n.families.values()];
      const yes = votes.filter((v) => v > 0).length,
        no = votes.filter((v) => v < 0).length;
      if (yes + no) best = { path: labels.slice(0, i + 1).join('/'), yes, no };
    }
    if (best && this.doubts.has(best.path)) best.veto = true;
    return best;
  }
  // The intermediate has to be both a constituent and a prerequisite.
  bridge() {
    const h = this.echo(['compose', 'C28', 'C07+C21', 'key']);
    return h?.path.split('/').length >= 3 && h.yes > h.no && !h.veto ? h : undefined;
  }
  rank(h) {
    return h && !h.veto ? (h.yes - h.no) / (h.yes + h.no + 2) : 0;
  }
  read(j, peers, cmd, previous) {
    return this.echo(relationPath(j, peers, cmd, previous));
  }
  review(echoes, summary) {
    for (const h of echoes) {
      const test = summary[h.path.split('/')[1]];
      if (test?.against && !test.support) this.doubts.add(h.path);
      if (test?.support && !test.against) this.doubts.delete(h.path);
    }
  }
}
