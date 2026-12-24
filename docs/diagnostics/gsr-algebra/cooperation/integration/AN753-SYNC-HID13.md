# GSA et HID-13 · Mesure de l’effet conjoint sur 138 jeux

**40 jeux entièrement terminés et 300 niveaux gagnés sur 931** avec la composition AN753 et la révision des rôles HID-13 activées ensemble. Les deux options s’appliquent au même pilote GSA. Il conserve le socle HID-12 et ne reçoit aucune décision de SIC.

[Les 138 résultats](AN753-SYNC-HID13.csv) · [Comparaisons et retraits](AN753-SYNC-HID13.json) · [Rejeu natif](AN753-SYNC-HID13-replay.json) · [Rapport HID-13](../../../../hid/HID-13/axes/README.md) · [Campagne AN753 précédente](AN753-RAPPORT.md)

| Pilotage GSA | Jeux terminés | Niveaux franchis | Gestes, échecs compris |
|---|---:|---:|---:|
| Socle GSA avec HID-12 | 20 | 195 | 9 503 |
| Socle et composition AN753 | 30 | 236 | 9 263 |
| Socle et révision HID-13 | 30 | 259 | 12 138 |
| **Socle avec les deux options** | **40** | **300** | **11 901** |

La composition apporte LP85, CONN, PORT, FITE, TICT, SERI, ISOS, REWI, ONDE et DAME. La révision HID-13 apporte G50T, KEYD, KLOT, M0R0, MIND, SS02, SS03, SS04, HDLE et HDL2. Elle fait aussi franchir deux niveaux de SS05 et cinq de HDL3. Les jeux partent du niveau 1. Un jeu n’est terminé que si le moteur natif livre `WIN` au dernier niveau.

Par rapport au [bilan précédent](AN753-audit.json), la version synchronisée passe de 36 à 40 jeux et de 271 à 300 niveaux. Les nouvelles victoires sont HDLE, HDL2, M0R0 et KLOT. Ces quatre gains apparaissent aussi avec la seule révision HID-13. HDL3 passe de zéro à cinq niveaux. Sur les 271 niveaux déjà gagnés, le coût baisse de six gestes, quatre au premier niveau de HDL2 et deux au deuxième. Les 133 autres jeux conservent exactement leurs commandes et leurs retours publics.

## Complémentarité et effet propre de la combinaison

Pour chaque jeu, on mesure l’interaction pour trois grandeurs, la victoire complète, les niveaux franchis et les gestes consommés.

```text
interaction = ensemble − composition − révision HID-13 + socle
```

Sur **chacun des 138 jeux**, l’interaction sur les victoires et les niveaux vaut zéro. Le duo atteint le meilleur des deux résultats isolés, sans régression. Les deux séries de dix victoires sont disjointes. Aucun niveau supplémentaire ne nécessite les deux options ensemble. Les 116 jeux sans gain de niveau conservent le parcours du socle. Sur les 138 jeux, 98 restent incomplets.

L’ajout de la composition à HID-13 fait gagner 41 niveaux et économise 237 gestes sur la campagne entière. Pour isoler le coût des objectifs communs, on compte uniquement les gestes des **259 niveaux réussis des deux côtés**. Le coût passe de 6 757 à 6 619 gestes, soit 138 de moins. Dix niveaux deviennent plus courts et 247 ont un coût identique. Deux deviennent plus longs, LP85 au niveau 3 (+4) et HDL2 au niveau 4 (+3). Les deux premiers niveaux de REWI expliquent à eux seuls 92 gestes économisés. Cela ne mesure ni le temps CPU ni la généralisation.

Sur les 11 901 actions du duo, 493 sont associées à des prévisions de composition et 3 422 à des prévisions de révision HID-13. Les 7 986 restantes relèvent des autres mécanismes. Les deux options prennent effectivement la main dans une même partie sur un seul jeu, HDL2.

Le [pilote autonome](i16-solo.mjs) active la composition avec `GSA_COMPOSE=all`. Le [code de composition](../../../../../src/gsa/composition.mjs) examine ses compétences avant de solliciter le pilote qui contient les [modèles HID](../../../../../src/gsa/autonomous.ts). Le programme peut céder la décision, observer les effets d’une action du pilote ou reprendre la main. Les deux options ne comparent pas systématiquement leurs prévisions avant d’agir. Le partage d’un pilote peut ainsi préserver deux séries de solutions sans produire une troisième série.

