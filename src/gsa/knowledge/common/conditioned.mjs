// Experimental K. The environment emits the public contract alone.
import {record} from '../atlas/catalogue.mjs';
import {roleHistory} from './role-history.mjs';
import {assembleInquiry} from './inquiry.mjs';
import {availability} from './availability.mjs';

export function createInquiry({roles={},access={},...settings}={}){
  record(roles,[],['mode','minimum','flat','preserve']);
  if(settings.resources)throw Error('External evidence is not an input');
  record(access,[],['anticipate','temporary','group','infer','reopen','monitor','parts','selective','feasible','regions','distributed','bind','inverse','observe','scoped','cover','protect','bypass']);
  const options={anticipate:false,temporary:false,group:true,infer:true,reopen:true,monitor:false,parts:true,selective:false,feasible:false,regions:false,distributed:false,bind:false,inverse:false,observe:false,scoped:false,cover:false,protect:false,bypass:false,...access};
  if(!Object.values(options).every(x=>typeof x==='boolean'))throw Error('Unknown availability control');
  const store=roleHistory({...roles,direct:!!settings.direct});
  const layer=availability(options);
  if(options.protect||options.bypass)layer.effects={
    occupy:(requests,context,ordinary)=>ordinary(requests,{...context,contingencies:options})
  };
  const k=assembleInquiry(settings,undefined,undefined,store,layer);
  return Object.freeze({...k,recalled:store.release,retention:store.facts});
}
