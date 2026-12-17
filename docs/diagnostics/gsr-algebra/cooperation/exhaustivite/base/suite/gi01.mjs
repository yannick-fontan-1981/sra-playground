// B120–B122. Trois programmes uniformes positifs E07, sans S ni C.
// Les matrices, circuits et préférences sont des entrées closes explicites.
// L'hôte valide et sérialise ces entrées; il ne choisit pas les témoins.
import {program} from './strates.mjs'

const range = n => Array.from({length:n}, (_,i)=>i)
const chain = n => range(Math.max(0,n-1)).map(i=>[i,i+1])
const bits = {
  Zero:[[0]], One:[[1]],
  Meet:[[0,0,0],[0,1,0],[1,0,0],[1,1,1]],
  Join:[[0,0,0],[0,1,1],[1,0,1],[1,1,1]],
  Equal:[[0,0],[1,1]], Different:[[0,1],[1,0]]
}
const budgetOf = (value, maximum) => {
  if(value===undefined)return maximum
  if(!Number.isSafeInteger(value)||value<0)throw Error('budget entier positif ou nul requis')
  return Math.min(value,maximum)
}
function list(n){return {Attribute:range(n).map(a=>[a]),First:n?[[0]]:[],Last:n?[[n-1]]:[],Next:chain(n)}}

// Toutes les décisions de suppression sont dérivées dans le point fixe.
// Un refus antérieur reste un refus après d'autres suppressions, sous
// l'hypothèse que le prédicat satisfait est croissant.
export const greedyRules = [
  'Less a b,Next a b',
  'Less a c,Less a b,Next b c',
  'Other a b,Less a b',
  'Other b a,Less a b',
  'Probe q,Initial q',
  'Probe q,Query q',
  'Probe t,Mask t a v',
  'Trial q a o,Initial q,Attribute a,One o',
  'Trial q a v,Query q,QueryInput a v',
  'InitialValue v,Initial q,Value q v',
  'QueryValue v,Query q,Value q v',
  'Mask t a o,First t,AllowedStep t,InitialValue o,One o,Attribute a',
  'Trial t t z,Mask t t v,Zero z',
  'Trial t a v,Mask t a v,Other t a',
  'After t a v,AllowedStep t,Value t o,One o,Trial t a v',
  'After t a v,AllowedStep t,Value t z,Zero z,Mask t a v',
  'Mask u a v,After t a v,Next t u,AllowedStep u',
  'Result a v,After t a v,Last t',
  'Done,After t a v,Last t',
  'Decision t v,AllowedStep t,Mask t a b,Value t v'
]
const circuitRules = [
  'Eval q g v,Probe q,Const g v',
  'Eval q g v,Trial q a v,Var g a',
  'Eval q g v,And g l r,Eval q l x,Eval q r y,Meet x y v',
  'Eval q g v,Or g l r,Eval q l x,Eval q r y,Join x y v',
  'Value q v,Output g,Eval q g v'
]
const minimizeCircuit = program([[...greedyRules,...circuitRules]])

