# RS-06X · Déclenchement des relations composées

[Protocole](PROTOCOLE.md) · [Relations](../../../../src/sic/composed-questions.ts) · [Résultats](resultats.jsonl) · [Tests](../../../../tests/sic-composed-questions.test.ts)

## SMLP depuis le premier niveau

Le lecteur distingue plusieurs acteurs et un seul récepteur. Il peut présumer qu’une arrivée par acteur contribue à un même résultat. Le but exact reste à découvrir. Chaque acteur repéré fournit un critère distinct (**C14**). Pour **C07**, deux trajets doivent apporter deux contributions différentes. Pour **C23**, deux conditions d’arrivée doivent pouvoir varier pendant le lancement. Un trajet accessible depuis un point distinct du récepteur fournit ici cet indice de variabilité. Cette présupposition laisse ouverte la possibilité qu’un seul mobile suffise ou que les arrivées puissent être décalées.

Sur les 31 propositions du lecteur, les trois questions s’ouvrent ensemble. Les [tests de séparation](../../../../tests/sic-composed-questions.test.ts) retirent un apport ou figent une condition. Le moteur demande aussi une projection pour tous les acteurs avant de considérer l’application prête. Les dix lancements comprennent cinq observations initiales sans crédit, quatre applications jugées prêtes et un essai dont les modèles restaient partagés. Ces cinq derniers lancements donnent chacun un crédit. Le niveau 2 passe par l’exploration générale. Les trois questions sont corrélées sur ce jeu, leur utilité individuelle reste inconnue. Un crédit ne prouve pas la simultanéité exacte des arrivées.

Le parcours retrouve les six crédits de M en **59 gestes**. Le [chargeur](native.mjs) recueille les faits à la proposition puis les mouvements au retour. Après ce parcours, deux contrôles ont été renforcés. Le [vérificateur](verify.mjs) réexamine les 31 propositions pour la disponibilité de tous les trajets et les quatre animations pour l’exclusion de la dernière position. Les entrées de décision restent identiques. Le parcours complet n’a pas été relancé après ces deux précisions.

## C12 · Une prévision de durée à portée limitée

Le lecteur temporel attend deux déplacements observés d’une cellule pour le même mobile et de même durée. Le moteur commun ouvre alors une question sur le prochain déplacement. Le calcul de l’intervalle de base n’utilise que les durées ainsi étayées. Le dernier pas vers le récepteur est écarté car le lecteur peut reconstituer cette date après disparition. Le contrôle tronque la trajectoire au deuxième témoin et retrouve l’ouverture sans information ultérieure.

Quatre animations, dix attentes. Les dix déplacements immédiatement suivants prennent les trois images prévues. Sur les 187 intervalles visibles ultérieurs, en incluant ces dix, deux prennent plus de temps. Au geste 45, neuf images pour le mobile 12. Au geste 51, six pour le mobile 7. Ces exceptions limitent l’extrapolation d’une cadence locale. Le calcul des délais particuliers et l’examen des trajectoires restent nécessaires.

## C15 · Accord et choix

Dans [Inner Voice](../../../../src/sic/inner-voice-rivals.ts), les recommandations d’une même observation alimentent C15. Un accord entre deux lois suffit à faire émerger une commande candidate. Le choix commun exige ensuite une seule commande recevable par tous les modèles encore en lice. Un modèle seul peut agir sans consensus.

Les entrées sont reprises des [traces S](../rs06s/README.md), sans nouvelle campagne. Pour MIND, le nouveau calcul sur les 31 ensembles de recommandations retrouve les 18 accords, deux désaccords et onze abstentions. Retirer l’avis d’un modèle encore attendu suspend le choix commun dans les 18 cas. Pour CATL, les classes d’équivalence déjà vérifiées par S servent de témoin négatif. Les 40 doubles écritures et les huit cas simples restent à une seule voix. Le contrôle ne reconstruit pas la grammaire de CATL ni le jeu complet. Aucun gain de crédit ou changement de commande démontré.

Typage et 1 074 tests ciblés réussis.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique'
node "$dir/rs06s/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06S
node "$dir/rs06x/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06X
```
