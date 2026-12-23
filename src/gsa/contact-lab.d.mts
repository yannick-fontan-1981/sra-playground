import type {Board,Prediction} from './autonomous.ts';
export class ContactLab {
 boundary():void;
 credit():void;
 propose(board:Board,busy?:boolean):Prediction|undefined;
}