## Ce que le modèle apprend en regardant jouer le pilote

Sur les onze jeux où la composition a joué au moins une fois, on a coupé une seule transmission. Une compétence en observation ne reçoit plus le geste choisi par le pilote et son résultat. Le pilote reçoit toujours son propre retour. Les compétences gardent leurs propositions et l’observation de leurs propres gestes. Le [contrôle expérimental](an753-feedback-hook.mjs) s’applique en mémoire dans le processus de test. Les onze jeux sont rejoués depuis le début, sans imposer les gestes du témoin.

**PORT est le seul de ces onze jeux dont la trajectoire change.** Les seize premiers gestes sont identiques. Au premier niveau, les traversées 5 et 8 donnent deux sorties différentes portant une même marque. À la réussite du niveau, le [modèle des passages](../../../../../src/gsa/passage-model.mjs) conserve cette correspondance. Il propose ensuite 94 des 110 gestes de la partie. Le [contrôle des deux traversées](AN753-crossings.json) est vérifié contre les retours du pilote combiné.

| Informations transmises au modèle par le pilote sur PORT | Niveaux gagnés | Gestes | Décisions de la carte |
|---|---:|---:|---:|
| Tous les retours, y compris avec un filtre toujours ouvert | 6/6 | 110 | 94 |
| Aucune transmission | 3/6 | 83 | 0 |
| Uniquement les transitions qui terminent un niveau | 3/6 | 83 | 0 |
| Uniquement les transitions qui ne terminent pas un niveau | 3/6 | 83 | 0 |

Les trois retraits reproduisent exactement les 83 gestes et retours du socle. La réussite exige donc à la fois les traversées et le retour final **dans cette implémentation**. La règle qui valide la correspondance est programmée. Les sorties et leur marque sont apprises pendant le jeu. La compétence conserve ce savoir d’un niveau au suivant.

Désactiver la révision HID-13 en conservant la transmission donne aussi 6/6. Si on coupe également la transmission, le résultat retombe à 3/6. La coopération existe avec le pilote antérieur. Elle ne constitue donc pas une victoire exclusive au couplage de la révision HID-13 et de la composition.

[Les 15 essais et leurs empreintes](AN753-SYNC-HID13-feedback.json) · [Vérificateur](an753-handoff.mjs)

## Coût de la priorité donnée à la composition

Retirer uniquement `compose-view` en gardant HID-13 actif retrouve dans les deux cas les gestes et prévisions de la configuration HID-13 seule.

- **HDL2** termine les huit niveaux dans les deux cas. Après 80 gestes identiques, quatre essais de changement de vue sont réfutés. Le retour du geste 84 rejoint celui du geste 81 du témoin et les 276 derniers gestes coïncident. Au niveau 4, le coût passe de 59 à 62 gestes et sur le jeu de 356 à 359. C’est la seule interaction sur le nombre de gestes.
- **REWI** passe de 2/6 avec 180 gestes à 6/6 avec 31 gestes lorsque la compétence est active. La retirer partout ferait perdre la victoire.

Il faut donc distinguer la force des indices qui justifient l’intervention d’une compétence de sa simple disponibilité. La prochaine expérience utile serait de comparer une prévision de mouvement déjà vérifiée à une exploration visuelle encore sans preuve. Il resterait à vérifier que l’arbitrage conserve les 40 victoires et que le coût superflu disparaît. Cette mesure ne change aucune priorité du pilote.


## Protocole et limites

