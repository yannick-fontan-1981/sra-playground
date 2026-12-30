# AC0–AC3 · À quel moment une affectation devient-elle vérifiable ?

**Verdict de développement.** Le calcul conjoint exclut des hypothèses que le calcul indépendant accepte. À exclusivité identique, l'appel direct fait aussi bien que le catalogue et coûte moins cher sur ce relevé. Les prévisions anticipées rendent une preuve consultable, mais les observations correspondantes entraient déjà dans la mémoire du pilote. Aucun changement de commande ni gain autonome attribuable. Garder AC hors du pilote.

## Reproduction

Base HID b0d0bd80d7cf582320e78dea597777a0a79c33d1, code AC df9ab813d. Node 24.22.3. Les deux petits extraits AC/v1 sont lus directement dans les objets Git de 5b5f72cff et les gardes dans 5ac6077b5. Un clone limité à la branche AC doit aussi récupérer la branche HID. Le dépôt des traces reste sous la responsabilité de HID. Aucun lancement de jeu.

```powershell
git fetch origin feat/gsa-world-models
node --test tests/knowledge/observer.test.mjs tests/unified/meaning-assignment.test.mjs
node scripts/knowledge/replay.mjs docs/unified/evidence/U595c-public.json.gz "$env:TEMP/ac3.json"
node scripts/knowledge/replay.mjs retainedWait "$env:TEMP/acw.json"
node scripts/knowledge/gates.mjs U595g "$env:TEMP/ac3.json"
node scripts/knowledge/gates.mjs U595h "$env:TEMP/acw.json"
# Facultatif sur la machine détentrice des reçus de développement
node scripts/knowledge/baseline.mjs D:/dev/ARC-AGI/SRA-U573-Archetypes/u-lab
```

Les empreintes portent sur le JSON des événements et sur la suite physique. Le témoin A est enregistré. B copie les commandes, C interroge avant le retour. Les trois conservent le parcours par construction. La preuve indépendante de l'identité des décisions instrumentées provient des [rejeux de HID](https://github.com/yannick-fontan-1981/sra-playground/blob/5ac6077b55fc698652ea321585808d8433c6dcc7/docs/unified/README.md#gardes-u595), avec retrait du champ de diagnostic. Source historique des parcours 8200df2367cf72451f564796bd01c5fbb38e46eb. Ne pas agréger les deux palettes comme des tâches indépendantes. U447z, exclusions dont DC22 et M0R0, qualification masquée et registre restent chez HID.

## AC0–1 · Chemin exécuté

Recomptage des reçus U593i par baseline.mjs après admitted et contrôle des empreintes U594s. 60 admissions, 400 crédits, 10 557 gestes identiques. 295 inspections, 14 lectures, 69 présentations, 10 mesures, 11 invalidations, 0 appel de chooseAssignment. Ces unités diffèrent. Le calculateur est importé par assignment-questions.mjs. Son compteur est incrémenté à l'entrée, même en cas de refus. L'import ne prouve donc aucun usage. U594s étudie aussi RelationalPurpose, un consommateur différent.

1. Dans factors, scene.scan et inventory.readings regroupent récipients et commandes. combine conserve la lecture nominale. distantViews la privilégie, sinon independentReadings cherche deux alphabets disjoints. L'attente suspend une lecture sans exemple avant consider.
2. agent.choose appelle MeaningAssignment.consider. L'ordre des sorties comprend l'absence de lecture, une protection par accès, test ou continuation, l'absence de clic et un plan non ordinaire avant épuisement. La source de ces motifs est la garde HID. Les pixels ne donnent pas le plan privé.
3. Au plus quatre lectures. visibleDemand exige sources, usage unique, effectif initial cohérent, valeurs lisibles, opérations actives et budget positif. chooseAssignment essaie les modèles et les affectations, puis les préfixes réalisables. Des lectures divergentes suspendent l'offre. Une commande identique au choix initial peut aussi ne produire aucune offre. Une activation seule ne démontre aucune amélioration.
4. observe vérifie la commande retenue. updateSigns traite aussi les commandes des autres organes, même sans activation. Un crédit, un retour implicite ou une lecture perdue ne fournissent pas de mesure ordinaire. La conservation à image et menu identiques est une hypothèse locale.

