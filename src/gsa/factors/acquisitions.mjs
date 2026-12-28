// Distinguish credit from mere coverage. A reusable instrument may
// satisfy several requirements successively. Independence is tested by
// a visible release, then a change of setting and a fresh observation.
// A restored demand takes precedence over a historical confirmation.
import {separation} from './opportunity.mjs';

export function readiness(item){
  return item.verified!=null?'retained':item.proof!=null?'released':'covered';
}

export function considerSharing(item,{visible,modifies,retarget,observable}){
  const status=readiness(item);
  const clear=status!=='covered',independent=status==='retained';
  // Premature sharing, a controlled intervention and the reuse of a
  // confirmed resource are distinct proposals.
  const probe=clear&&!independent&&visible&&modifies&&observable;
  const split=probe?separation(['relatched','kept']):0;
  const gain=independent?Number(retarget):probe?split:modifies&&!clear?-1:0;
  return {status,probe,retarget,split,gain,contact:item.contact,
    released:item.proof,retained:item.verified};
}

export function checkAcquisition(item,ref,{vacant,requested,changed}){
  if(ref==null)return;
  const {contact,proof:first,verified}=item;
  if(requested)return {event:'returned',contact,first,...verified!=null&&{revoked:verified}};
  if(!vacant||ref===contact)return;
  if(first==null){
    item.proof=ref;
    item.unmodified=changed===false;
    return {event:'vacated',contact,afterChange:changed};
  }
  if(changed===false)item.unmodified=true;
  if(changed===true&&item.unmodified&&verified==null&&first!==ref){
    item.verified=ref;
    return {event:'retained',contact,first,afterChange:true};
  }
}
