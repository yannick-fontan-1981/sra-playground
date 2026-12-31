# AC6 · Faut-il cent fois plus d'archétypes ?

**Oui à une exploration cent fois plus large. Je déconseille de fixer le même quota de fiches aux trois familles.** Le bon test est de prendre une question que GSA ne sait pas trancher et d'identifier la distinction manquante. Une seule distinction peut changer des dizaines de compositions. Cent variantes d'un même principe peuvent aussi suffire à évincer une réponse utile.

Le [rapport AC5](AC5-structure.md) expose la matrice des trois familles et des quatre aspects. AC6 rend certaines prémisses et certains motifs de révision consultables hors pilote.

## 1. Quel patrimoine voulons-nous agrandir ?

Trois inventaires ont des unités différentes.

- Le relevé [U576a](../unified/evidence/U576a-lineage.json.gz) contient 226 couples modèle–principe, 208 adresses de programme distinctes côté modèles et 199 côté principes. Dans 30 couples, les deux adresses coïncident. Ces nombres ne donnent pas un total d'archétypes.
- Les 207 couples historiques réunissent 22 formes et 16 méthodes, dans 125 associations effectivement rencontrées. Ajouter les types de départ et d'arrivée donne 204 signatures distinctes. Les trois collisions restantes méritent une lecture sémantique. Les 19 extensions ont un autre format.
- Les neuf déclarations AC3 et AC5 se répartissent en quatre pour le monde, trois pour le raisonnement, deux pour la mobilisation. Pour le test de charge, AC6 utilise un jeu distinct de neuf règles de mêmes effectifs. Les variantes artificielles restent dans le banc. Un deuxième jeu de neuf règles décrit l'accès aux moyens. Aucun de ces décomptes ne mesure un gain autonome.

| Famille | Ce qu'il faut multiplier en priorité | Ce qui doit rester dynamique | Test de valeur |
|---|---|---|---|
| **Monde** | Conditions de validité, effets secondaires, délais, réversibilité, ressources et exceptions | Qui répond ici, dans quel repère et pour combien de temps | Une nouvelle prévision sépare deux états jusque-là confondus |
| **Raisonnement** | Moyens d'obtenir une preuve, garanties, conditions d'échec, révision et reprise | Sous-buts, affectations, ordre et alternatives | À ressources égales, un moyen valide est retrouvé plus tôt ou un faux plan est écarté |
| **Mobilisation** | Questions qui méritent un calcul, échéances, droits et motifs de renoncement | Quel besoin appeler maintenant, quelle information serait décisive | Un meilleur choix après coût, avec les occasions manquées et les régressions |

Une faiblesse du monde ne se traite pas en ajoutant une méthode de recherche. Une méthode déjà présente mais introuvable peut demander une meilleure entrée par effet. Une méthode trouvée trop tard peut demander une nouvelle règle d'appel.

## 2. Expérience ×100

Le [générateur](../../scripts/knowledge/scale.mjs) construit 9, 90 puis 900 déclarations hors pilote. À 900, il y a 400 règles du monde, 300 de raisonnement et 200 de mobilisation. La question est de savoir si deux prévisions différentes peuvent être comparées pendant un geste fixé. Les règles artificielles répliquent des structures. Elles ne sont pas 891 découvertes.

| Cas | Recherche limitée à 32 opérations | Résultat |
|---|---|---|
| 9 règles | 9 lectures de règles | Preuve trouvée |
| 900, effets séparés | 9 lectures de règles | Même preuve |
| 900, producteurs concurrents placés devant la réponse | 32 lectures sans filtre | Question ouverte |
| 900, mêmes concurrents avec filtre | 9 lectures et 8 contrôles communs | 891 fiches écartées et même preuve |
| 900, prémisse discriminante en dernier | 9 lectures et 8 contrôles communs | Même preuve après normalisation de l'ordre des conditions |
| 900, prémisse discriminante inconnue | Budget épuisé | Le lecteur ne peut pas écarter le groupe au motif qu'il manque une preuve |

Le [compilateur](../../src/gsa/knowledge/premises.mjs) regroupe les producteurs contigus d'un effet qui ont les mêmes prémisses observables. Il écarte un groupe seulement si une prémisse nécessaire est explicitement contredite. La consultation d'un groupe compte dans les 32 opérations. Les 32 opérations de ce banc comptent des consultations de règles et des contrôles communs, pas des états physiques développés comme dans AC5.

Le cas concurrent est volontairement défavorable à la lecture en ordre d'enregistrement et favorable au regroupement. Le filtre n'apporte aucune garantie lorsque les hypothèses restent également plausibles. L'essai ne chiffre pas le rappel sur 900 connaissances indépendantes. Temps indicatifs sur Node 24.22.3, 200 requêtes après 10 chauffes, hors acquisition et construction des faits. Sur un relevé du cas concurrent à 900 déclarations, compilation en 7,3 ms et p95 de requête à 0,012 ms. Le coût d'une scène complète reste à mesurer séparément.

## 3. Une différence de sens qui change le calcul

Les fiches historiques W148 et W175 partagent la signature `chain / compose / resource / access`. W148 considère le financement de l'utilisation après avoir obtenu l'accès. W175 considère la création d'un support et la place nécessaire à la manœuvre. Fusionner les deux sur leur seule signature ferait perdre des conditions importantes.

