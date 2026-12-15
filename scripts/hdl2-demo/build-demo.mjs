import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const options={modules:path.resolve(here,'../../src/games/hdl2'),out:path.resolve(here,'../../public/demos/HDL2-demo.html'),witnesses:null};
for(let i=2;i<process.argv.length;i++){
  const flag=process.argv[i];
  if(flag==='--help'){console.log('node build-demo.mjs --modules <native HDL2 directory> --out <HDL2-demo.html> [--witnesses <JSON file or directory>]');process.exit(0);}
  const key=flag.slice(2);if(!Object.hasOwn(options,key)||!process.argv[i+1])throw new Error('Unknown argument: '+flag);
  options[key]=path.resolve(process.argv[++i]);
}
const names=['engine.mjs','levels.mjs','render.mjs','campaign.mjs'];
const source=Object.fromEntries(names.map(name=>[name,fs.readFileSync(path.join(options.modules,name),'utf8')]));
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const sourceHashes=Object.fromEntries(names.map(name=>[name,sha(source[name])]));
function body(name){return source[name].replace(/^import .*?;\s*$/mg,'').replace(/^export \{[^\n]*\};?\s*$/mg,'').replace(/^export default [^\n]*;?\s*$/mg,'').trim();}
const bundled=`const EngineModule=(()=>{${body('engine.mjs')}\nreturn {HDL2Engine,platePressed,gateOpen};})();\nconst LevelsModule=(()=>{${body('levels.mjs')}\nreturn levels;})();\nconst RenderModule=(()=>{const {platePressed,gateOpen}=EngineModule;${body('render.mjs')}\nreturn {frame,paint,PALETTE};})();\nconst CampaignModule=(()=>{const {HDL2Engine}=EngineModule;const renderFrame=RenderModule.frame;${body('campaign.mjs')}\nreturn HDL2Game;})();`;
let witnesses=[];
if(options.witnesses){
  const stat=fs.statSync(options.witnesses);
  const files=stat.isDirectory()?fs.readdirSync(options.witnesses).filter(n=>n.endsWith('.json')).sort().map(n=>path.join(options.witnesses,n)):[options.witnesses];
  for(const file of files){
    const raw=JSON.parse(fs.readFileSync(file,'utf8'));
    const entries=Array.isArray(raw)?raw:(raw.levels||raw.witnesses||[raw]);
    for(const entry of entries){
      const actions=[entry.actions,entry.commands,entry.solution].find(Array.isArray);
      if(!Array.isArray(actions))continue;
      const level=Number(entry.level??(Number.isInteger(entry.levelIndex)?entry.levelIndex+1:NaN));
      if(!Number.isInteger(level)||level<1||level>8)throw new Error('Witness requires level 1–8: '+file);
      const normalized=actions.map(action=>{
        if(Number.isInteger(action)&&action>=1&&action<=7)return action;
        const id=action.action??action.id;
        if(!Number.isInteger(id)||id<1||id>7)throw new Error('Invalid witness action in '+file);
        if(id!==6)return id;
        const data=action.data||action;
        if(!Number.isInteger(data.x)||!Number.isInteger(data.y)||data.x<0||data.x>63||data.y<0||data.y>63)throw new Error('Invalid witness click in '+file);
        return {action:6,x:data.x,y:data.y};
      });
      if(witnesses.some(w=>w.level===level))throw new Error('Duplicate witness for level '+level);
      witnesses.push({level,actions:normalized});
    }
  }
  witnesses.sort((a,b)=>a.level-b.level);
}
const metadata={game:'HDL2',format:'standalone-demo-v1',sourceDigest:sha(names.map(n=>n+'\n'+source[n]).join('\n')),sourceHashes};
let html=fs.readFileSync(path.join(here,'demo-shell.html'),'utf8');
html=html.replace('/*__NATIVE_MODULES__*/',bundled).replace('/*__METADATA__*/',JSON.stringify(metadata)).replace('/*__WITNESSES__*/',JSON.stringify(witnesses));
fs.mkdirSync(path.dirname(options.out),{recursive:true});fs.writeFileSync(options.out,html);
console.log(JSON.stringify({file:options.out,bytes:Buffer.byteLength(html),sourceDigest:metadata.sourceDigest,witnesses:witnesses.map(w=>({level:w.level,actions:w.actions.length}))},null,2));
