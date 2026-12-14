// Experimental arm only. Keep the same observations, motor and controls.
import '../rs08h/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const edit = (tag, body) => {
      const source = String(m.source).replaceAll('\r', '');
      assert.equal(source.split(tag).length, 2);
      return { ...m, source: source.replace(tag, body) };
    };
    if (url.endsWith('/rs05k3/levels.mjs'))
      return edit('const target=board.levelCount;', 'const target=Math.min(3,board.levelCount);');
    if (url.endsWith('/sic/motion-study.ts')) {
      if (String(m.source).includes('model.guidingControls =')) return m;
      const tag = '  let route: RelayStep[] | undefined;';
      return edit(
        tag,
        '  if(model.gates.length>1)model.guidingControls=model.gates.map(g=>g.control!);\n' + tag,
      );
    }
    return m;
  },
});
