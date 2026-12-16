// Diagnostic control only. Keep the native proposal, reconciliation and replay budget.
import './observe.mjs';
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const limited = process.env.C4_LIMIT === 'short';
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      const study = url.endsWith('/sic/motion-study.ts');
      if (!study && !url.endsWith('/sic/motion-review.ts')) return result;
      const src = String(result.source);
      const anchor = study
        ? 'const alternative=await reconsider(m,model,remaining,execution);'
        : 'review.spent! >= 6656';
      if (src.split(anchor).length !== 2) throw Error('C4 control site changed');
      if (study)
        result.source = src.replace(
          anchor,
          anchor +
            `
      if(m.review?.source===m.latest)globalThis.recordTheoryAudit('deliberation',{
        revision:o.revision,epoch:o.level_epoch,remaining,
        stop:m.review.stop,commonStop:m.review.commonStop,expanded:m.review.spent,
        evidence:m.review.evidence?.refs,comparison:m.review.information
      });
    `,
        );
      else if (limited) result.source = src.replace(anchor, 'review.spent! >= 256');
      return result;
    },
  });
}
