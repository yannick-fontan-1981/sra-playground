import assert from 'node:assert/strict'
export const bin=x=>x.toString(2)
export function ratio([a,b],n,d){
  const v=x=>x.startsWith('-')?-BigInt('0b'+x.slice(1)):BigInt('0b'+x)
  assert(v(b)>0n)
  assert.equal(v(a)*BigInt(d),v(b)*BigInt(n))
}
