# Refaire et contester les résultats

Les sources d’exécution de l’audit sont celles de main 5bbf04f17d0d2889691533cab76d7e218460b621. La comparaison des arbres Git donne 4bbb5fdd2d7e6c1280c446ced7c5d781bb470b9c pour main et pour 40f93c7e6. Après la demande de Yannick, tous les retraits de stratégies ont été repris sur RS-05I. Les essais préliminaires sur fdb46e3cd ont servi à construire les hypothèses. Les variantes de la PR apportent les mêmes jeux et le même exécuteur. L’extension aux 111 premiers niveaux a été lancée avant la fusion. Le moteur de cette extension a exactement le même arbre src que main, c83fb26209a566ed706d917b2a5328371fc9a82b.

## Vérification rapide

Depuis la racine du dépôt, avec Python 3.10 ou plus récent et Node 24, lancer les commandes PowerShell suivantes. Aucun jeton et aucun accès Internet ne sont nécessaires pour contrôler les données livrées.

~~~powershell
$a = 'docs/diagnostics/sic-causal-111'
python -B "$a/verifier.py"
node --test "$a/substitution.test.mjs"
python -B "$a/lecture.py"
~~~

Les hypothèses sont dans [lectures.psv](lectures.psv). Les quatre champs sont le jeu, le thème, la lecture causale proposée et l’expérience discriminante. Les liens de sources proviennent des fichiers associés aux familles dans l’inventaire historique, rapprochés des familles effectivement appelées dans les reçus I. Ils pointent vers les fichiers du commit de fusion. Une famille peut y exécuter plusieurs branches. Aucune lecture humaine n’est injectée dans le moteur ni comptée comme une phrase de Resolution Summary.

## Sources et portée

- [27 lots de RS-05I](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49166905045), moteur 16918e2f3. Les fichiers strict.jsonl et source.sha sont conservés dans lots-353.zip. Leurs empreintes de fichiers sont contrôlées avec le manifeste de la PR. Les 27 lots de cette campagne prennent 28 min 33 s jusqu’au dernier contrôle, avec un pic de 12 lots et 1 h 55 min 55 s de rejeu cumulé selon le rapport RS-05I.
- Les parcours rejoués en environnement fixe sur les 100 jeux Python utilisent les commandes des lots I. Pour les neuf SS, la séquence historique F inclut cinq réinitialisations. Les empreintes finales doivent être identiques à I. Les deux jeux de signal utilisent leurs parcours natifs depuis L1, avec même exigence. Les empreintes de référence couvrent commandes, grilles, animations, niveaux et états terminaux. Une substitution expérimentale est jugée sur les grilles finales, commandes disponibles, progression et états aux gestes conservés, sans exigence d’identité des animations intermédiaires.
- Sur les 21 premiers niveaux du pilote et de la réserve, la trace physique de référence est réutilisée seulement si le SHA-256 du niveau est le même sur les exécutions I. Les contrôles fixes ont retiré 130 gestes simples et 569 paires, chaque fois sur une nouvelle partie. Les retraits SIC, eux, laissent l’agent choisir à nouveau. Un arrêt technique ne compte jamais comme preuve causale. Le défaut de chargement initial du banc a été corrigé et les essais concernés rejoués.
- Les 90 autres jeux étaient réservés par rapport aux nouveaux essais du pilote. Leurs archives étaient connues. Les tests sur les boucles ne sont ni une validation aveugle ni une mesure statistique d’aptitude générale. Les interventions par blocs et par substitution sont exploratoires. Les résultats des retraits à L1 ne permettent pas d’attribuer tous les niveaux suivants.
- Les anciennes sources pour la campagne F sont récupérées dans Git au commit ccc797ca3d5ccfa25d320566b8d37a67a26871ec. Pour une copie peu profonde du dépôt, récupérer la branche measurements/sic-bca-138 avant de reproduire les expériences historiques.

## Reproduction complète

Le répertoire de sorties doit être neuf et hors dépôt. La préparation du moteur WebAssembly vérifie ses propres empreintes. Les expériences Python utilisent CPython 3.12, NumPy 2.3.2 et Pydantic 2.11.7. Les archives embarquées des moteurs sont extraites dans des répertoires temporaires. Les commandes suivantes partent de la racine du dépôt. Remplacer uniquement la valeur de $d par un chemin absolu disponible. Les mesures chronologiques sont sérielles par jeu, un worker par partie. Les essais locaux de diagnostic peuvent traiter plusieurs jeux indépendants à la fois.

