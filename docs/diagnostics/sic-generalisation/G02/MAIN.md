# Jusqu’où le SIC de main rencontre-t-il la même question ?

**Le préfixe diverge au premier geste.** L’observation initiale et l’interface de transport concordent. L’interprète du panneau historique manque dès l’ouverture du SIC ordinaire. Même si le premier geste avait coïncidé, l’identité des raisons aurait demandé une preuve distincte.

[Protocole figé](https://github.com/yannick-fontan-1981/sra-playground/blob/fa264335ef82146239406257dda482f9c58d1716/docs/diagnostics/sic-generalisation/G02/PROTOCOLE.md) · [Sonde isolée](https://github.com/yannick-fontan-1981/sra-playground/blob/e994cf060b278169310ba29eaf09bc03f56056f3/experiments/sic-g02-r04/sonde.mjs) · [Exécution unique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814245920/job/150085525084) · [Reçu permanent](prefix.json)

## Sources et contrat

| Pièce | Référence vérifiée |
| --- | --- |
| Cible Git | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, arbre src `16f09f1456f9b5aaba45b0b261f9db6e760e6b06` |
| Branche expérimentale | `experiment/sic-g02-r04-public-20261211` créée depuis cette cible |
| Adaptateur exécuté | `e994cf060b278169310ba29eaf09bc03f56056f3`, SHA-256 du fichier `f9b3ad0c15c52cb0a89bac64e79baccb4f10987ff3e5ce9b1e96757e11309f6d` |
| Déclencheur limité à une branche et un fichier | [0f702b570335679833eb668520f553a44659a6c3](https://github.com/yannick-fontan-1981/sra-playground/blob/0f702b570335679833eb668520f553a44659a6c3/.github/workflows/sic-g02-r04-prefix.yml), un job, un seul service, Node 24.22.3 |
| Monde | Quatre fichiers historiques vérifiés par empreinte avant import, signature et budget du cas contrôlés. Aucun fournisseur, oracle ou décideur historique chargé. |
| Run et archive | [48814245920](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814245920), [16538570255](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814245920/artifacts/16538570255), SHA-256 du ZIP déclaré par Actions `ab76bf6b58857c81241bbf5ae11dc6b718ed363f61b402e28c35f97c7e878cf0` |
| Reçu extrait du journal, fin de ligne comprise | `328af7b4a14821dd31922914f5ca1aeecc25e505952177db315477a762303c1a`, identique à la somme calculée sur le runner |

L’arbre du moteur, ses déclarations et package.json ont été comparés à la cible avant l’appel. Le [service](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/runtime/v6-agent-service.ts#L196-L223) et le [protocole](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/runtime/v6-agent-protocol.ts) ont dans les deux versions les mêmes objets Git, respectivement `ea9bac78aa5bc6c2108e9c00cf461d658d270f6c` et `cb126f625d64b8c88f3d148bb02172730d34c30f`. Le [worker](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/runtime/v6-agent-worker.ts#L13-L15) demande le runtime natif. On lui substitue seulement en Node la lecture des deux mêmes fichiers de déclarations depuis le disque. La [configuration de SIC](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/logos-engine/v6-native-runtime.ts#L3006-L3049) utilise le pack actif, `solver: 'sic'`, sans option de préférence ni retrait de famille. Dans ce pack, maxNodes 1 000 ne mesure pas les états P09.

Le [banc historique](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/runner.mjs#L39-L67) construisait le runtime avec des propriétaires dédiés dès L1 et un raccord supplémentaire pour le candidat. Le [fournisseur P05](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/providers.mjs#L114-L132) lit le panneau compressé et impose une attente avant l’essai. Le runtime de main ne propose ni ces propriétaires ni ce raccord. La présence d’un utilitaire de composition dans les deux arbres ne l’active pas.

## Une observation et une conséquence logique

Le paquet initial contient cadre, séquence d’images, niveau 1, zéro niveau terminé, état en cours, pas zéro et commandes 1, 2, 5 et 6. Le SHA-256 du paquet remis à main est dans le reçu. Les deux tickets historiques et le ticket actuel portent `0a2aa347bd4b30ee`, les 16 premiers caractères du SHA-256 de l’image. Le reçu historique ne contient pas de hash indépendant des sept champs réunis. Le reste du paquet est reconstruit par le même producteur et la même conversion. Ni le décodage, ni les commandes attendues pour l’arrêt ne sont fournis au moteur.

| À L1, avant tout autre geste | Banc, deux bras | SIC de main |
| --- | --- | --- |
| Décision et commande | sic_panel_p05, calibration, ACTION5 | sic_public_input_exploration, compare_public_input, ACTION1 |
| Retour | Armement toujours faux. Première attente enregistrée par la calibration. | `opaque_control_changed_armed`, armement faux → vrai, essai réussi, attente absente. |
| Utilisation | Retour témoin pour l’acquisition P05, puis transfert à A3 | Ticket 1 acquis et série unitaire scellée. Aucun usage ultérieur mesuré. |
| Obligation | En cours après A1 | Fait local obtenu, transfert faux, zéro niveau terminé, NOT_FINISHED. |

Sur main, 1 commande, 1 tick, 0,760 s actives au premier ticket, 1,065 s après acquisition, 1,083 s murales pour la sonde. La révision du graphe passe de 422 à 643. Il s’agit d’une écriture effective du moteur. Le reçu ne montre pas qu’une loi réutilisable soit reconnue. Ni secours, ni restauration, ni deuxième commande. Arrêt prescrit après acquisition, distinct d’un arrêt natif ou d’une limite de temps. Le succès du job mesure l’intégrité de la sonde.

**Pourquoi le choix d’A6 ne peut même pas être rejoint plus tard dans cet épisode.** Après A1, le retour public donne `waited=false`, `successfulTrial=true`, `armed=true`. Les [transitions L1](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/environment.mjs#L42-L54) préservent cet invariant.

- ACTION1 et ACTION2 laissent ces trois valeurs inchangées ou réaffirment le succès.
- ACTION5 ne peut établir l’attente qu’avant le succès avec armement faux. Le transfert demande déjà l’attente et le succès.
- ACTION6 est refusée en calibration.

Aucune commande disponible ne rend donc le L2 accessible depuis ce retour, sans restauration. C’est une déduction exhaustive sur les règles du banc après la mesure. Aucun second essai, aucune exécution forcée jusqu’à 96, aucune transmission de ces règles à SIC. Cet obstacle d’interface et d’ordre des préconditions ne mesure pas la sélection entre deux interrogations au L2.

## Ce que le code permet toutefois d’étudier

La [frontière de commandes](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/observed-command-frontier.ts#L16-L72) sait rechercher un essai inédit dans un état et suivre une transition observée. Une commande déjà observée peut redevenir candidate dans un autre état. Une destination devenue nulle après contradiction reste associée à l’action. Elle ne prouve pas que le code traite correctement un retour illisible. [L’exploration publique](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/public-input-exploration.ts#L1342-L1359) combine plusieurs priorités avant cet appel. Le ticket ne désigne pas le sous-critère précis. Rien ici ne démontre une comparaison générale du gain d’information, en particulier quand l’encodage du compteur change les pixels à chaque geste.

Pour reproduire la sonde seule, utiliser les deux révisions de la recette Actions ci-dessus. Dans le checkout de l’adaptateur, conserver la révision parente et les dépendances listées dans le workflow. Passer au script la racine du second checkout historique. Le contrôle s’interrompt si l’empreinte du cadre ne concorde pas.

```sh
node experiments/sic-g02-r04/sonde.mjs ../host
```

Les temps et certains identifiants d’exécution sont propres à la session. Comparer les entrées, décisions, tickets, retours et clôtures. La valeur du hash du fichier complet sert à contrôler la copie archivée.