function queryFacts(n, candidate){
  if(candidate===undefined)return {Query:[],QueryInput:[]}
  if(!Array.isArray(candidate)||new Set(candidate).size!==candidate.length||candidate.some(a=>!Number.isInteger(a)||a<0||a>=n))
    throw Error('candidat invalide')
  const chosen=new Set(candidate)
  return {Query:[['query']],QueryInput:range(n).map(a=>[a,chosen.has(a)?1:0])}
}
function greedyInput(n,options){
  const allowed=budgetOf(options.maxSteps,n)
  return {...list(n),Initial:[['initial']],AllowedStep:range(allowed).map(a=>[a]),...queryFacts(n,options.candidate)}
}
function uniqueBit(rows,name){
  if(rows.length!==1||rows[0].length!==1||![0,1].includes(rows[0][0]))throw Error('certificat '+name+' incomplet ou contradictoire')
  return rows[0][0]
}
function greedyResult(proof,n,options){
  const initial=uniqueBit(proof('InitialValue'),'initial')
  const membership=options.candidate===undefined?undefined:!!uniqueBit(proof('QueryValue'),'appartenance')
  const decisions=proof('Decision').sort(([a],[b])=>a-b)
  if(!initial)return {status:'complete',satisfiable:false,witness:null,membership,decisions,initialValue:0}
  if(!n)return {status:'complete',satisfiable:true,witness:[],membership,decisions,initialValue:1}
  if(!proof('Done').length){
    if(budgetOf(options.maxSteps,n)===n)throw Error('fin de minimisation non dérivée au budget complet')
    return {status:'interrupted',satisfiable:true,witness:null,membership,decisions,initialValue:1}
  }
  const result=proof('Result').sort(([a],[b])=>a-b)
  if(result.length!==n||result.some(([a,v],i)=>a!==i||![0,1].includes(v)))throw Error('témoin incomplet ou contradictoire')
  return {status:'complete',satisfiable:true,witness:result.filter(([,v])=>v===1).map(([a])=>a),membership,decisions,initialValue:1}
}

/** A monotone Boolean DAG is given, not synthesized by the adapter.
 * gates = [['Var', i], ['Const', 0|1], ['And', earlier, earlier], ...].
 * The output is inclusion-minimal, never claimed minimum-cardinality.
 * maxSteps bounds deletion trials, not milliseconds or E07 rule firings.
 */
export function minimalWitness(gates,output,variableCount,options={}){
  if(!Number.isSafeInteger(variableCount)||variableCount<0)throw Error('nombre de variables invalide')
  if(!Array.isArray(gates)||!Number.isInteger(output)||output<0||output>=gates.length)throw Error('sortie invalide')
  const nodes={Var:[],Const:[],And:[],Or:[]}
  for(const [g,gate] of gates.entries()){
    if(!Array.isArray(gate))throw Error('porte invalide')
    const [op,...args]=gate,binary=op==='And'||op==='Or'
    if(!Object.hasOwn(nodes,op)||args.length!==(binary?2:1))throw Error('porte invalide '+g)
    const bound=binary?g:op==='Var'?variableCount:2
    if(args.some(a=>!Number.isInteger(a)||a<0||a>=bound))throw Error('référence de porte invalide '+g)
    nodes[op].push([g,...args])
  }
  const proof=minimizeCircuit({...greedyInput(variableCount,options),Zero:bits.Zero,One:bits.One,Meet:bits.Meet,Join:bits.Join,
    ...nodes,Output:[[output]]})
  return {...greedyResult(proof,variableCount,options),contract:'monotone-circuit-inclusion-minimal',generators:['E07']}
}

const determinantRules = [
  'Clause i j,Label i x,Label j y,Different x y',
  'Option i j a,Clause i j,Cell i a x,Cell j a y,Different x y',
  'PairBit i j a z,Cell i a x,Cell j a y,Equal x y,Zero z',
  'PairBit i j a o,Cell i a x,Cell j a y,Different x y,One o',
  'Hit q i j a v,Trial q a x,PairBit i j a y,Meet x y v',
  'HitPrefix q i j a v,Hit q i j a v,First a',
  'HitPrefix q i j b v,HitPrefix q i j a x,Next a b,Hit q i j b y,Join x y v',
  'PairOK q i j o,Probe q,Label i x,Label j y,Equal x y,One o',
  'PairOK q i j v,Clause i j,HitPrefix q i j a v,Last a',
  'PairOK q i j z,Probe q,Clause i j,EmptyAttributes,Zero z',
  'PairFirst i j,FirstRow i,FirstRow j',
  'PairNext i j i k,Row i,NextRow j k',
  'PairNext i j k l,NextRow i k,LastRow j,FirstRow l',
  'PairLast i j,LastRow i,LastRow j',
  'All q i j v,PairFirst i j,PairOK q i j v',
  'All q k l v,All q i j x,PairNext i j k l,PairOK q k l y,Meet x y v',
  'Value q v,All q i j v,PairLast i j',
  'Value q o,Probe q,EmptyRows,One o'
]
const minimizeDeterminant=program([[...greedyRules,...determinantRules]])

