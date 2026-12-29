// The same prefix traversal supports the historical tree and the
// active pilot. Importing this module never imports an archive.
const node = () => ({ children: new Map(), families: new Map() });
export class KnowledgeBranches {
  constructor() {
    this.root = node();
    this.doubts = new Set();
  }
  trace(labels, extend = false) {
    const branch = [];
    let n = this.root;
    for (const label of labels) {
      if (!n.children.has(label)) {
        if (!extend) break;
        n.children.set(label, node());
      }
      n = n.children.get(label);
      branch.push(n);
    }
    return branch;
  }
  record(labels, family, yes, no) {
    for (const n of this.trace(labels, true))
      n.families.set(family, (n.families.get(family) ?? 0) + yes - no);
  }
  echo(labels) {
    let best;
    for (const [i,n] of this.trace(labels).entries()) {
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
  rank(h) {
    return h && !h.veto ? (h.yes - h.no) / (h.yes + h.no + 2) : 0;
  }
  review(echoes, summary) {
    for (const h of echoes) {
      const test = summary[h.path.split('/')[1]];
      if (test?.against && !test.support) this.doubts.add(h.path);
      if (test?.support && !test.against) this.doubts.delete(h.path);
    }
  }
}
