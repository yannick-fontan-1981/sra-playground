# F2 — candidat perceptif à trois corps, remis pour intégration

## Résultat et provenance

Le moteur isolé est figé à
`d21c2c5a2e22628fd3b9909b4390bf60a18ac0ad`, depuis
`19f75c0c1d792e5a29d297d14588ce2df7f12fa3`.
La seule source de production changée est
`src/sic/observed-actor-composition.ts`.
La branche locale est `local/sic-roster-substrate`.
Cette remise ne publie rien, ne modifie pas le registre central et ne promeut
aucune version. La racine reste responsable de l’intégration et de la publication.

Sur les deux cartes publiques F2-02-T0-B et F2-02-T1-B, le microscope compare
les mêmes six commandes de départ, avec arrêt volontaire préconsigné et plafond
96 opérations / 85 000 ms conservé. Il exécute un seul propriétaire de source,
sans runtime natif complet ni arbitrage entre familles.

| Constat | Référence 19f75 | Candidat d21c2c5a |
|---|---|---|
| Première commande | ACTION1 | ACTION6 vers le corps visible supplémentaire |
| Premier retour | `actor_outcome_contradicted` | `candidate_selection_verified` |
| Roster conservé avant le clic | Deux encres | Les mêmes deux encres |
| Roster après le clic | Deux encres | Trois encres, après le contraste du marqueur |
| Motricité du nouveau corps | Non acquise dans le préfixe | Acquise séparément à l’opération 5, ACTION4 |
| Arrêt | Volontaire, après 6 commandes | Volontaire, après 6 commandes |

Pour chaque version et carte, **39 imports exécutés** sont comparés aux objets
Git du SHA annoncé. Le seul import différent entre les deux versions est le
fichier de production mentionné ci-dessus. Les cartes, les pixels initiaux, le
noyau, le lecteur et les plafonds sont identiques. Le détail vérifiable est dans
`roster-diagnostic-comparison.json` et les quatre reçus `microscope-before/` et
`microscope-after/`.

## Cause et contrat corrigé

Le détecteur visible voyait deux encres, et le détecteur d’un contrôle occupé
en voyait deux autres, avec une encre commune : le corps actuellement sélectionné.
Leur grille, leur motif et leur sol concordaient. Une condition exigeait pourtant
au moins trois encres dans le détecteur visible avant de rapprocher les deux
hypothèses. Le troisième corps restait donc hors des questions proposées.

Le rapprochement autorise maintenant une question de sélection. Il n’ajoute
pas directement le corps au roster. Le retour doit montrer un seul marqueur
actif sur le candidat, la disparition du marqueur sur l’ancien corps et
l’immobilité de tous les corps. Les deux modifications de marqueur sont
contrôlées pixel par pixel. Le clic ne crée ni direction, ni rôle moteur, ni
certificat de niveau terminé. Le moteur acquiert ensuite la motricité sur un
déplacement public distinct.

Un refus ou un retour ambigu reste attaché au candidat, à sa position, au
contrôleur et à l’interface observés. Il conserve les effets déjà acquis. Après
confirmation d’un corps supplémentaire, les plans indexés sur le roster partiel
sont reconstruits. Les mémoires de transport et de couverture désactivées sont
archivées avec leurs preuves ; les rôles existants restent directement dans
`h.roles` et utilisables. Un contrat supplémentaire le vérifie par une vraie
continuation proposée puis exécutée, qui cite le retour moteur antérieur sans
recommencer son étalonnage.

## Contrôles et requalification des attentes anciennes

Le premier lot perceptif de 14 contrats donne **3/14** sur la référence et
**14/14** sur le candidat. Le quinzième contrat vérifie la consommation effective
d’un moteur antérieur après l’élargissement : le lot final, de source identique
dans les deux checkouts, donne **3/15** puis **15/15**.

