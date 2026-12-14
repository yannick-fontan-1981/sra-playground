# Reproduction

Utiliser Node 24, Python 3 et un dépôt avec l’historique de la branche `research/sic-causal-111`. Les scripts de corpus lisent les données par `git show c9afb673b:...`. Les commandes se lancent depuis la racine du dépôt. Les scripts hors moteur lisent les observations publiques du jeu. Aucun contenu des fiches humaines n’entre dans une proposition SIC.

## Contrôle court

~~~powershell
$d = 'docs/diagnostics/sic-causal-111/jonctions'
git rev-parse c9afb673b
node "$d/verifier.mjs"
node --test tests/sic-boundary-test.test.ts tests/sic-choice-input-rationale.test.ts tests/sic-public-input-exploration.test.ts
~~~

Le premier contrôle vérifie les données déposées. Pour réexécuter les jeux, préparer les ressources Python du projet avec `node scripts/prepare-python.mjs`. Le moteur natif utilise aussi les références V6 épinglées du dépôt. Les résultats de chaque exécution sont écrits dans un répertoire neuf. Les fichiers de commandes et de tickets sont alimentés par ajout.

## Rejeu natif

~~~powershell
$d = 'docs/diagnostics/sic-causal-111/jonctions'
$out = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $out
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
node "$d/native.mjs"
foreach ($case in @(
  @('direct','UPST','1','0'),
  @('masque','UPST','1','1'),
  @('temoin','UPST','auto','0'),
  @('catr-final','CATR','auto','0')
)) {
  $name,$code,$target,$env:MASK_BOUNDARY = $case
  $env:RECEIPTS = "$out/$name.jsonl"
  node --import "./$d/receipt.mjs" scripts/check-sic-chronological.mjs $code $target "$out/$name-run.jsonl" 1 sic
}
Remove-Item Env:MASK_BOUNDARY,Env:RECEIPTS
~~~

Le banc de transfert réemploie le transport du banc RS-05F en remplaçant la scène et les assertions spécifiques à sa famille. Les tickets sont encore contrôlés lors des envois. Les révisions dans les preuves et les clés émises sont vérifiées après exécution. Les coordonnées sont les données de la commande publique ACTION6. Les deux variantes changent les clics à émettre. Aucune extension à un autre type de commande n’a été établie par ces scènes.

Le fichier `catr-live.jsonl` et son bilan `catr-run.jsonl` documentent l’hypothèse réfutée du moteur `5ee69c6f4`. Pour refaire cette expérience dans un checkout distinct de cette révision, exécuter le cas CATR sans masque en passant l’URL de fichier absolue du module `receipt.mjs` de la présente branche. Les trois exécutions UPST et `catr-final` portent sur `b9304c569`. Le code sous `src` est inchangé dans les commits de compte rendu.

## Physique et corpus figé

~~~powershell
node "$d/causal.mjs"
node "$d/surface.mjs" "$out/surface.json"
node "$d/corpus.mjs" "$out/corpus.jsonl"
node "$d/equivalences.mjs" "$out/equivalences.jsonl"
node "$d/lecture.mjs"
~~~

- `causal.mjs` rejoue les retours des trois fichiers UPST déposés, vérifie leurs empreintes puis effectue 58 interventions physiques. `surface.mjs` conserve les préfixes des clics étudiés et mesure les pixels voisins. `lecture.mjs` crée une page autonome avec cinq paires d’images.
- `corpus.mjs` reproduit les commandes des 27 lots de RS-05I avec leurs réinitialisations enregistrées et vérifie chaque SHA-256. Le champ `opportunities` repère au plus la première occasion géométrique par niveau à partir des centres des composantes. Il ne simule pas la liste restreinte du moteur. `joins` et `contrary` décrivent le résultat local des commandes effectivement présentes, indépendamment de la priorité. Une sentinelle sert uniquement à demander au vérificateur ce qui réfuterait une prédiction. Elle ne peut pas influencer les commandes. Pour retrouver `origine.jsonl`, exécuter ce script sur le moteur `5ee69c6f4` avec ces mêmes fichiers de diagnostic. La version finale produit `corpus.jsonl`.
- `equivalences.mjs` relit les paires trouvées dans `origine.jsonl`, identiques dans `corpus.jsonl`, et vérifie d’abord le parcours intact. Les indices `firstView` et `firstPacket` donnent le premier retour différent, ou `null` si tous concordent. La vue inclut grille, état, niveau, crédits et commandes disponibles. Le paquet inclut aussi les images intermédiaires, mais pas la commande d’entrée. La sélection des paires a eu accès au résultat tardif. Ces interventions ne sont pas des prédictions à l’aveugle.
- Les durées de rejeu varient. Pour une reproduction déterministe vérifier `trace` et les `prefixHash` de chaque niveau, ainsi que les crédits et les preuves. Le contrôle de continuité sur GitHub [porte sur le SHA du moteur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49182370359). Il s’agit du contrat protégé du dépôt, distinct du rejeu historique à actions fixées.
