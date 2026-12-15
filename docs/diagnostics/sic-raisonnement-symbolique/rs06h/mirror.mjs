import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Reflect public feedback and invert only the corresponding coordinate of the issued click.
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
      const src = String(r.source),
        token = 'const game=request=>games.dispatch(request);';
      assert.equal(src.split(token).length, 2);
      r.source = src.replace(
        token,
        `let width;
 const game=async request=>{
 const mapped=request.type==='action'&&request.actionId===6?{...request,data:{...request.data,x:width-1-request.data.x}}:request;
 const b=await games.dispatch(mapped);
 width=b.frame[0].length;
 const mirror=rows=>rows.map(row=>row.slice().reverse());
 return {...b,frame:mirror(b.frame),frames:b.frames.map(mirror)};
 };`,
      );
    }
    return r;
  },
});