Le [nouveau jeu de règles](../../src/gsa/knowledge/continuation.mjs) expose trois obligations indépendantes et la possibilité que chacune soit explicitement sans objet. Pour le modèle synthétique, une suite est prête si l'accès est obtenu, le paiement couvert lorsqu'il est requis, le support présent lorsqu'il est requis et la place disponible lorsqu'elle est nécessaire. Toutes les conditions concernent le même instant et la même opération. Une information absente ne dispense d'aucune obligation.

| Aspect | Application |
|---|---|
| Modèle | Distinguer la condition requise et le fait qu'elle est satisfaite |
| Principe | Conjonction des obligations actives, avec preuve distincte pour chaque dispense |
| Expérience | Énumérer les 128 états booléens et comparer à un calcul direct complet et au test simplifié de l'accès |
| Métacognition | Si la preuve de place est retirée, rouvrir la faisabilité et la projection. Conserver la validité des autres conditions et l'intérêt éventuel d'un contrôle |

Le test de l'accès seul accepte 64 états. **27 satisfont réellement le contrat et 37 sont des faux positifs.** La recherche déclarative et le calcul direct complet concordent dans les 128 cas. Cette expérience finie valide la distinction et l'implémentation. Elle ne prouve pas une supériorité sur un calcul direct qui connaît déjà toutes les conditions.

Deux autres paires à examiner dans le [patrimoine historique](../unified/distillation/widening.json) sont W020/W117, cumul des visites et validation terminale, puis W030/W161, bilan total et répartition entre stocks. Ce sont des rapprochements de travail, pas des doublons avérés.

## 4. Réviser sans tout abandonner

Une question porte sur une liaison locale et, lorsqu'il est spécifié, un instant unique. Les appuis et objections ont des références distinctes. Le retrait d'une référence réévalue les demandes indiquées et signale lesquelles ont perdu leur preuve. Les calculs ne déduisent pas l'indépendance causale de deux sources. Les tests fournissent des appuis distincts. Aucun transfert automatique après changement de scène.

| Statut temporel | Réponse du lecteur |
|---|---|
| Maintenir | La condition est soutenue et reste requise dans sa fenêtre. |
| Établir maintenant | La condition est requise mais incompatible avec les faits présents. Il reste à rechercher un moyen ou à abandonner ce sous-but. |
| Différer | La fenêtre n'est pas ouverte. On ne réserve pas une ressource avant d'en avoir besoin. |
| Information insuffisante | Prémisse manquante, preuve contestée ou budget épuisé. La cause détaillée est conservée. |

Au-delà de l'échéance la demande sort du contrôle. Sur le cas construit, masquer la butée laisse les preuves de contrôle et de déplacement projeté disponibles. Son départ observé invalide l'arrêt, mais permet de prévoir une translation dans le modèle simplifié. La perte de la preuve du contrôle remet en question les deux projections. Le but d'origine ne se déduit pas de ce diagnostic. Un échéancier fourni n'établit pas que le pilote sait le découvrir.

Sur **407 gestes de M0R0** déjà autorisés, les huit reprises identifiées par HID ont été examinées. Le [lecteur AC6](../../scripts/knowledge/revision.mjs) projette les deux participants avant chaque retour, à partir de la sélection précédente, de la commande publique et de l'hypothèse du pas géométrique AC5. Le terme « occupé » concerne ici la présence de la butée identifiée à l'arrivée. Il ne décrit pas tous les obstacles possibles. Huit prévisions de groupe justes avec le calcul direct AC5, huit avec neuf règles et huit avec 900 règles de charge. Le maximum passe de 12 à 23 opérations. Deux reprises exigent la branche d'arrêt, dans la même situation des deux parcours. Aucun geste hôte dans ces traces, donc aucune restauration exacte testable ici. Les changements de prémisses sont testés séparément en synthétique. Aucun gain de jeu ni maintien effectif d'un plan privé n'est revendiqué.

## 5. Programme d'expansion

1. **Étendre la description à tout le patrimoine existant.** Pour chaque entrée, distinguer définition, obligation, moyen de vérification et motif de réouverture. Exiger une distinction observable avant de fusionner ou de dédoubler une fiche.
2. **Produire de nombreux contre-exemples.** Faire varier une seule condition puis des interactions motivées. Prioriser les cas où deux explications font aujourd'hui la même prédiction mais exigeraient des décisions différentes.
3. **Accroître progressivement la concurrence réelle.** Mesurer la première récupération utile, les moyens perdus sous budget, les abstentions erronées, le temps et la mémoire. Inclure des prémisses contestées, des alternatives dispersées et des candidats réellement différents. Les variantes de charge ne passent pas dans la base.
4. **Décider avec HID sur les résultats.** Comparer à une correction directe complète, à une recherche sans index et à des retraits. Mesurer les gestes et pertes après intervention native avant toute promotion. Seuil de consultation visé de 2 ms au p95 hors capteurs, mandat de lecture seule maintenu.

### Reproduction

```powershell
git fetch origin feat/gsa-world-models
node scripts/knowledge/scale.mjs
node scripts/knowledge/continuation.mjs
node scripts/knowledge/revision.mjs
node --test tests/knowledge/premises.test.mjs
```

Le dernier test lit les données publiques U595i et le contrôle U595j depuis le commit HID 347b15556. Il exécute aussi la charge à 900 règles sur les huit reprises. Le lecteur reste isolé. Ne pas l'importer suffit à le désactiver.
