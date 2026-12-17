// B138 · E16-10. Le scope représente l'époque, asOf la réception, threshold
// la borne stricte de la fenêtre. Les séquences sont propres à chaque source.
import {program} from './strates.mjs'
import {archive, archiveRules, names} from './archive.mjs'
import {foldRules} from './couverture.mjs'

const solve = program([[...archiveRules,
  'Packet e s i t,Data e s i t,Visible e',
  'Stamp e s n b,Marker e s n b,Visible e',
  'Covers b,Threshold b',
  'Covers b,Threshold t,Before t b',
  'Candidate e s n,Stamp e s n b,Covers b',
  'Smaller a b,Seq a b',
  'Smaller a c,Smaller a b,Seq b c',
  'Broken e,Stamp e s n b,Packet p s i t,Smaller n i,Before t b',
  'Fault,Broken e',
  'Fault,Packet e s i t,Packet p s i u,Before t u',
  'Fault,Packet e s i t,Packet p s i t,Positive e,Negative p',
  'First s z,Source s,Zero z',
  'Received s i,Packet p s i t',
  'Readable s i,Packet p s i t,Covers t',
  'Readable s i,Packet p s i t,Positive p',
  'Readable s i,Packet p s i t,Negative p',
  'Witness p,Packet p s i t,Threshold b,Before t b,Positive p',
  'Hit,Witness p',
  ...foldRules('Got','s','First','Seq','Received'),
  ...foldRules('Read','s','First','Seq','Readable'),
  'Receipt e s,Candidate e s n,Got s n',
  'Evidence e s,Candidate e s n,Read s n',
  'Arrived k s,Root k,Receipt e s',
  'Usable k s,Root k,Evidence e s',
  ...foldRules('ArrivalPrefix','k','Start','Channel','Arrived'),
  ...foldRules('ContentPrefix','k','Start','Channel','Usable'),
  'AllArrived,ArrivalPrefix k i,Last i',
  'AllUsable,ContentPrefix k i,Last i'
],[
  'Complete,AllArrived,!Fault',
  'Decodable,AllUsable,!Fault',
  'Incident,Hit,!Fault',
  'Absent,AllUsable,!Hit,!Fault',
  'Unknown,Root k,!AllUsable,!Hit,!Fault'
]])

export function distributed(spec) {
  const {facts,times} = archive(spec)
  const {threshold,positions,sources} = spec
  const Source = names(sources), declared = new Set(sources)
  if (!times.has(threshold) || threshold > spec.asOf) throw Error('seuil invalide')
  if (!Array.isArray(positions) || !positions.length ||
      Array.from(positions).some((v,i) => i !== v)) throw Error('séquences invalides')
  const Data = [], Marker = [], Positive = [], Negative = []
  for (const e of spec.events) {
    const {source,id,kind,revision} = e
    const seal = kind === 'marker'
    const n = seal ? e.last : e.seq, t = seal ? e.through : e.at
    if (!declared.has(source) || !Number.isSafeInteger(n) || n < (seal ? 0 : 1) ||
        n >= positions.length || !times.has(t) || t > revision) throw Error('message invalide')
    if (seal) Marker.push([id,source,n,t])
    else {
      if (kind !== 'data' || !(e.value === null || typeof e.value === 'boolean'))
        throw Error('contenu invalide')
      Data.push([id,source,n,t])
      if (e.value !== null) (e.value ? Positive : Negative).push([id])
    }
  }
  const edges = xs => xs.slice(1).map((x,i) => [xs[i],x])
  return solve({...facts,Data,Marker,Positive,Negative,Source,Threshold:[[threshold]],
    Zero:[[0]],Root:[[0]],Start:[[0,0]],Last:[[sources.at(-1) ?? 0]],
    Channel:edges([0,...sources]), Seq:edges(positions)})
}
