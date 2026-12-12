// Encode the exact opening raster with a 16-entry PLTE and two pixels per byte.
import {crc32,deflateSync} from 'node:zlib';
import {game} from './engine.mjs';
const u32=v=>{const b=Buffer.alloc(4); b.writeUInt32BE(v); return b;};
function chunk(name,bytes=Buffer.alloc(0)) {
  const data=Buffer.concat([Buffer.from(name),bytes]);
  return Buffer.concat([u32(bytes.length),data,u32(crc32(data))]);
}
export function openingPNG(scale=1) {
  if(!Number.isInteger(scale)||scale<1||scale>16) throw Error('scale');
  const {frame,palette}=game().observe();
  const side=64*scale, stride=1+side/2;
  const raw=Buffer.alloc(side*stride);
  for(let y=0;y<side;y++) for(let x=0;x<side;x++) {
    const v=frame[Math.floor(y/scale)][Math.floor(x/scale)];
    raw[y*stride+1+(x>>1)]|=v<<(x%2?0:4);
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(side),u32(side),Buffer.from([4,3,0,0,0])])),
    chunk('PLTE',Buffer.from(palette.map(c=>c.slice(1)).join(''),'hex')),
    chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND'),
  ]);
}
