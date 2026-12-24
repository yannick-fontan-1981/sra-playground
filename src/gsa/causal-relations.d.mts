import type {Board,Prediction} from './autonomous.ts';
export class RelationSearch {
 constructor(detours?:(model:unknown,budget:number)=>unknown);
 landmarks(proposal?:Prediction):unknown;
 boundary():void;
 propose(board:Board):Prediction|undefined;
}
