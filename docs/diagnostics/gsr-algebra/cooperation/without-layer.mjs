// Counterfactual only. Retain the C1 plan, withdraw the reading of a
// load superimposed on an earlier support outside projection inquiries.
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (url.endsWith('/sic/motion-study.ts')) {
        const src = String(result.source);
        const guard = 'if (m.projectionInquiry || m.sharedRoute) {';
        if (src.split(guard).length !== 2) throw Error('Layer guard moved');
        result.source = src.replace(guard, 'if (m.projectionInquiry) {');
      }
      return result;
    },
  });
}
