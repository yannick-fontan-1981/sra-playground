// Blinded arm of the chronological replay. The reader, macro transitions,
// action caps and objective are identical, only search guidance changes.
import { registerHooks } from 'node:module';
import { readFileSync, appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { placementSchema } from './universal/placement-schema.mjs';
import { placementRecall, placementFacts } from '../../../../src/sic/algebra/placement-recall.ts';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const { PLACEMENT_ARM: arm, PLACEMENT_CASES: bank } = process.env;
  const cases = bank ? JSON.parse(readFileSync(bank, 'utf8')).cases : [];
  const note = (event) => appendFileSync(process.argv[4] + '.method', JSON.stringify(event) + '\n');
  let palette;
  globalThis.setPalette = (rows) => {
    palette = new Set(rows.flat()).size;
  };
  const schema = arm === 'structural' ? placementSchema(cases) : null;
  globalThis.placementArm = (loads, targets) => {
    if (schema) {
      const answer = schema(
        placementFacts(loads.length, targets.length, palette, 'material', 'mark'),
        'current',
        512,
      );
      note({ arm, loads: loads.length, sites: targets.length, ...answer });
      return answer.status === 'probe' && answer.method === 'assign';
    }
    const decision = placementRecall(
      cases,
      arm,
      placementFacts(loads.length, targets.length, palette, 'material', 'mark'),
    );
    note({ arm, loads: loads.length, sites: targets.length, ...decision });
    return decision.method === 'assign';
  };
  globalThis.roleNote = (ref, usable, transfer, board) =>
    note({
      ref,
      read: !!board,
      usable,
      keys: Object.keys(transfer?.controls ?? {}).length,
      proofs: transfer?.proofs ?? [],
    });
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const replace = (i, o) => {
        const s = String(r.source);
        assert.equal(s.split(i).length, 2, i);
        r.source = s.replace(i, o);
      };
      if (url.endsWith('/sic/context-delivery.ts'))
        replace(
          'const estimate = coupled ?',
          'const estimate = coupled && globalThis.placementArm(loads,targets) ?',
        );
      if (url.endsWith('/sic/context-route.ts')) {
        replace(
          '    const board = readBoard(rows);',
          '    globalThis.setPalette(rows); const board = readBoard(rows);',
        );
        replace(
          'if (!board || !confirms(board, rows)) return null;',
          'if (!board || !confirms(board, rows)){globalThis.roleNote(ref,false,transfer,board);return null;}',
        );
        replace('    study = {', '    globalThis.roleNote(ref,!!reusable,transfer,board); study = {');
      }
      if (url.endsWith('/games/dim2/backend.ts'))
        replace('crypto.getRandomValues(new Uint32Array(1))[0]!', '1');
      return r;
    },
  });
}
