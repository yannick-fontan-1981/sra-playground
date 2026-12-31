import {pathToFileURL} from 'node:url';
import {arms,stocks} from './endowment-study.mjs';
import {study} from './inquiry-study.mjs';

const link=(k='model',reuse=true,factor=true,singleRank=true)=>{
  const {resources,...other}=arms[k];
  return {...other,resources:{...resources,reuse,factor,singleRank}};
};
export const settings=Object.freeze({
  model:link(),direct:link('direct'),permuted:link('permuted'),cold:link('cold'),mixed:link('mixed'),
  full:link('full'),all:link('fullmemory'),first:link('first'),unlinked:link('unlinked'),
  isolated:link('isolated'),withdrawn:link('withdrawn'),
  before:link('model',false,false,false),
  reuse:link('model',true,false,false),factor:link('model',false,true,false),
  rank:link('model',false,false,true),reusefactor:link('model',true,true,false),
  reuserank:link('model',true,false,true),factorrank:link('model',false,true,true)
});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await study(process.argv[2],process.argv[3].split(','),[...stocks()],settings,
    (_,arm)=>['model','before','cold','mixed','full'].includes(arm));
