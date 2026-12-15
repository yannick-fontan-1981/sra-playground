import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs07j/native.mjs';

const history = globalThis.experimentAudit;
const reads = new Map();
globalThis.experimentAudit = () => ({ ...history(), reflectionReads: [...reads.values()] });
globalThis.readAxes = (reader, source, field, allowed, value) => {
  const proposal = {
    reader,
    source,
    field: [field.xs, field.ys],
    allowed,
    questions: value.opened,
    transforms: value.transforms,
  };
  reads.set(JSON.stringify(proposal), proposal);
  return value;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    const reader = url.endsWith('/sic/field-repair.ts')
      ? 'repair'
      : url.endsWith('/sic/learn-correspondence.ts')
        ? 'correspondence'
        : null;
    if (!reader) return r;
    const args = reader === 'repair' ? 'source, field, policy.isometries' : 'sourceRef, field, transforms';
    const token = 'fieldTransforms(' + args + ')';
    assert.equal(String(r.source).split(token).length, 2);
    r.source = String(r.source).replace(
      token,
      "globalThis.readAxes('" + reader + "'," + args + ',' + token + ')',
    );
    return r;
  },
});
