# REPRISE-GSA · Après B130, fragments de domaine

## 1. Références durables et règle de reprise

- Dépôt : https://github.com/yannick-fontan-1981/sra-playground
- Branche de recherche : `feat/gsa-world-models`.
- Tête de reprise de ce lot : `913576628e8a301f1949f7230cab8dc43b98e0b2`.
- Commits de code, dans l’ordre :

| Lot | SHA |
|---|---|
| B125 | `2d202fca54160f34b4a8a9d6d7a94cffb502f0b3` |
| B126 | `698655e544e43e9b0a48a0b2f9583ba0719582fe` |
| B127 | `a3d5031cf9bbf124ec9705a7b6abf551e79e6730` |
| B128–B129 | `0659a665ca34428ba8d6b4cb132d5ae83cd6a9eb` |

- Ce document, B130, le sommaire, la matrice et `domaine-resultats.json` arrivent dans le commit documentaire descendant. **Relire la tête distante** et continuer depuis elle.
- Répertoire : `docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/`.

B125–B130 sont achevés au sens de leur programme : contrats, réductions conditionnelles, carte d’obligations, prédicat de Horn, composition, compteurs. **Aucune promotion intégrale.** Le joueur, les jeux et le site n’ont pas été modifiés. Aucun merge sur `main`.

Avant toute modification, lire les `AGENTS.md` applicables, vérifier la tête distante et préserver les travaux étrangers. Ne pas réinitialiser une autre copie de travail pour retrouver ces SHA. Si B131 est déjà occupé, reprendre le dernier lot intégré.

## 2. Fichiers à lire

1. `B130.md` : bilan, compteurs, limites, priorité.
2. `B125.md` et `B126.md` : contrats G02 et E3-03, puis leur réduction E07.
3. `B127.md` : obligations Q02 et E8-08, y compris le reliquat `Pair`.
4. `B128.md` et `B129.md` : circuit de Horn et composition avec GI01-MIN.
5. `domaine-resultats.json` : empreintes et compteurs de la reprise Node v20.15.0.
6. `gi01-resultats.json` : reçu historique Node v24.24.0 des bancs GI01. Ne pas le confondre avec les fermetures de contexte.

Les index B104 et B72 n’ont pas été réécrits. Les 47 et les 396 restent les compteurs historiques.

## 3. État exact

| Compteur | Valeur |
|---|---:|
| Catalogue | 443 |
| Traductions historiques | 47 |
| Contrats intégraux ouverts | 396 |
| Groupes | 31 |
| Profils de dépendances | 69 |
| Promotions intégrales B125–B130 | 0 |

Fragments conditionnels : E3-03, G02, Q02, E8-08, F06, L05. L03 et X07 restent des applications conditionnelles dont le prédicat n’est pas construit. X07 peut être non monotone.

## 4. Contrôles

Depuis `suite/` :

```sh
node consolidation.mjs
node controle-gi01.mjs
node controle-gi01-recherche.mjs
node controle-domaine-contrat.mjs
node controle-domaine.mjs
node controle-affectation.mjs
node controle-predicat.mjs
```

La reprise enregistrée utilise Node v20.15.0. Les compteurs GI01 coïncident avec le reçu v24. Les durées de cette machine sont dans `domaine-resultats.json`.

## 5. Obstacles à conserver

- Minimalité par inclusion et cardinalité minimum sont distinctes. L’ordre des hypothèses choisit un minimal.
- Un budget interrompu ne prouve pas l’impossibilité.
- `Pair` sans `Injection` peut être un reliquat.
- Une population vide a une injection mathématique que B73 refuse. Ne pas élargir B73 en silence.
- Un optimum de coût peut être instable.
- Les 5 054 fermetures de contexte ne sont pas les 5 054 tables de déterminants.
- Les 6 811 appels du juge G02 et les 6 741 appels E07 sont deux familles.
- Une représentation compacte n’est pas la liste de ses éléments.
- GI03 porte sur l’information disponible dans une trace. Cette information ne se fabrique pas dans le décodeur.

