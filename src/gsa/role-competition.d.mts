import type {Board,Prediction} from './autonomous.ts';
export class Competition {
 boundary():void;
 credit():void;
 propose(board:Board):Prediction|undefined;
}
