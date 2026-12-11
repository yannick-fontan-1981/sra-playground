import {readFileSync} from 'node:fs';
const file=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const bundle=['../tableaux.mjs','../humain-v2/logic.mjs','board.mjs','engine.mjs','view.mjs']
  .map(name=>file(name).replace(/^import .+;$/gm,'').replace(/^export /gm,'')).join('\n');
const page=file('index.html').replace('<script type="module" src="./view.mjs"></script>',
  ()=>'<script type="module">\n'+bundle+'</script>');
if(/\bsrc=|^import |^export |<button|<svg|fillText|strokeText|<img|<p>/m.test(page)) throw Error('Unexpected UI');
new Function(bundle);
process.stdout.write(page);
