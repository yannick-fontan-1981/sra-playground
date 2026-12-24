import type { Board } from '../sic/context-board.ts';

export class RoleRepair {
  constructor(world?:unknown);
  reset():void;
  propose(b:Board,budget:number,ref:string):{board:Board; steps:number[]}|undefined;
  trace(b:Board,steps:number[],ref:string):unknown;
  receive(b:Board,t:Board,steps:number[],source:string,ref:string):Board|undefined;
}
