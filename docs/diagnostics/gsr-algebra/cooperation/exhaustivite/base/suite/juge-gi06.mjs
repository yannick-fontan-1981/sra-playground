import {seq,event,history} from './juge-gi03.mjs'
import {prepare} from './plan-gi06.mjs'

export const memory=(id,payload={},game='source',uses=[])=>event(id,{},{
  ...payload,artifact:{raw:!uses.length,game,family:game,uses,claims:[id]}})
export function model(signals,initial,goals,transitions,extra={}){
  const actions=Object.keys(transitions),size=signals.length
  const responses=actions.flatMap(a=>seq(size).map(x=>[x,a,transitions[a][x]]))
  return {size,signals,first:signals[initial[0]],initial,goals,actions,responses,
    links:[],holds:[],objects:[],...extra}
}
export const prepareTest=(spec,records=[],budget=512,policy={})=>
  prepare(history(records),{target:'target',...policy},spec,budget)
