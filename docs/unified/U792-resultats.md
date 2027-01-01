# U792b · La réserve change le coût, deux autres relations changent la décision

[Protocole](U792-protocole.md) · [Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/7cfb4eedebffe97e5b92674a45c3a6c63e9a4589) · [Vérification](../../scripts/unified/provision-verdict.mjs) · [Dossier SS02](distillation/SS02.md)

**80 niveaux sur 270 pour K seul, 9 jeux sur 40.** Les gestes de 39 départs sont inchangés. La seule différence concerne un niveau supplémentaire sur SS02, déjà ouvert. Les onze essais appariés couvrent 440 départs et 25 548 gestes contrôlés. Aucune modification de H, de U447z, ni lecture du jury.

## Ce qui change au geste 99

L’ancienne recherche abandonne devant deux occupations à rendre simultanées. K émet désormais la commande 1 et prévoit 79 gestes pour les occupations puis sept gestes pour sortir. Sur les 96 commandes autorisées, il en utilise 86. Les 85 retours intermédiaires confirment sa prévision. Le dernier geste donne le crédit. Les supports sont établis aux gestes 109, 124 et 163 sur les sites locaux 128, 129 et 248. La troisième conversion du parcours de H se fait ailleurs, en 208. La trace du spécialiste n’est pas consultée par K.

Deux charges sont disponibles du côté du mobile. Ouvrir le premier passage envisagé en coûte deux, en donne deux, en immobilise une et laisse exactement le moyen de rejoindre l’autre région. À l’inverse, le passage qui paraît le moins cher en coûte une, en rend une qui doit y rester, et laisse un déficit d’une unité pour le passage suivant. L’hypothèse change l’ordre d’examen des régions 115 et 231, ici identifiées par les marques à servir.

| Intervention | Niveaux A | Niveaux B | Jeux A+B | Gestes | SS02 |
|---|---:|---:|---:|---:|---:|
| U791, stock sans limite de région, entrave permanente ou ces deux retraits, chacun | 32 | 47 | 9 | 2 312 | 3/8 |
| Modèle complet | 32 | 48 | 9 | 2 398 | 4/8 |
| Sans anticipation, sans apport futur ou sans retenue locale, chacun | 32 | 48 | 9 | 2 398 | 4/8 |
| Direct et permutation, chacun | 32 | 48 | 9 | 2 398 | 4/8 |
| Première proposition admissible | 25 | 37 | 7 | 1 912 | 4/8 |

L’interaction de +1 niveau concerne la restriction aux charges accessibles et la révision des entraves. Retirer la prévision des réserves ou l’un de ses termes conserve **toutes les commandes**. Son effet mesuré est de ramener le placement de 178 à 173 développements après le premier essai de 7 500, et le coût de la campagne de 7 333 107 à 7 332 789 unités de transition. À la première commande supplémentaire, le coût complet avec reprise est de 7 681 développements et 74 246 unités.

## Limites

Au total, 17 départs avec action, 14 premiers crédits, 328 arbitrages entre plusieurs propositions, 517 396 développements, 29 branches au maximum. Sur 2 429 événements, médiane 6,75 ms, p95 13,22 ms et maximum 1 770 ms, instrumentation et charge concurrente à considérer. Aucune annulation ou réinitialisation. Les diagnostics et budgets détaillés sont dans [l’archive](evidence/U792b-native.json.gz).

La première abstention de K est désormais au geste 185. Il reste des charges visibles, mais le coût calculé pour la marque la plus accessible atteint la pénalité d’indisponibilité. Remonter depuis la réalisation du placement et depuis l’arrivée, en autorisant une hypothèse de transformation du support, puis exiger une attribution distincte des moyens nécessaires. Aucun transfert indépendant établi.

```sh
node scripts/unified/provision-verdict.mjs
node --test tests/unified/common-provision.test.mjs tests/unified/common-provision-verdict.test.mjs
```