Les contrôles couvrent un faux acteur dont le clic est refusé, une couleur
ambiguë, un substrat incompatible, l’absence de commande de sélection, deux
marqueurs actifs, un corps manquant ou déplacé, un changement de niveau, un
changement de prémisse, plusieurs palettes, deux formes, des grilles décalées et
des commandes de déplacement permutées. Ils vérifient aussi la conservation des
destinations et la non-réduction du roster courant par une mémoire d’un niveau
antérieur.

Le lot associé initial avait **45/47** succès. Les deux échecs restent conservés
dans `roster-and-condition-controls.tap` et le fichier de test original est
archivé. Le premier exigeait exactement l’ancienne première commande ACTION1 ;
le nouveau clic perceptif change volontairement cette décision. Le second
transformait seulement les deux encres mémorisées dans l’ancien checkpoint :
la mise à l’échelle du troisième corps doublait son marqueur. Le transformateur
corrigé dérive les corps des pixels du témoin complet. Un contrôle indépendant
reproduit le double marqueur ancien sur un corps parmi trois, puis vérifie un
seul marqueur sur chacun des trois avec la transformation corrigée.

Les tests de condition révisés gardent l’exigence d’une sortie physique sous
condition maintenue, l’immobilité du détenteur et des autres corps, l’usage de la
commande réellement apprise et la conservation d’un propriétaire qui possède
déjà une continuation admissible. Le plafond du contrôle de forme reste de
32 opérations ; celui du contrôle de palette reste de 96. Les témoins de service
depuis leur checkpoint public sont inchangés. Les mêmes **9/9** contrôles de
condition révisés passent sur la référence. Le lot candidat associé donne
**48/48**, plus **5/5** anciens contrôles de roster, avant l’ajout du quinzième
contrat séparément vérifié. Le typecheck ciblé de la source passe.

Une limite est conservée explicitement : dans les deux variations de transfert,
la sortie physique est réalisée à l’opération 8 ou 7, mais son retour de porte
reste `arrival_gate_outcome_unobserved`, avec `matched:null` et clôture du
préfixe. Les tests vérifient cette clôture ; ils n’en font pas une condition
mesurée. Aucun seuil de contrôle natif n’a été changé.

## Compteurs et prochain maillon

- Deux cartes déjà existantes, zéro carte et zéro composition nouvelles.
- Quatre préfixes de composant, zéro nouvel épisode natif complet.
- Zéro victoire autonome, paire stricte, chaîne complète ou transfert indépendant crédité.
- Les reçus F2 du runtime complet à 96/85 sur les versions antérieures restent inchangés.

Le prochain essai nécessaire est le rejeu natif sur une seule union figée,
après intégration avec les autres corrections. Il doit vérifier que l’arbitrage
accepte la sélection qualifiée, exploite les trois corps et conserve la condition
pendant le passage jusqu’à l’objectif. Le microscope s’arrête avant ce verdict.
Les témoins obligatoires concernés doivent être rejoués au même budget avant
toute promotion. Le gate de continuité historique n’a pas été exécuté pour cette
seule remise.

## Reprise et commandes

Les quatre microscopes sont terminés, avec sorties conservées. Ne pas les
relancer dans leurs dossiers : le lecteur refuse d’écraser un résultat existant.
Le fichier `roster-checkpoint-complete.json` relève les chemins et empreintes.

Commande du lecteur, à utiliser seulement pour un nouveau dossier de diagnostic :

```sh
node --import=./scripts/sic-public-replay/sealed-level-guard.mjs \
  scripts/probe-sic-roster-substrate.mjs ROOT_MOTEUR SHA_MOTEUR \
  local-evidence/roster-probe-cases.json NOUVEAU_DOSSIER
```

Les sélecteurs unitaires utilisés sont consignés dans `roster-validation.json`.
Les exports moteur d21c2c5a sont dans le dossier frère
`roster-substrate-artifacts/`, avec prérequis Git 19f75c0c. Le bundle final ajoute
les diagnostics, les reçus et le quinzième contrat sans changement supplémentaire
des sources de production.