| Extrait et première garde HID | Gestes | Prévisions AC | Mesures | Mesures éliminant au moins un modèle |
|---|---:|---:|---:|---:|
| U595c intact, non ordinaire | 34 | 0 | 0 | 0 |
| U595c palettes, actif | 96 | 96 | 60 | 14 |
| U595c hôte | 6 | 0 | 0 | 0 |
| U595e en attente | 42 | 16 | 16 | 8 |
| U595e actif | 58 | 58 | 22 | 4 |
| U595e candidat sans offre | 2 | 2 | 0 | 0 |
| U595e sans candidat | 70 | 60 | 0 | 0 |
| U595e hôte | 62 | 0 | 0 | 0 |

Sur RLAI intact, id 0, AC s'abstient de rechercher une permutation entre alphabets disjoints car les marques sont nominales. La garde historique est non-ordinary. Les deux motifs sont distincts. Sur RLAI transformé U595c id 17, lecture 4, une mesure antérieure, vecteur observé [1,1,1,0,1]. Les modèles 2 et 3 exigeraient la même colonne pour deux lignes. Seuls 0 et 1 restent possibles sous injectivité. Le contrôle local admet les quatre. C'est l'unique écart de nombre de modèles éliminés sur cet extrait, répété sur deux palettes. À l'id 3, retour implicite, aucune réfutation recevable.

## AC2 · Contrat et limites

[Catalogue](../../src/gsa/knowledge/catalog.mjs) et [lecteur](../../src/gsa/knowledge/observer.mjs). Le schéma fermé v1 vérifie les clés, signatures ordonnées, types par rôle, opérateurs, gardes minimales, identité et portée. Les signatures forment un graphe acyclique. compile().find accepte effect, condition, family et question. query remonte des effets aux producteurs et partage les valeurs dans la requête. Les feuilles sont locales. Les quatre formes déclarent un contact unique, la récupération des relations, la projection et l'occasion de mesure. Les calculs de rôles sont ceux de recover, project et completion. La portée et la vérification sont spécialisées à une transition. Aucun catalogue de gestes, aucune migration automatique du spécimen 0.1. Son exclusivité et sa sensibilité décisionnelle ne sont jamais supposées universelles.

Un observer() par parcours. Appeler before({id,observation:{rows,menu,state},rights}), puis chosen({id,command}) et enfin after({id,observation,credit}). Les commandes sont {d,p?} ou {host}. observe et predict autorisent la prévision, aucune API de proposition ou d'action. Ne transmettre ni audit ni garde. Les identifiants de lecture sont locaux au parcours. Les réponses donnent preuve, premier refus, coût en interprétations, rôles et vecteurs conditionnels. found, missing, incompatible et budget sont distincts. Un vecteur possible reste soumis à la contrainte commune des colonnes. La saturation est un but hypothétique issu de visibleDemand. Les sorties ne lisent aucun résultat futur. La désactivation consiste à omettre le lecteur. Aucun import depuis le pilote.

Les branches sont les interprétations examinées, au plus 32 par geste, 12 variables, 16 commandes, 24 modèles par lecture. Aucun parcours de plan ni consommation de geste. Le capteur réutilise combine sans proposition, relative désactivé, puis distantViews. C ferme la mémoire après un geste hôte. restore ne reprend qu'après GAME_OVER suivi d'un undo avec image, état et menu restaurés. Sur U595e, 62 reprises publiques, 106 prévisions avec historique contre 46, toujours 38 mesures. Une égalité d'images ne garantit pas un état interne identique.

## AC3 · Retraits et coût

