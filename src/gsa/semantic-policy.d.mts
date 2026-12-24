import type {Board,Prediction} from './autonomous.ts';
export class SemanticPolicy {
  continuous:boolean;
  boundary():void;
  propose(board:Board):Prediction|undefined;
}
