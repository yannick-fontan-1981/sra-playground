// B32. Adaptation de l'alignement B26 à des familles de groupes.
// Les noms de contexte sont des variables de règle, jamais des données.
export function chains(scope='c',prefix=''){
  return [[
    'Nonempty @ g,Member @ g x',
    'Previous @ g y,Less @ g x y',
    'Following @ g x,Less @ g x y',
    'Between @ g x z,Less @ g x y,Less @ g y z'
  ],[
    'First @ g x,Member @ g x,!Previous @ g x',
    'Last @ g x,Member @ g x,!Following @ g x',
    'Step @ g x y,Less @ g x y,!Between @ g x y'
  ]].map(layer=>layer.map(line=>line.replaceAll('@',scope).replace(/(^|,)(!?)/g,'$1$2'+prefix)))
}

export function compare(scope='c'){
  return [...chains(scope),[
    'Rank @ g h x y,Ask @ g h,First @ g x,First @ h y',
    'Rank @ g h u v,Rank @ g h x y,Step @ g x u,Step @ h y v',
    'Equal @ g h,Ask @ g h,!Nonempty @ g,!Nonempty @ h',
    'Equal @ g h,Rank @ g h x y,Last @ g x,Last @ h y',
    'Fewer @ g h,Ask @ g h,Nonempty @ h,!Nonempty @ g',
    'Fewer @ g h,Rank @ g h x y,Last @ g x,Following @ h y',
    'More @ g h,Ask @ g h,Nonempty @ g,!Nonempty @ h',
    'More @ g h,Rank @ g h x y,Following @ g x,Last @ h y'
  ].map(line=>line.replaceAll('@',scope))]
}
