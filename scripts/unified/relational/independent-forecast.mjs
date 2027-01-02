// Forecast time. No projector, private world model or command.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {directory,seal} from './anticipation-log.mjs';
import {arms,variants,room,before} from './contract-forecast.mjs';
import {draw,history} from './independent-vocabulary.mjs';

export const first=directory+'U927b-proposals.json.gz';
export async function propose(revision,write=false){
  if(write)assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),revision);
  const vocabulary=history(),{seal:seed,rows}=draw(revision,vocabulary);
  const bundle=await room(),{answers,measurements}=await before(rows,bundle);
  const saved=seal(first,{revision,seed,manifest:bundle.manifest,arms,variants,rows,
    vocabulary,answers},measurements,write);
  console.log(saved.sealedAt,saved.hash,bundle.manifest.seal,rows.length,
    Object.keys(answers).length,Object.keys(arms).length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await propose(process.argv[2],process.argv[3]==='--write');