## 6. Programme suivant

| Lot | Travail | Condition d’achèvement |
|---|---|---|
| B131 | Décodeur Q02 : `Pair` seulement avec `Injection`. Contrat séparé des populations vides, sans modifier le noyau non vide | Tests du reliquat, de l’injection vide et de la bijection vide ; Q02 toujours non promue |
| B132 | Prouver ou refuser la croissance d’un fragment déclaré de L03 avant d’écrire un circuit | Si la croissance échoue, le fragment reste hors GI01-MIN, avec contre-exemple |
| B133 | Auditer l’information des vingt fiches GI03 | Pour chaque fiche : ce qui est observé, ce qui manque, ce qu’un décodeur ne peut pas inventer |

Estimation : un lot pour B131, un lot de preuve pour B132, puis un audit GI03 en plusieurs lots. Ne pas annoncer une date de fermeture des 396 contrats.

## 7. Prompt autonome à copier

```text
# GSA — Reprendre après B130

Reprends réellement le dépôt yannick-fontan-1981/sra-playground,
branche feat/gsa-world-models, sans travailler sur main.

Tête de reprise des lots B125–B129 :
2d202fca54160f34b4a8a9d6d7a94cffb502f0b3
698655e544e43e9b0a48a0b2f9583ba0719582fe
a3d5031cf9bbf124ec9705a7b6abf551e79e6730
0659a665ca34428ba8d6b4cb132d5ae83cd6a9eb
Le commit documentaire B130, REPRISE-GSA, la matrice et
domaine-resultats.json suivent. Vérifie la tête distante et reprends
la version la plus récente, en préservant les travaux étrangers.
Lis les AGENTS.md applicables. Vérifie que B131 est libre.

Répertoire :
docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/

Lis d'abord REPRISE-GSA.md, B130.md et domaine-resultats.json.

État strict : 443 capacités ; 47 traductions historiques ;
396 contrats intégraux ouverts ; 31 groupes ; 69 profils.
B125–B130 ajoutent six fragments conditionnels :
E3-03 et G02 par E07 ; Q02 par B73 non modifié ; E8-08 par GI01-STABLE ;
F06 et L05 par un circuit de Horn puis GI01-MIN.
Aucune promotion intégrale. L03 et X07 n'ont pas de prédicat construit.

Les 5054 fermetures de contexte ne sont pas les 5054 tables de déterminants.
Les 6811 appels du juge G02 et les 6741 appels E07 sont deux familles.
Les 13 injections Q02 sont une somme de témoins sur 26 matrices.
Les 5356 requêtes booléennes ne sont pas 5356 capacités.
Les 648 profils stables de taille 3 ne sont pas tous les profils.

Priorité :
B131 — décodeur Q02 qui exige le fait Injection avant de lire Pair,
et contrat séparé des populations vides, sans modifier B73 sur le fragment non vide.
B132 — prouver la croissance d'un fragment L03 avant tout circuit.
B133 — auditer l'information disponible des 20 fiches GI03.
Ne pas envoyer un prédicat non monotone à GI01-MIN.
Ne pas inventer une minimalité universelle ni une preuve d'impossibilité
à partir d'un budget interrompu.

Pour chaque résultat : entrées et sorties, construction, générateurs,
correction, complétude, terminaison, coûts, hypothèses, contre-exemples,
juge indépendant. Aucun calcul décisif dans l'hôte, le prétraitement
ou le décodeur.

Aucun changement du joueur, aucune campagne de jeux, aucune fusion sur main,
aucun déploiement du site. Commits cohérents et poussée sur
feat/gsa-world-models, puis vérification des SHA distants.
Si l'écriture est bloquée, prépare un patch applicable.
Poursuis par petits lots jusqu'au bilan de la priorité choisie.
Termine par les avancées, les compteurs stricts, les SHA, les liens
permanents, l'estimation révisée et un nouveau prompt autonome.
```