/** rows is an explicit complete binary observation table; labels is a
 * complete binary target column. For no rows, options.attributes fixes m.
 * family.clauses means exactly: choose a subset meeting every clause.
 * No list of all subsets or of all minimal determinants is claimed.
 */
export function determinants(rows,labels,options={}){
  if(!Array.isArray(rows)||!Array.isArray(labels)||rows.length!==labels.length)throw Error('table ou cibles invalides')
  const n=rows.length,m=n?rows[0]?.length:(options.attributes??0)
  if(!Number.isSafeInteger(m)||m<0||options.attributes!==undefined&&options.attributes!==m)throw Error('nombre attributs invalide')
  if(rows.some(row=>!Array.isArray(row)||row.length!==m||row.some(v=>v!==0&&v!==1))||labels.some(v=>v!==0&&v!==1))
    throw Error('matrice binaire complète requise')
  const proof=minimizeDeterminant({...greedyInput(m,options),...bits,
    Row:range(n).map(i=>[i]),FirstRow:n?[[0]]:[],LastRow:n?[[n-1]]:[],NextRow:chain(n),
    Cell:rows.flatMap((row,i)=>row.map((v,a)=>[i,a,v])),Label:labels.map((v,i)=>[i,v]),
    EmptyRows:n?[]:[[]],EmptyAttributes:m?[]:[[]]})
  const optionsByPair=new Map()
  for(const [i,j,a] of proof('Option')){
    const key=JSON.stringify([i,j])
    if(!optionsByPair.has(key))optionsByPair.set(key,[])
    optionsByPair.get(key).push(a)
  }
  const clauses=proof('Clause').map(pair=>({pair,choices:(optionsByPair.get(JSON.stringify(pair))??[]).sort((a,b)=>a-b)}))
    .sort((a,b)=>a.pair[0]-b.pair[0]||a.pair[1]-b.pair[1])
  return {...greedyResult(proof,m,options),contract:'observed-binary-determinants',generators:['E07'],
    family:{representation:'hitting-set-clauses',attributes:m,clauses,
      complete:true,explicitMembers:false,minimalMembersRequireInclusionMinimality:true}}
}

// Proposition différée synchrone : chaque proposeur libre présente sa
// première partenaire non rejetante. Chaque receveuse garde le meilleur
// candidat parmi son titulaire et ses nouvelles propositions.
export const stableRules = [
  'Less a b,Next a b',
  'Less a c,Less a b,Next b c',
  'Other a b,Less a b',
  'Other b a,Less a b',
  'FirstTick i j,First i,First j',
  'NextTick i j i k,Slot i,Next j k',
  'NextTick i j k l,Next i k,Last j,First l',
  'Round i j,FirstTick i j,Enabled i j',
  'Round k l,Round i j,NextTick i j k l,Enabled k l',
  'Free i j m,FirstTick i j,Enabled i j,Man m',
  'Available i j m w,FirstTick i j,Enabled i j,Man m,Woman w',
  'MSkip i j m r,Rejected i j m w,MPref m r w,First r',
  'MSkip i j m s,MSkip i j m r,Next r s,MPref m s w,Rejected i j m w',
  'Offer i j m w,Free i j m,MPref m r w,First r,Available i j m w',
  'Offer i j m w,Free i j m,MSkip i j m r,Next r s,MPref m s w,Available i j m w',
  'Exhausted i j m,Free i j m,MSkip i j m r,Last r',
  'Candidate i j w m,Held i j m w',
  'Candidate i j w m,Offer i j m w',
  'NotCandidate i j w m,Held i j m u,Other u w',
  'NotCandidate i j w m,Offer i j m u,Other u w',
  'NotCandidate i j w m,Exhausted i j m,Woman w',
  'WSkip i j w r,NotCandidate i j w m,WPref w r m,First r',
  'WSkip i j w s,WSkip i j w r,Next r s,WPref w s m,NotCandidate i j w m',
  'Win i j w m,Candidate i j w m,WPref w r m,First r',
  'Win i j w m,WSkip i j w r,Next r s,WPref w s m,Candidate i j w m',
  'NoCandidate i j w,WSkip i j w r,Last r',
  'NotWin i j w m,Win i j w z,Other z m',
  'NotWin i j w m,NoCandidate i j w,Man m',
  'Held k l m w,Win i j w m,NextTick i j k l,Enabled k l',
  'Free k l m,Candidate i j w m,NotWin i j w m,NextTick i j k l,Enabled k l',
  'Free k l m,Exhausted i j m,NextTick i j k l,Enabled k l',
  'Rejected k l m w,Rejected i j m w,NextTick i j k l,Enabled k l',
  'Rejected k l m w,Candidate i j w m,NotWin i j w m,NextTick i j k l,Enabled k l',
  'Available k l m w,Available i j m w,NotCandidate i j w m,NextTick i j k l,Enabled k l',
  'Available k l m w,Available i j m w,Win i j w m,NextTick i j k l,Enabled k l',
  'HasMatch i j m,Win i j w m',
  'AllMatched i j m,HasMatch i j m,First m',
  'AllMatched i j m,AllMatched i j p,Next p m,HasMatch i j m',
  'StableRound i j,AllMatched i j m,Last m',
  'Pair m w,StableRound i j,Win i j w m'
]
const stable=program([stableRules])