~~~powershell
$a = 'docs/diagnostics/sic-causal-111'
$d = Join-Path $env:TEMP ('sic-audit-' + [guid]::NewGuid())
New-Item -ItemType Directory $d | Out-Null
Expand-Archive "$a/lots-353.zip" -DestinationPath $d
node scripts/prepare-python.mjs
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RETIRE = 'long'
foreach ($g in 'RLAI','RSRV') {
  node --import "./$a/intervention.mjs" scripts/check-sic-chronological.mjs $g auto "$d/$g-long.jsonl" 1 sic
}
python -B "$a/campagne.py" $d
python -B "$a/archives.py" "$d/entire.jsonl"
node "$a/natif.mjs" $d
python -B "$a/contraste.py" "$d/sign.json"
python -B "$a/transfert.py" "$d/entire.jsonl" "$d/transfer.json"
$exp = Join-Path $d 'I-40f93c7e6'
New-Item -ItemType Directory $exp | Out-Null
foreach ($mode in 'non','oui') {
  $env:RETIRE = $mode
  foreach ($g in (Import-Csv "$a/pilote.csv").jeu) {
    node --import "./$a/intervention.mjs" scripts/check-sic-chronological.mjs $g auto "$exp/$g-$mode.jsonl" 1 sic
  }
}
foreach ($g in 'AMZE','HANO','DICO','SYME','SKBN','FITE') {
  $env:RETIRE = 'deux'
  node --import "./$a/intervention.mjs" scripts/check-sic-chronological.mjs $g auto "$exp/$g-deux.jsonl" 1 sic
}
foreach ($mode in 'long','longFirst','longLater','longOff','longNoCredit') {
  $env:RETIRE = $mode
  node --import "./$a/intervention.mjs" scripts/check-sic-chronological.mjs ONDE auto "$exp/ONDE-$mode.jsonl" 1 sic
}
Copy-Item "$exp/*-non.jsonl" $d
node "$a/physique.mjs" @((Get-ChildItem "$d/*-non.jsonl").FullName)
python -B "$a/bilan.py" $d
python -B "$a/relais.py" $d
node "$a/relais.mjs" $d
python -B "$a/position.py" $d
node "$a/relais.mjs" $d cuts
python -B "$a/compensations.py" $d
node "$a/epreuve.mjs" $d
python -B "$a/interactions.py" $d
python -B "$a/lecture.py"
python -B "$a/verifier.py"
~~~

Les fichiers de mesures incluent des durées qui varient entre machines. Le contrôle porte sur les parcours et les conclusions causales. Le premier bloc s’entend comme la première suite ininterrompue de commandes attribuées à la même famille. Le test sur les coupes garde tous les gestes après la coupure, y compris une éventuelle récupération prévue. Il ne recherche pas le plus petit sous-ensemble arbitraire.

Pour confronter un résultat, retrouver la ligne du jeu dans jeux.csv, le niveau dans niveaux.csv et les programmes dans lecture.html. Les données brutes complémentaires sont les objets JSON compressés de preuves.json.gz et interactions.json.gz. Les positions de commande dans les intervalles de suppression commencent à 1, bornes incluses. Pour les blocs de relais, start est le nombre d’actions déjà exécutées avant le niveau, stop celui avant le premier changement de famille. Les boucles ne sont jamais retirées au travers d’un reset.

## Vérifications complémentaires sur les 111 départs

[Campagne des retraits](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49176118010) · [Reçus](retraits-l1.json.gz) · [Correspondances entre fichiers](provenance-familles.csv) · [Manifeste des lots](lots-l1.json)

Les 30 tâches de cette campagne ont abouti. Les 28 lots ont mobilisé simultanément jusqu’à 19 exécutants. Durée murale au dernier contrôle de 16 min 09 s et durée cumulée des étapes de rejeu de 36 min 24 s. La synthèse GitHub et celle recalculée localement donnent le même SHA-256, 54459e2c11fa4b880267d3089db7dd02d998f264a36eca94b5a853d8dd6206e8.

Sur le SHA 9be67ce3c8882b9c814c5ed2b6eb657e5c8a9b35, les lots répartissent les jeux d’après la durée historique du premier niveau. Les deux bras reprennent le catalogue et les budgets de RS-05I, avec un seul worker par jeu, un départ L1 et un arrêt du diagnostic après ce niveau. Le retrait intervient après la première proposition et avant son exécution. Il désactive cette famille et répète la sélection, sans changer les priorités initiales. Cette intervention ne doit pas être interprétée comme une nouvelle exécution de SIC sur les 720 niveaux.

Les 111 références reproduisent les empreintes attendues. Pour MIND, l’arrêt au plafond de temps mural a empêché la collecte du reçu complet du retrait. L’essai local a également atteint ce plafond. La contribution reste indéterminée. Les traces compactes permettent de revoir les autres interventions indépendamment de la disponibilité des artefacts GitHub.

Pour le contrôle des lots depuis une copie propre, utiliser la commande de téléchargement pendant la durée de rétention des artefacts. Le répertoire de sortie doit déjà exister et le fichier bilan111.json être absent du répertoire courant. Le contrôle local agrège les reçus avant toute lecture de la synthèse distante.

~~~powershell
gh run download 49176118010 --pattern 'causal-*' --dir "$d/pairs"
node "$a/lots.mjs" "$d/pairs" 9be67ce3c8882b9c814c5ed2b6eb657e5c8a9b35
Move-Item -LiteralPath ./bilan111.json -Destination "$d/bilan111.json"
python -B "$a/provenance.py" $d
python -B "$a/origine.py"
~~~

L’algorithme de substitution a été conçu à partir des essais de SIGN. Les expériences complémentaires de RE86, SK48, CN04 et TR87 sont connues au moment de l’évaluation sur le catalogue. Le programme global ne reçoit que les réponses du cas source pour former sa classe initiale. Il sélectionne des occasions dans des plans déjà connus. Au moment du test, il n’a pas accès aux mécanismes internes des jeux.