Les quatre configurations utilisent [5cf0ac224](https://github.com/yannick-fontan-1981/sra-playground/commit/5cf0ac224b33d68fad580a99c7d9d18a042bbced), Node 24.22.3 et le [panel AN741](AN741-panel.json). Chaque jeu a un processus de décision neuf, avec les mêmes ouvertures, graines et plafonds par niveau. Aucune séquence témoin n’entre dans le pilote. Le temps de calcul n’est pas comparé. Un gain de gestes sur des jeux incomplets peut simplement correspondre à un arrêt plus précoce.

- Les deux configurations avec composition ont été exécutées sur les 138 jeux. Les trajectoires de la composition seule sont comparées aux [reçus AN753](AN753-repeat.json.gz).
- Les deux témoins sans composition reprennent 137 paires de la [campagne HID-13](../../../../hid/HID-13/axes/results.json) au [commit 4a10b2cde](https://github.com/yannick-fontan-1981/sra-playground/commit/4a10b2cde147998c718e4b6de706be74647e6d90). Entre ces deux versions, aucun changement du pilote, du moteur natif ou de la procédure de jeu n’affecte ces témoins. Le rapport a été recalculé à partir des reçus archivés. Les 137 témoins de base correspondent aux empreintes AN753. Les deux configurations manquantes sur HDDM ont été exécutées localement. Elles échouent toutes deux après 80 gestes.
- Un contrôle complémentaire garde HID actif et retire la compétence `compose-view` dans les deux jeux où elle intervient. Un rejeu sans pilote vérifie séparément les 11 901 retours natifs du duo. Les [reçus compacts](AN753-SYNC-HID13.json.gz) contiennent les commandes, les empreintes du retour après chaque geste et les témoins utilisés pour le rapprochement.
- Les jeux sont connus des développeurs. La mesure porte sur ce panel et sur les options expérimentales explicitement activées. Elle ne prouve pas une généralisation à des univers inconnus. Le site et le comportement par défaut restent inchangés.
- Le contrôle de transmission utilise [9556613e](https://github.com/yannick-fontan-1981/sra-playground/commit/9556613e3c70d3a71a3e215df2c84a2624c14d6e). Seuls le rapport et ses diagnostics ont changé depuis la version des quatre configurations. Les deux parcours de PORT ont été rejoués dans le moteur natif. Les niveaux réussis se terminent aux gestes 16, 34 et 61 sans transmission, puis aux gestes 16, 34, 60, 77, 94 et 110 avec transmission.

### Vérifier les archives

Depuis la racine du dépôt, les deux premières commandes vérifient le rapport, le CSV et les témoins de transmission. La troisième rejoue les commandes dans le moteur natif et régénère l’attestation.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an753-sync-hid.mjs"
node "$lab/an753-handoff.mjs"
node "$lab/an752-replay.mjs" AN753-SYNC-HID13 AN753-control all
```

### Refaire les expériences

Pour retrouver la mesure, utiliser les sources du pilote `5cf0ac224` et les scripts de diagnostic du présent rapport, dans une copie dédiée et avec un dossier de reçus neuf. Les cinq exécutions peuvent reprendre sur le même SHA. Pour une nouvelle capture, conserver les archives des contrôles et du bilan AN753 précédent. Le script accepte aussi le découpage des jeux du banc AN741.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
$root = Join-Path $env:TEMP 'mesure-HID13-AN753'
foreach ($job in @(
  @('joint','all','full','all'),
  @('solo','all','off','all'),
  @('hid','off','full','HDDM'),
  @('base','off','off','HDDM'),
  @('no-view','-view','full','HDL2,REWI')
)) {
  $tag,$env:GSA_COMPOSE,$revision,$selection = $job
  if ($revision -eq 'off') { $env:REVISION_CONTROL = 'off' } else { $env:REVISION_CONTROL = $null }
  node "$lab/an741.mjs" "$root/mix13-$tag" $selection 0/1
  if ($LASTEXITCODE) { throw $tag }
}
$env:GSA_COMPOSE = $null
$env:REVISION_CONTROL = $null
node "$lab/an753-sync-hid.mjs" --capture $root
node "$lab/an752-replay.mjs" AN753-SYNC-HID13 AN753-control all
node "$lab/an753-sync-hid.mjs" --write
```

Pour répéter uniquement les quinze contrôles de transmission avec les archives publiées, exécuter `node "$lab/an753-handoff.mjs" --run "$env:TEMP/reprise-transmission-AN753"` dans une copie du dépôt contenant ces diagnostics. Choisir un répertoire de résultats neuf. Chaque essai vérifie que le filtre a été chargé dans le pilote anonyme. Le vérificateur s’arrête si la trajectoire obtenue ne correspond à aucun des deux parcours déjà contrôlés.
