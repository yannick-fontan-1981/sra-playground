# RS-09J · Ce que le geste vérifie

[Tableau des 28 cohérences et des 32 principes](INVENTAIRE.md) · [Hypothèses préalables](PROTOCOLE.md) · [Mesures](parcours.json) · [Contrôles locaux](retraits.json) · [Relecture de SS10](relecture.json)

## Résultat

Le moteur commun distingue la sélection, la préparation et le geste porteur du test. Sur SS13 L5, **deux relèves mais un seul effet actif maintenu**. La conduite est identique à [09I](../rs09i/README.md). Les deux signaux étaient déjà expliqués par l’occupation conjointe. C19 rend l’hypothèse de substitution vérifiable sur les extrémités de l’échange. Son retrait laisse inchangée la décision initiale dans les trois présentations.

| Geste du L5 | Observation et calcul | Portée |
| --- | --- | --- |
| 1 | C24 relie le choix de l’acteur aux aptitudes observées en L1 et L3 et aux instances reconnues à la fin du L4. | Le clic ne vérifie aucun échange. |
| 2 | C20 et C19. Le premier contact reste occupé. L’acteur prend l’ancienne place de la charge, qui reprend son contact. | Le dessin reste éteint. Le maintien d’un effet actif est exclu. |
| 5 | C13 et C23. Le second contact est occupé. Le motif change. | Sur huit tables compatibles, quatre restent possibles. Aucune preuve de nécessité de chacun des deux contacts. |
| 6 | C19 et P14. La deuxième charge relève l’autre acteur et le motif reste allumé. | Une charge absente, un acteur mal situé ou un dessin illisible interdisent la conclusion de maintien. |
| 22 | C28. Un transfert est observé après déplacement du réflecteur. | La demande d’occupation peut être réexaminée. |
| 38 | C14. L’occupation finale est suivie du crédit officiel. | Ce crédit clôt le préfixe. Il ne prouve pas le rôle causal des étapes antérieures. |

## Portée du contrôle

- **SS13** en mode SIC actif, du L1 au L5, révision moteur `644d585dde5cd9ada1280febd500131c19b23884`. Un seul processus, plafond usuel de 240 par niveau. 49, 115, 84, 32 puis 38 gestes, soit 318 en 143,528 secondes moteur. Cinq crédits. Même empreinte des tickets et des retours que sur 09I à chaque frontière. Les neuf préfixes du L5 couvrent 3 sélections, 30 préparations et 5 interventions. Aucun écart de garde. Le contrôle s’arrête volontairement au cinquième crédit.
- **SS10** par [relecture des données de 09H](relecture.mjs). Les calculs ont été reconstruits à partir de la mémoire d’entrée puis des observations publiques. Chaque commande, son rang, sa cible, son titulaire et ses références sont confrontés aux tickets déjà payés. 57 préfixes et 153 gestes, dont 25 sélections, 123 préparations et 5 dépôts aux gestes 17, 35, 58, 98 et 145. Les cinq dépôts correspondent aux preuves physiques de [09H](../rs09h/README.md). Pour la dernière commande, le journal donne le crédit officiel sans la trame suivante. Le contrôle visuel du dernier retour reste indéterminé.
- **Retraits sur SS13** avec les observations originales, réfléchies et tournées. Le retrait local de C13, C20, C23 ou C24 change séparément le premier geste admissible du lecteur dans les trois présentations. C19 conserve le même premier geste et les mêmes mouvements projetés pour les trois. Ce contrôle n’a pas rejoué les 18 parties jusqu’au crédit. Les résultats ne s’ajoutent pas à ceux des 111 jeux d’une autre révision.
- **P09** reste ouvert. Le [contrat commun](../../../../src/sic/decision-phases.ts) accepte les plans d’acteurs et les tests conditionnels. Il rejette un plan concurrent, une autre cible, une source manquante et une suite modifiée. Il enregistre le retour effectif avant la prochaine commande. La clôture du préfixe et la validation d’un effet sont deux faits séparés. L’étape suivante pour P09 sera de suivre séparément débit, destination et réception dans un autre mécanisme avec effet différé.
- **P14** réutilise [le même contrôle des deux extrémités](../../../../src/sic/inner-voice-passage.ts) que les relèves traitées dans SS11 et SS15. Les règles d’application restent liées à la disponibilité d’une lecture des acteurs et des contacts. Le transfert à une famille extérieure reste à établir.
- **Généralisation à partir des explications**. Le changement conserve les preuves du rôle et le contre-exemple qui l’invalide. Cette mesure ne démontre ni une nouvelle acquisition de rôle, ni une nouvelle verbalisation composée du Resolution Summary. Aucun changement du site.

## Reproduction

Depuis la racine, `node docs/diagnostics/sic-raisonnement-symbolique/rs09j/verifier.mjs` contrôle les dossiers conservés. Dans le même répertoire, `retraits.mjs` calcule les retraits et `inventaire.mjs` vérifie les 28 témoins, 75 retraits de prémisse et les 32 fiches. Pour reconstruire les deux dossiers à partir des données locales, donner à `verifier.mjs` le répertoire de SS13 de 09J et à `relecture.mjs` celui de SS10 de 09H. Le [chargeur](observe.mjs) de 09J fixe l’arrêt de la collecte de SS13 au cinquième crédit du parcours de 05K.3. Les diagnostics restent en dehors du moteur.

Typage réussi, 230 tests ciblés sur 43 fichiers, contrôle de continuité sur 27 archives et 182 niveaux protégés. Aucune relance du catalogue.

**Priorité · RS-09K** · C15 et P02. Déterminer quelles premières commandes laissent une suite dans chacun des modèles compatibles. Distinguer le recouvrement des gestes possibles et l’appui d’explications indépendantes. Conserver l’ambiguïté quand elle est sans danger. Si une seule hypothèse interdit la suite, vérifier le veto et le retour vers une expérience C13. Chercher les calculs locaux à remplacer à résultat égal. Continuer avec les autres lacunes du tableau des 28 cohérences et des 32 principes.
