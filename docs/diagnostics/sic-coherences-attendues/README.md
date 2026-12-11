# Bibliothèque de cohérences attendues

**BCA · Pilote clos le 11 décembre 2026** · [Bilan du lot 01](lot-01/BILAN.md) · [Reprendre le lot 02](REPRISE.md) · [Protocole et fiche](PROTOCOLE.md) · [14 familles candidates](familles.csv) · [109 jeux](corpus-109.csv) · [23 situations du pilote](pilote.csv)

**Question.** Un agent peut-il remarquer qu’une relation reste à expliquer, choisir une expérience qui la départage d’une autre, puis utiliser le résultat dans un jeu inédit ? L’inventaire commence par les moments où cette question se pose, y compris les hésitations, les actions sans effet et les échecs.

## Ce que nous cherchons

Un **indice de cohérence attendue** est un fait accessible à l’agent qui, sous une interprétation encore révisable, donne une raison d’attendre qu’une relation soit satisfaite, conservée, rétablie ou rendue possible. La relation peut manquer, rester invisible ou être contredite. L’agent doit pouvoir dire ce qui lui donnerait tort.

Dans un motif répété, la forme d’une case vide est une observation. La périodicité des voisins suggère une valeur manquante. La case pourrait aussi séparer deux séquences. Une autre occurrence où les deux lectures divergent aide à choisir entre remplir et laisser vide. Aucune connaissance du but final n’est nécessaire pour poser cette question.

Distinguer **l’indice** observable, **l’attente** conditionnelle, **l’écart** à expliquer et **l’expérience** utile. La bibliothèque devra produire des hypothèses concurrentes, permettre l’abstention et réviser seulement les relations démenties. Une régularité graphique n’impose aucune règle de victoire.

### Deux moments différents dans Prismes

Sur le [site 385, session archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/BILAN.md), SIC a crédité L1 en 34 actions puis dépensé 460 actions au L2 avant la limite de temps actif. Les voyants passifs suppriment le retour accidentel à L1 en A70. La première occasion de changer le raisonnement le précède.

| Moment de décision | Hypothèse à examiner | Explication concurrente | Ce qu’il reste à établir |
| --- | --- | --- | --- |
| Avant A59, après la lecture A56 et le changement de liaison | Les deux sources doivent être renseignées. Répéter la commande pourrait apporter la source encore inconnue. | Suivre le repère visuel ou essayer les commandes dans un ordre fixe. | SIC a-t-il identifié et conservé la source lue, puis comparé le gain des deux commandes ? |
| Avant A124, après l’ouverture A123 | Les réponses accessibles pourraient permettre d’utiliser les deux mesures. | Ces formes pourraient être des témoins passifs. | Une possibilité d’action est-elle reconnue, proposée, préférée puis effectivement utilisée ? Quelle mesure justifie la réponse ? |

La [trace native distincte](../sic-generalisation/G03/PRSM.md) rapporte 18 ouvertures au L2 sans sélection active. Elle ne suffit pas pour localiser une panne de mémoire. Le contraste contrôlé [G03](../sic-generalisation/G03/README.md) emploie un témoin spécialisé. R04 reste au degré 0. Ces cas publics servent au développement. Aucun ne rejoint la réserve.

## Le périmètre des 109 jeux

[La campagne F](../sic-generalisation/G01/README.md) fournit 19 768 gestes de décision et cinq récupérations comptées à part. Les 119 familles de code de F et les 14 familles d’attentes proposées ici décrivent deux choses différentes. Une famille de code peut servir plusieurs attentes. Des familles distinctes peuvent partager une même attente.

| Sources recoupées par identifiant de jeu | Jeux |
| --- | ---: |
| Démarches historiques et tests R11 | 12 |
| Démarches historiques seules | 58 |
| Tests R11 seuls | 4 |
| Ni démarche indexée ni test R11 dans ces deux extraits | 35 |
| Total F | **109** |

Les 35 jeux du dernier groupe ont aussi des traces F. Pour eux, partir des critères, des décisions et des retours archivés. La présence d’une piste dans 74 jeux ne mesure aucune compétence. Les [23 fiches rétrospectives](lot-01/fiches.jsonl) sont vérifiées. Aucune qualification de compétence n’en découle. PRSM est un cas externe, hors dénominateur. Voir [les versions et empreintes](sources.json).

## Ordre du chantier

| Lot | Travail | Condition de sortie |
| --- | --- | --- |
| BCA-01 · Étalonner | Décrire séparément les deux décisions de PRSM, les 19 réemplois R11 et deux hypothèses de motif, CONN et SYME. | 23 situations documentées avec leurs inconnues. Une synthèse distingue ce qui est déjà formulé, ce qui est inféré et ce qui reste inaccessible. |
| BCA-02 · Inventorier | Couvrir les 109 jeux F par séries. Commencer par les 35 jeux moins documentés. Chercher aussi les attentes implicites hors des victoires et des 14 familles initiales. | Pour chaque jeu, lister sessions, niveaux et décisions examinés, fiches ou raison d’indétermination. Publier les exclusions et la couverture réelle des gestes. |
| BCA-03 · Comparer | Regrouper les attentes par relation, conditions et réfutation. Chercher dans le code les producteurs, la mémoire, les consommateurs et les spécialistes. | Pour chaque relation retenue, un exemple, un rival et un cas où l’attente doit être abandonnée. Séparer les lacunes de preuve des lacunes du mécanisme. |
| BCA-04 · Éprouver | Sur une branche expérimentale, sélectionner une relation et prédire les choix avant exécution. Comparer témoin, candidat et retrait ciblé de la preuve. | Le premier écart et son usage aval sont traçables. Rapporter aussi les absences d’effet, les récupérations et les dommages. |
| BCA-05 · Transférer | Générer des situations inédites qui préservent la relation en changeant les formes, puis l’inversent à apparence comparable. Confier la réserve à un évaluateur indépendant. | Appliquer les critères [G02–G06](../sic-generalisation/README.md) et [AGENTS.md](../../../AGENTS.md). Les décisions d’intégration et de remplacement restent séparées. |

Le lien avec [EBG](../sic-explanation-generalisation/REPRISE.md) est précis. Dans une explication, remonter du geste à la relation qui rend son effet utile. En extraire des conditions réutilisables, puis vérifier si leur retrait change effectivement le choix et l’emploi du résultat. Le lot 07 garde sa portée initiale. L’inventaire ne modifie ni le registre G03 ni le moteur.

## Lecture reproductible

Depuis ce dossier, utiliser Python 3.10 ou ultérieur sans dépendance externe.

```sh
python3 -B catalogue.py
python3 -B catalogue.py --jeu WA30
python3 -B catalogue.py --pilote
python3 -B -m unittest -v test_catalogue
```

Le lecteur vérifie les sept tables G01 par leurs identifiants de blob Git, recalcule les deux index et vérifie les références des familles. Il fonctionne hors ligne avec ces tables. Les liens vers les traces externes restent à consulter pour instruire chaque fiche. `--ecrire` reconstruit uniquement les deux index dérivés. Conserver les analyses dans des fichiers séparés.
