// Closed public witness. No imports, case list, solution coordinates or host access.
// Knows the shape grammar. Learns the glyphs and checks their echoes in each episode.
function panels(f) {
  const found = [];
  for (let y = 0; y + 10 < f.length; y++) {
    for (let x = 0; x < f[y].length; x++) {
      const ink = f[y][x];
      if (ink === f[0][0] || f[y][x-1] === ink) continue;
      let w = 1;
      while (f[y][x+w] === ink) w++;
      if (![9,11,13,15,19].includes(w)) continue;
      if (f[y+1][x+1] === ink) continue;
      const right = x+w-1;
      if (!f.slice(y,y+11).every(row => row[x] === ink && row[right] === ink)) continue;
      if (!f[y+10].slice(x,x+w).every(p => p === ink)) continue;
      found.push({ x: (x+right)/2, y: y+5, w, ink });
    }
  }
  return w => found.filter(b => b.w === w).sort((a,b) => a.x-b.x);
}

function glyph(f, b, dx=0) {
  const fill = f[b.y-4][b.x];
  const cells = f.slice(b.y-2,b.y+3).flatMap(r => r.slice(b.x+dx-2,b.x+dx+3));
  return cells.map(c => c === fill ? '.' : '*').join('');
}

// Follow a wire by continuity from the key to a unique socket. A foreign
// crossing can interrupt one straight segment for one pixel.
function connected(f, b, sockets) {
  const stack = [[b.x,b.y-6]], visited = new Set(), ends = new Set();
  const same = (x,y) => f[y]?.[x] === b.ink;
  while (stack.length) {
    const [x,y] = stack.pop(), key = y*f[0].length+x;
    if (visited.has(key) || !same(x,y) || y >= b.y-5) continue;
    visited.add(key);
    sockets.forEach((s,i) => {
      if (y === s.y+6 && Math.abs(x-s.x) < s.w/2) ends.add(i);
    });
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const d = same(x+dx,y+dy) ? 1 : 2;
      if (d === 1 || (same(x-dx,y-dy) && same(x+2*dx,y+2*dy)))
        stack.push([x+d*dx,y+d*dy]);
    }
  }
  return ends.size === 1 ? [...ends][0] : null;
}

export function see(packet) {
  const f = packet.frame, ofWidth = panels(f);
  const sockets = ofWidth(13), common = ofWidth(19), separate = ofWidth(9);
  if (sockets.length !== 2 || !(common.length === 1 || separate.length === 2))
    throw Error('Unresolved display geometry');
  const buttons = ofWidth(11).map(b => ({ x:b.x, y:b.y,
    fork: f[b.y-3][b.x-2] === b.ink && f[b.y-3][b.x+2] === b.ink,
    link: connected(f, b, sockets) }));
  return {
    samples: sockets.map(s => glyph(f,s)), buttons,
    tiles: ofWidth(15).map(t => ({ x:t.x, y:t.y, marks:[glyph(f,t,-3),glyph(f,t,3)] })),
    wide: !common.length,
    echo: common.length ? [-5,5].map(dx => glyph(f,common[0],dx)) : separate.map(s => glyph(f,s)),
  };
}

const click = ({x,y}) => ({id:6, data:{x,y}});
const pick = (b,reason,details={}) => ({ action: b ? click(b) : null, reason, ...details });
const echoOK = v => !v.wide && v.echo[0] === v.echo[1];
const same = (a,b) => a && a.x === b.x && a.y === b.y;

// Memory contains only perceptions of receipts and our own clicks.
export function decide(views, actions) {
  const now = views.at(-1), sample = views[0].samples;
  const known = mark => sample.includes(mark);
  if (sample[0] === sample[1]) return pick(null,'samples-undistinguished');
  if (actions.length <= 2) {
    for (let i=0; i<actions.length; i++) {
      const b = views[i].buttons[0], returned = views[i+1];
      if (!same(b,actions[i].data) || !echoOK(returned) || sample[b.link] !== returned.echo[0])
        return pick(null,'calibration-refuted');
    }
    if (now.buttons.length === 1) return pick(now.buttons[0],'learn-echo');
    return match(sample,'verify-tile-order');
  }
  if (actions.length === 3) return pick(now.buttons.find(k => k.fork),'open-fork');
  const opening = views[3].buttons.find(b => same(b,actions[3].data));
  const first = views[4], valid = echoOK(first) && known(first.echo[0]);
  const diagnosis = valid ? 'clear' : echoOK(first) ? 'unreadable' : 'contradiction';
  if (actions.length === 4) {
    if (!valid)
      return pick(now.buttons.find(b => !same(b,opening)), 'independent-reading', {diagnosis});
    if (opening.link === null) return pick(null,'missing-first-link');
    const informative = now.buttons.filter(b => b.link !== null && b.link !== opening.link);
    if (informative.length !== 1) return pick(null,'unresolved-links');
    return pick(informative[0], same(informative[0],opening) ? 'repeat' : 'switch',
      {diagnosis, established:opening.link, missing:informative[0].link});
  }
  if (now.wide) return match(now.echo, 'consume-independent');
  const second = first.buttons.find(b => same(b,actions[4].data));
  const marks = [null,null];
  if (valid && opening.link !== null) marks[opening.link] = first.echo[0];
  if (echoOK(now) && known(now.echo[0]) && second.link !== null) {
    if (marks[second.link] && marks[second.link] !== now.echo[0])
      return pick(null,'refuted');
    marks[second.link] = now.echo[0];
  }
  return match(marks, 'consume-both');

  function match(marks, reason) {
    const seen = marks.map(known);
    if (!seen.every(Boolean)) return pick(null,'incomplete',{seen});
    const choices = now.tiles.filter(t => t.marks.every((m,i) => m === marks[i]));
    return pick(choices.length === 1 ? choices[0] : null, reason, {seen});
  }
}

export function subject() {
  const views = [], actions = [];
  return packet => {
    views.push(see(packet));
    const result = decide(views,actions);
    if (result.action) actions.push(structuredClone(result.action));
    return result;
  };
}
