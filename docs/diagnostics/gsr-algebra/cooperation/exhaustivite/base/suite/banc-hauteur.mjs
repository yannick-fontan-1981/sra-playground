// Seulement dans le processus du banc. Même code des contrats et juges,
// remplacer le moteur B23 par la compilation B267 sauf dans le validateur.
import {register} from 'node:module'
import {isMainThread} from 'node:worker_threads'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const url=file=>new URL(file,import.meta.url).href
export async function resolve(specifier,context,next){
  const resolved=await next(specifier,context)
  if(resolved.url===url('strates.mjs')&&context.parentURL!==url('hauteur.mjs'))
    return {url:url('hauteur.mjs'),shortCircuit:true}
  return resolved
}

if(isMainThread&&process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const test=process.argv[2]
  assert(['controle-retraits-communs','controle-representation','controle-conversions',
    'controle-regles-gi02','controle-chemins-gi02','controle-limites-ga03'].includes(test))
  register(import.meta.url)
  assert.equal((await import('./strates.mjs')).program,(await import('./hauteur.mjs')).program)
  await import(url(test+'.mjs'))
}
