# RS-06P · Retenter une commande après un changement de contexte

[Protocole](PROTOCOLE.md) · [Mesures](resultats.json) · [Commande native](probe.mjs) · [Vérification](verify.mjs) · [Tests](../../../../tests/sic-retry-relation.test.ts)

**Quatre crédits de laboratoire en six commandes au maximum, contre zéro pour le départage précédent.** Les deux dispositifs à quatre cases ont servi au diagnostic et les deux à cinq cases au contrôle après gel. Ces essais concernent des rangées synthétiques et n’ajoutent aucun crédit au catalogue.

## Pourquoi le cinquième geste change

Dans [O](../rs06o/README.md), la deuxième commande modifie deux cases. Le lecteur suspend son jugement. La troisième commande n’a aucun effet. La quatrième modifie une seule case. Inner Voice propose alors de réessayer la troisième commande pour atteindre la dernière case différente sans défaire l’effet de la quatrième.

Les quatre commandes sont immédiatement disponibles et chacune a été essayée une fois. Le [départage](../../../../src/sic/observed-command-frontier.ts) réservait toutes les préférences aux premiers essais. Désormais une proposition justifiée sur la scène présente peut départager ces commandes. Les tests réservés au premier contact restent séparés. Le calcul conserve le coût d’accès, le report après réfutation, le nombre d’essais et l’exclusion des commandes déjà mesurées dans l’état courant.

| Dispositif | Source utilisée | Ancien choix jusqu’à 6 gestes | Moteur commun | Retrait de C24 |
|---|---:|---|---|---|
| 4 cases horizontales | 4 | Aucun crédit | Crédit au geste 5 | Non testé sur cette variante |
| 4 cases verticales | 4 | Aucun crédit | Crédit au geste 5 | Non testé sur cette variante |
| 5 cases horizontales | 5 | Aucun crédit | Crédit au geste 6 | Aucun crédit |
| 5 cases verticales | 5 | Aucun crédit | Crédit au geste 6 | Aucun crédit |

Pour les rangées à cinq cases, la taille, la disposition, les positions, les couleurs et la case à retenter changent. Le témoin reprend le fichier de classement de `072318143` dans Git. Les préfixes, les commandes disponibles et le nombre d’essais concordent avant le choix décisif. Retirer C24 laisse le même parcours que l’ancien départage. Les deux contrôles contradictoires conservent le refus du geste 3 et leur parcours sans crédit.

## Limite de la comparaison

À l’instant décisif, une règle directe qui connaît les limites des cases et choisit l’unique couleur minoritaire trouve le même clic sur les deux dispositifs de transfert. Ce calcul indépendant est observé sur la scène commune. Il ne constitue pas une exécution autonome depuis L1. La supériorité face à cette règle reste ouverte. Dans les 111 journaux de M, aucun reçu du lecteur de rangées ne permet de mesurer un gain de cette modification. Le contrôle des jeux de M est une relecture d’archives.

## Reproduire avec Node 24

Depuis la racine, choisir un répertoire de sortie vide. Les journaux contiennent les tickets, les prédictions et les effets. Le contrôle final enregistre les résultats sans les identifiants de session.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs06p'
node --test tests/sic-retry-relation.test.ts
node "$d/probe.mjs" trace "<répertoire>/order.json"
foreach ($variant in 'active','holdout','holdout-legacy','holdout-withdrawn','contradiction') {
  node "$d/probe.mjs" $variant "<répertoire>/$variant.json"
}
node "$d/verify.mjs" "<répertoire>" "$d/resultats.json"
```
