// Ablations for the chronological runner only. Never alter a frame or issue a command.
import { registerHooks } from 'node:module';
const variant = process.env.C3_CONTROL;
if (!['omit', 'literal', 'reader'].includes(variant)) throw Error('Unknown C3 control');
if (process.env.SIC_REPLAY_CHILD === '1')
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      const reader = variant === 'reader';
      if (!url.endsWith(reader ? '/sic/motion-study.ts' : '/sic/motion-transfer.ts')) return result;
      const anchor = reader ? 'trigger && m.surfaceReading && m.inherited' : 'const memory = prior?.memory;';
      const src = String(result.source);
      if (src.split(anchor).length !== 2) throw Error('Changed C3 control site');
      const control =
        variant === 'omit' ? 'delete memory.surfaceProof' : 'delete memory.surfaceProof.concept';
      result.source = src.replace(
        anchor,
        reader
          ? 'false'
          : 'let memory=prior?.memory; if(memory?.surfaceProof?.concept){memory=structuredClone(memory);' +
              control +
              ';}',
      );
      return result;
    },
  });
