// P14 · full ordinary Chromium visit, evidence navigation and independent image checks.
// The P13 checks stay intact for the three regression witnesses.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

function viewer(input, output) {
  execFileSync(process.execPath,[fileURLToPath(new URL('../pass-13/viewer.mjs',import.meta.url)),input,output]);
  let code=readFileSync(output,'utf8');
  const replace=(anchor,after)=>{
    assert.equal(code.split(anchor).length,2,anchor);
    code=code.replace(anchor,()=>after);
  };
  replace('const focus={HANO:', 'const focus={MIND:Array.from({length:93},(_,i)=>i+1),HANO:');
  replace("expected.includes(game==='HANO' && m[4]", "expected.includes((game==='HANO'||game==='MIND') && m[4]");
  writeFileSync(output,code);
}

function norm(ref) {
  assert.ok(ref?.includes(':epoch:'),ref);
  return ref.slice(ref.indexOf(':epoch:'));
}
function pixels(rows,palette) {
  const hash=createHash('sha256');
  for (const row of rows) for (const index of row) {
    const color=palette[index];
    assert.match(color,/^#[0-9a-f]{6}$/i);
    hash.update(Buffer.from(color.slice(1)+'ff','hex'));
  }
  return hash.digest('hex');
}
// Identify the crop by matching every pixel to the public frames. Require all
// changed pixels and every site used by the observation at native resolution.
function measure(r) {
  const {proof,completed,reasoning}=r.summary;
  const before=r.publicBefore.frame, after=r.publicAfter.frame;
  const at='MIND A'+r.sequence;
  assert.equal(proof.action,r.sequence,at);
  const h=proof.before.length, w=proof.before[0].length;
  assert.equal(!!proof.after,!completed,at);
  if(completed) assert.equal(proof.label,'Submitted arrangement',at);
  const test=(tile,frame,x,y)=>tile.every((line,j)=>line.length===w&&line.every((v,i)=>frame[y+j]?.[x+i]===v));
  const origins=[];
  for(let y=0;y+h<=before.length;y++) for(let x=0;x+w<=before[0].length;x++){
    if(test(proof.before,before,x,y) && (completed || test(proof.after,after,x,y))) origins.push([x,y]);
  }
  assert.equal(origins.length,1,at+' unique 1:1 image match');
  const [[x,y]]=origins, extent=[x+1,y+1,x+w,y+h];
  if(completed) return {extent};
  assert.equal(proof.after.length,h,at);
  const inside=(i,j)=>i>=x && i<x+w && j>=y && j<y+h;
  let changedPixels=0;
  before.forEach((line,j)=>line.forEach((v,i)=>{
    if(v!==after[j][i]){
      changedPixels++;
      assert.ok(inside(i,j),at+' missing changed pixel '+[i+1,j+1]);
    }
  }));
  const sites=[];
  function visit(value) {
    if(!value || typeof value!=='object') return;
    if(value.kind==='site' && value.unit==='pixel'){
      const {column:a,row:b}=value;
      assert.ok(inside(a-1,b-1),at+' omitted site '+[a,b]);
      assert.notEqual(proof.before[b-1-y][a-1-x],proof.after[b-1-y][a-1-x],at+' unchanged site');
      sites.push([a,b]);
    } else Object.values(value).forEach(visit);
  }
  visit(reasoning.finding);
  assert.ok(changedPixels && sites.length,at);
  return {extent,changedPixels,sites};
}
async function check(dir) {
  const report=JSON.parse(readFileSync(join(dir,'MIND-ordinary.json'),'utf8'));
  assert.ok(report.verified);
  assert.deepEqual(report.actionCounts,[8,8,15,20,18,24]);
  assert.equal(report.rows.length,93);
  assert.equal(report.proofs.length,93);
  const native=[];
  for await(const line of createInterface({input:createReadStream(join(dir,'native.jsonl.audit.jsonl'))})){
    if(!line.trim()) continue;
    const r=JSON.parse(line);
    if(r.kind!=='action'||(r.game??r.code)!=='MIND') continue;
    const {choice,reasoning,proof}=r.summary;
    assert.equal(r.sequence,native.length+1);
    assert.equal(choice.capturedAt.observationRef,r.decisionRef);
    assert.equal(choice.capturedAt.sequence,native.length);
    assert.equal(reasoning.evidenceRef,r.receipt.nativeCheck.observationRef);
    native.push({before:r.decisionRef,returned:reasoning.evidenceRef,proof,palette:r.publicBefore.palette,crop:measure(r)});
  }
  assert.equal(native.length,93);
  assert.equal(report.links.length,540);
  const pictures=[];
  for(const [index,row] of report.rows.entries()){
    const n=index+1, src=native[index];
    const links=report.links.filter(link=>link.from===n);
    assert.equal(links.length,row.links.length,'unvisited button A'+n);
    assert.ok(links.length && links.every(link=>link.listed));
    const observed=links.map(l=>l.target-Number(l.label.startsWith('Board before action ')));
    assert.deepEqual(observed.sort((a,b)=>a-b),report.targets[index].expected.slice().sort((a,b)=>a-b));
    for (const [i,link] of links.entries()) {
      assert.equal(link.i,i);
      assert.ok(link.verified);
      assert.equal(link.label,row.links[i].label);
      const before=link.label.startsWith('Board before action ');
      assert.ok(before?link.target<=n:link.target<n);
      assert.equal(norm(link.title),norm(native[link.target-1][before?'before':'returned']));
    }
    const seen=report.proofs.find(p=>p.sequence===n);
    assert.equal(seen.level,row.level);
    const {proof,palette}=src;
    const canvases=seen.canvases.filter(c=>c.visible);
    const frames=[proof.before,proof.after].filter(Boolean);
    const hashes=frames.map(rows=>pixels(rows,palette));
    const at=canvases.findIndex((_,i)=>frames.every((frame,k)=>{
      const c=canvases[i+k];
      return c?.rgba===hashes[k] && c.width===frame[0].length && c.height===frame.length;
    }));
    assert.ok(at>=0,'A'+n+' visible canvas differs from native proof');
    const picture={sequence:n,level:row.level,capture:seen.capture,label:proof.label,...src.crop,
      labels:canvases.slice(at,at+frames.length).map(c=>c.label)};
    if(proof.after) {
      assert.notEqual(hashes[0],hashes[1]);
      if(row.fields[2].composed) {
        const displayed=[...row.fields[2].text.matchAll(/pixel \((\d+),\s*(\d+)\)/g)].map(([,a,b])=>[+a,+b]);
        assert.deepEqual(displayed,picture.sites,'A'+n+' result coordinates');
      }
    }
    pictures.push(picture);
  }
  assert.equal(pictures.filter(p=>p.changedPixels).length,87);
  assert.equal(pictures.flatMap(p=>p.sites??[]).length,99);
  writeFileSync(join(dir,'MIND-pictures.json'),JSON.stringify(pictures,null,2)+'\n');
  console.log('MIND: 540 links, 87 full-resolution pairs including 99 changed sites, 6 submitted arrangements.');
}
const [mode,path,out]=process.argv.slice(2);
if (mode==='viewer') viewer(path,out);
else if (mode==='check') await check(path);
else throw Error('Expected viewer INPUT OUTPUT or check DIR');

