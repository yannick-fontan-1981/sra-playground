// Generate the standalone edition using only the human game and six boards.
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(f,import.meta.url),'utf8');
const script = ['../tableaux.mjs','logic.mjs','play.mjs']
  .map(name => read(name).replace(/^import .+;$/gm,'').replace(/^export /gm,''))
  .join('\n');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>\n'+read('style.css')+'</style>')
  .replace('<script type="module" src="./play.mjs"></script>', () => '<script type="module">\n'+script+'</script>');
if (/^import |^export |\bsrc=|\bhref=|GAME_OVER/m.test(html)) throw Error('Check offline boundary');
process.stdout.write(html);
