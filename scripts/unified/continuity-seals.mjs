import {createHash} from 'node:crypto';
export const checksum=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
export const seal=data=>({data,sha256:checksum(data)});
export function open(record){
  if(!record||checksum(record.data)!==record.sha256)throw Error('Invalid archive fingerprint');
  return structuredClone(record.data);
}