| Variante | Prévisions U595c / U595e | Mesures U595c / U595e | Réductions U595c / U595e |
|---|---:|---:|---:|
| C conjoint | 96 / 136 | 60 / 38 | 14 / 12 |
| E direct indépendant | 96 / 136 | 60 / 38 | 12 / 8 |
| Direct conjoint | 96 / 136 | 60 / 38 | 14 / 12 |
| Garde measured ajoutée | 66 / 46 | 36 / 22 | 10 / 4 |
| Sans producteur bindings | 0 / 0 | 0 / 0 | 0 / 0 |

Les tests comparent aussi les vecteurs et les résultats au direct conjoint. Avec quatre branches sur U595c, 76 coupures et 20 prévisions. L'oubli des mesures modifie 66 puis 46 projections et 18 puis 12 verdicts de saturation en un geste. Dans les 16 cas mesurés en attente, l'unique observation du tiers change la projection suivante, jamais son verdict de saturation. Exemple RSRV id 11 puis 12, sept modèles éliminés, saturation immédiate toujours refusée. updateSigns avait déjà enregistré cette observation. La garde measured retarde la prévision tout en laissant cet apprentissage intact.

Relevé local Node 24, ms par chosen hors capteurs, ordre fixe sans correction de chauffe. C médiane / p95 / maximum de 0,166 / 0,546 / 1,815 puis 0,185 / 0,551 / 2,063. Direct conjoint p95 de 0,274 puis 0,342. C examine 592 puis 900 interprétations, zéro dépassement de branches. Compilation initiale 0,46 ms par processus. Temps total C avec capteurs et contrôles 605 puis 895 ms. Pics RSS du processus complet conservant tous les bras 378 052 puis 405 304 Kio, non attribuables au seul lecteur. Cible p95 de 2 ms respectée sur ce relevé. Les commandes des traces comprennent 6 puis 62 annulations, 36 puis 14 crédits. Zéro geste supplémentaire.

**Décision AC4.** Aucune intervention recommandée. Les moyens sont décrits, exécutables et retrouvés à partir de la demande de vérification du lecteur. La demande reste imposée par le banc. Ni appel autonome du catalogue par le pilote, ni choix changé, ni victoire indépendante. Une suite utile doit distinguer les choix à horizon supérieur au même budget, face au calcul direct et à la mémoire existante. Les autres domaines, la révision générale des preuves et la migration du patrimoine restent ouverts.

## Prolongement AC3 · Horizon de deux gestes

Exécuter `node scripts/knowledge/horizon.mjs`. Option `horizonTwo` désactivée par défaut. Pour la commande déjà choisie, existe-t-il une affectation cohérente qui remplit les capacités immédiatement ou avec une opération distincte de plus ? Une projection supplémentaire sous une interprétation consomme une branche du même plafond de 32. Arrêt au premier témoin. Aucun ordre de préférence, aucun geste ni chemin proposé. Le test porte sur les lois additives du calculateur, sans garantie sur les ressources cachées ou la persistance de la scène.

Sur U595e, 46 lectures avec historique, dont 4 comparaisons indéterminées. Parmi les 16 lectures suivant la première mesure d'un tiers, 12 verdicts inchangés, 2 indéterminés sur RSRV id 12 et 2 changements de faisabilité. Dans RLAI id 15 puis 16, sur chaque palette, la mesure du premier clic élimine quatre modèles sur six. À partir du clic suivant, le remplissage en deux gestes reste envisageable si on oublie la mesure. Avec elle, les deux modèles restants l'excluent. Les retours 16 et 17 ne créditent effectivement pas ce trajet, ce qui ne vérifie pas tous les autres chemins. Sur U595c, 66 lectures avec historique, 6 comparaisons indéterminées et aucun changement de faisabilité démontré en deux gestes. Deux horizons minimaux changent dans cette fenêtre.

Sur les deux extraits, le calcul direct à injectivité égale et la variante qui attend un premier exemple tout en laissant updateSigns mesurer donnent les mêmes réponses que le catalogue dès qu'un historique existe. Sur ce relevé, p95 de 1,45 puis 0,90 ms hors capteurs. Cette différence face à l'oubli ne démontre ni choix modifié face au pilote ni gain par rapport à sa mémoire existante. Seul HID peut qualifier une intervention. Aucune activation recommandée.
