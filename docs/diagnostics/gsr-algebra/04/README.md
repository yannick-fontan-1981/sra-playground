# Lot 04 · Choisir une expérience et lire son retour

**15 décembre 2026.** Pilote de développement désactivé par défaut. Dans RSRV, le lecteur peut départager deux lois dès le premier clic du niveau 5. Sur les deux campagnes, ce changement conserve le nombre de commandes. Le gain mesuré porte sur le moment où l’incertitude est levée.

## Vérification dans les moteurs

| Jeu | Point de départ et action | Résultat vérifié |
| --- | --- | --- |
| RLAI, relais binaires | Campagne depuis le niveau 1. Essai apparié au niveau 2 avec les deux lois cachées. | 6 niveaux en 16 commandes. Même première commande dans les deux salles identiques à l’écran. Le second clic dépend du retour. |
| RSRV, réservoirs cycliques | Campagne depuis le niveau 1. Essai apparié au niveau 5. | 6 niveaux en 18 commandes. Le premier ticket change à l’activation. Chaque loi mène à une suite différente qui termine la salle. |
| SS01, déplacement sur grille | Niveau 1. Deux déplacements de mise en place puis deux exemples guidés. | Un ticket autonome vers le bas. Le déplacement réfute l’explication par l’axe seul. |
| HDL3, assemblage sur grille | Niveau 1. Deux exemples guidés au bord de la grille. | Un ticket autonome vers la droite. Même conclusion locale avec une autre taille de case et un autre repère visuel. |

Les deux campagnes utilisent le lecteur conditionnel isolé dans V6. Sans option et en observation, tous les tickets sont identiques. En activation, trois expériences par campagne ont chacune un retour qui identifie une loi. Les variantes appariées changent le paramètre caché du jeu sans le communiquer au lecteur.

Sur grille, un adaptateur de test mesure le centre du personnage et le terrain devant lui. L’induction retrouve deux explications compatibles avec les exemples. Le retrait de la mesure de terrain suspend le test. V6 engage une seule commande, le moteur renvoie une image et la réinduction conserve la condition de terrain seule. Ce résultat concerne les cases essayées. La manipulation d’objets, les autres niveaux et la résolution des grilles restent à qualifier.

## Réemploi et limites

- [Calcul commun](../../../../src/sic/algebra/experiment.ts) · les règles du lot 03 ou les projections existantes alimentent C13. P24 vérifie que chaque modèle a une réponse distincte. Le lecteur fournit les coûts et la faisabilité pour le même horizon. La valeur de l’information compare ces suites au meilleur scénario indépendant de la réponse. Dans les essais de grille, P18 vérifie qu’aucune réponse fixe ne suffit pour identifier la loi.
- [Lecteur](../../../../src/sic/conditional-experiment.ts) · passer à la fabrique une option de développement avec `mode` égal à `observe` ou `activate` et les fonctions `observe` et `review`. Sans option, le chemin antérieur reste actif. Une expérience doit couvrir toutes les hypothèses sans surcoût ni annulation et ne peut proposer qu’un geste. Le ticket, la garde et la mémoire appartiennent à V6. P26 confronte les prévisions figées au retour lié à cette observation, cette commande et cette question. Une réponse illisible ne valide aucune hypothèse.
- [Cas du lot 03B](../../../../tests/gsr-algebra-context.test.ts) · le contre-exemple contrôlé sépare le changement de lien de la réutilisation d’une commande. Aucun geste nouveau sur PRSM. Les relectures des lots 03 et 03B gardent les mêmes résultats.
- [Tests des clics](../../../../tests/gsr-algebra-experiment.test.ts) et [des grilles](../../../../tests/gsr-algebra-experiment-grid.test.ts) · les quatre jeux sont des cas de développement. PORT et le transfert inédit restent réservés.

## Reproduire avec Node 24

```powershell
node --test tests/gsr-algebra-context.test.ts tests/gsr-algebra-experiment.test.ts tests/gsr-algebra-experiment-grid.test.ts
npm run typecheck
```

**Intégration en attente.** Le contrôle `npm run test:sic-continuity` en mode `SIC_REUSE_ONLY=1` s’arrête à WA30. Les 31 jeux protégés demandent de nouvelles preuves pour cette empreinte. La campagne globale reste à valider avant fusion.
