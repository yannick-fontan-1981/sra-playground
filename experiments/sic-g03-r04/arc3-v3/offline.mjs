import {readFileSync} from 'node:fs';
import {openingPNG} from './png.mjs';
const file=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const bundle=['../tableaux.mjs','../humain-v2/logic.mjs','board.mjs','engine.mjs','view.mjs']
  .map(name=>file(name).replace(/^import .+;$/gm,'').replace(/^export /gm,'')).join('\n');
const src="document.addEventListener('DOMContentLoaded',()=>{\n'use strict';\n"+bundle+"\n},{once:true});";
const page=file('index.html')
  .replace('<script type="module" src="./view.mjs"></script>',()=>'<script>\n'+src+'</script>')
  .replace('</style>',()=> 'canvas{background-image:url(data:image/png;base64,'+
    openingPNG().toString('base64')+')}\n</style>');
if(/\bsrc=|^import |^export |<button|<svg|fillText|strokeText|<img|<p>/m.test(page)) throw Error('Unexpected UI');
new Function(src);
process.stdout.write(page.trimEnd());