/** Ordered arrays of strict complete preferences on 0..n-1; balanced n.
 * Both n² time coordinates are existing rank values. maxSteps bounds
 * synchronous proposal rounds, not proposals or E07 rule applications.
 * This produces one proposer-optimal stable matching, not their family.
 */
export function stableMatching(menPreferences,womenPreferences,options={}){
  if(!Array.isArray(menPreferences)||!Array.isArray(womenPreferences)||menPreferences.length!==womenPreferences.length)
    throw Error('deux populations de même taille requises')
  const n=menPreferences.length
  const valid=rows=>rows.every(row=>Array.isArray(row)&&row.length===n&&new Set(row).size===n&&row.every(x=>Number.isInteger(x)&&x>=0&&x<n))
  if(!valid(menPreferences)||!valid(womenPreferences))throw Error('préférences strictes totales complètes requises')
  const maxSteps=budgetOf(options.maxSteps,n*n)
  if(!n)return {status:'complete',pairs:[],generators:['E07'],contract:'strict-complete-balanced-stable-matching',roundsAvailable:0,proposals:0}
  const proof=stable({Slot:range(n).map(i=>[i]),First:[[0]],Last:[[n-1]],Next:chain(n),
    Enabled:range(maxSteps).map(t=>[Math.floor(t/n),t%n]),
    Man:range(n).map(m=>[m]),Woman:range(n).map(w=>[w]),
    MPref:menPreferences.flatMap((row,m)=>row.map((w,r)=>[m,r,w])),
    WPref:womenPreferences.flatMap((row,w)=>row.map((m,r)=>[w,r,m]))})
  const completed=proof('StableRound'),pairs=proof('Pair').sort(([a],[b])=>a-b)
  if(maxSteps===n*n&&!completed.length)throw Error('stabilité non dérivée au budget complet')
  if(completed.length&&(pairs.length!==n||new Set(pairs.map(([,w])=>w)).size!==n))throw Error('appariement contradictoire')
  return {status:completed.length?'complete':'interrupted',pairs:completed.length?pairs:null,
    generators:['E07'],contract:'strict-complete-balanced-stable-matching',roundsAvailable:maxSteps,
    proposals:proof('Offer').length,completedRounds:completed,firstCompleteRound:completed.length?Math.min(...completed.map(([i,j])=>i*n+j+1)):null}
}

export const gi01Rules = {greedy:greedyRules,circuit:circuitRules,determinants:determinantRules,stable:stableRules}
