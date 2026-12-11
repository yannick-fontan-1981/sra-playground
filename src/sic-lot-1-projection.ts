type Field = 'reason'|'expectation'|'result';
type Column = { id:string; candidate:string|null; verdict:string; reviewNotes:string };
type Entry = { sequence:number; fields:Record<Field,Column> };
type Session = { code:string; sourceSha:string; actions:readonly Entry[]; artifacts:Readonly<Record<string,string>> };
export type ReadingPatch = {
  schema:'sic.field-comparison.v3'; code:string; sourceSha:string;
  recheckSha256?:string; viewerSha256:string; proofSha256:string; notes:string[];
  fields:[number,Field,string,string,number,string?][];
};
export function applyReading<T extends Session>(session:T, patch:ReadingPatch, viewerDigest:string, directory:'third'|'fourth'|'fifth'|'sixth'|'seventh'|'eighth'|'ninth'|'tenth'='third'):T {
  if(patch.schema!=='sic.field-comparison.v3' || patch.sourceSha!==session.sourceSha || patch.code!==session.code
    || !/^[a-f0-9]{64}$/.test(viewerDigest) || patch.viewerSha256!==viewerDigest
    || !/^[a-f0-9]{64}$/.test(patch.proofSha256) || !Array.isArray(patch.notes) || !Array.isArray(patch.fields))
    throw Error('The comparison is not for this exact session.');
  if(patch.recheckSha256!==undefined&&(directory!=='sixth'&&directory!=='seventh'&&directory!=='eighth'&&directory!=='ninth'&&directory!=='tenth'||!/^[a-f0-9]{64}$/.test(patch.recheckSha256)))
    throw Error('Invalid supplementary evidence.');
  const seen=new Set<string>();
  const actions=session.actions.map(x=>({...x,fields:{...x.fields}}));
  for(const [number,field,id,text,note,original] of patch.fields) {
    const action=actions[number-1], previous=action?.fields[field], reviewNotes=patch.notes[note];
    if(!Number.isSafeInteger(number) || !action || action.sequence!==number || !['reason','expectation','result'].includes(field)
      || !previous || previous.id!==id || !id || (original===undefined ? previous.verdict!=='rejected'
        : (directory!=='fifth'&&directory!=='sixth'&&directory!=='seventh'&&directory!=='eighth'&&directory!=='ninth'&&directory!=='tenth')||previous.verdict!=='approved'||typeof original!=='string'||!original.trim()
          ||previous.candidate!==original||original===text) || seen.has(id)
      || typeof text!=='string' || !text.trim() || !Number.isSafeInteger(note)
      || typeof reviewNotes!=='string' || !reviewNotes.trim()) throw Error('An exact field cannot be matched.');
    seen.add(id);
    action.fields[field]={...previous,candidate:text,verdict:'approved',reviewNotes};
  }
  return {...session,actions,artifacts:{...session.artifacts,
    ...(patch.recheckSha256?{'Additional native capture':'sixth/'+session.code+'-source-proof.json.gz'}:{}),
    'Reviewed changes':directory+'/'+session.code+'.json.gz'}};
}
