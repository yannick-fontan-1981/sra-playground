import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { openDialogue } from './dialogue.mjs';
import { geometry, projection, reviewTransition } from './geometry.mjs';

export function diagram(view, boxes = [], simulate = false) {
  if (view.summary && view.terminal) {
    const panel=(board,x,title)=>diagram({id:view.id,before:board})
      .replace('width="740"','x="'+x+'" width="740"').replace('Avant le geste',title);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1496" height="788" viewBox="0 0 1496 788">'+
      panel(view.before,0,'Avant le clic')+panel(view.terminal,756,
        view.summary.distinctImage ? 'Image '+view.summary.distinctImage+' / '+view.summary.images : 'Retour final')+'</svg>';
  }
  const board = view.after ?? view.before ?? view;
  const {frame, palette} = board;
  const [code, level, step] = view.id.split('/');
  if (simulate) assert(!view.free && !view.after && view.hidSimulation?.route.status==='projected',
    'Aucun trajet projeté pour cette vue');
  const label = simulate ? 'Trajet simulé' : view.after ? 'Après le geste' : view.instant ? 'Image ' + view.instant : 'Avant le geste';
  const parts = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="740" height="788" viewBox="0 0 740 788">',
    '<rect width="740" height="788" fill="#101921" rx="20"/>',
    '<g font-family="Segoe UI, Arial, sans-serif">',
    '<text x="56" y="47" font-weight="700" font-size="26" fill="#f5f8fa">'+code+'   ·   Niveau '+level+'   ·   Geste '+step+'</text>',
    '<text x="696" y="46" text-anchor="end" fill="#79e7d1" font-size="20">'+label+'</text>',
    '<g fill="#b7c6d2" font-size="15" text-anchor="middle">',
  ];
  for (let i=0;i<64;i+=4) {
    parts.push('<text x="'+(61+i*10)+'" y="83">'+i+'</text>',
      '<text x="31" y="'+(106+i*10)+'">'+i+'</text>');
  }
  parts.push('<text x="717" y="83">x</text><text x="31" y="765">y</text></g></g>',
    '<g transform="translate(56 96)" shape-rendering="crispEdges">',
    '<rect x="-1" y="-1" width="642" height="642" fill="#506275"/>');
  for (const [y,row] of frame.entries()) {
    for(let x=0;x<row.length;) {
      let end=x+1;
      while(end<row.length && row[end]===row[x]) end++;
      const color = palette[row[x]];
      assert(/^#[\da-f]{6}$/i.test(color));
      parts.push('<rect x="'+(10*x)+'" y="'+(10*y)+'" width="'+(10*(end-x))+'" height="10" fill="'+color+'"/>');
      x=end;
    }
  }
  for (const [x,y,r,b] of boxes) {
    assert([x,y,r,b].every(n=>Number.isInteger(n) && n>=0 && n<64) && x<=r && y<=b);
    parts.push('<rect x="'+(10*x)+'" y="'+(10*y)+'" width="'+(10*(r-x+1))+'" height="'+(10*(b-y+1))+'" fill="none" stroke="#ff64cb" stroke-width="3"/>');
  }
  if (simulate) {
    const {anchor,route}=view.hidSimulation;
    const points=[anchor,...route.path].map(([x,y])=>[10*x,10*y]);
    parts.push('<g shape-rendering="geometricPrecision" font-family="Segoe UI,Arial" text-anchor="middle">',
      '<polyline fill="none" stroke="#171722" stroke-width="7" points="'+points.join(' ')+'"/>',
      '<polyline fill="none" stroke="#ffb044" stroke-width="4" stroke-dasharray="7 4" points="'+points.join(' ')+'"/>');
    points.forEach(([x,y],i)=>{
      if (i) parts.push('<circle cx="'+x+'" cy="'+y+'" r="17" fill="#ffb044" stroke="#161a20" stroke-width="3"/>',
        '<text x="'+x+'" y="'+(y+7)+'" fill="#15181e" font-weight="700" font-size="21">'+i+'</text>');
    });
    parts.push('<text x="320" y="670" font-size="17" fill="#fdc471">Ordre des clics envisagés · Terrain supposé fixe</text></g>');
  }
  return parts.join('') + '</g></svg>';
}

if (import.meta.main) {
  const {HID_CAPTURE, HID_JOURNAL} = process.env;
  assert(HID_CAPTURE && HID_JOURNAL);
  const input = JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''));
  const target = process.argv[2];
  const sharp = target?.endsWith('.png') && createRequire(import.meta.url)('sharp');
  const view = await openDialogue(HID_CAPTURE,HID_JOURNAL)(input);
  // Keep new teaching hypotheses separate from the frozen AN228c packet.
  if (view.before && !view.free && !view.after && !view.summary) {
    const tick=Number(view.before.ticket.split('/')[1]);
    view.hidHypotheses = geometry(view.before.frame,tick);
    view.hidSimulation = projection(view.before.frame,tick);
  }
  if (view.after && !view.branch) {
    const review = reviewTransition(view.before,view.after);
    view.hidEvidence = review.evidence;
    view.hidRedistribution = review.redistribution;
    view.hidIndirect = review.indirect;
  }
  if (target && (view.before || view.after || view.frame)) {
    assert(!view.summary || view.terminal,'Aucune image distincte avant la transition');
    const svg = diagram(view,input.boxes,input.simulate === true);
    if (sharp) await sharp(Buffer.from(svg)).png().toFile(target);
    else writeFileSync(target,svg);
  }
  console.log(JSON.stringify(view,(k,v)=>['palette','frame'].includes(k) && Array.isArray(v)?undefined:v));
}
