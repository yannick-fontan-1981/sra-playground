# U925d · Valeur de la prévision avant l’essai de deux opérations

[Protocole publié avant le tirage](U925-protocole.md) · [Engagements T0 et T1](U925-engagements.md) · [Réceptions et interventions T2](evidence/U925d-contrasts.json.gz) · [Tableau recalculé](evidence/U925d-summary.json.gz) · [Code du relevé](../../scripts/unified/relational/contract-analysis.mjs)

**La prévision modifie utilement la première sélection dans quatre familles.** En C isolé, à coût de présélection égal et avec une recherche financée, 92 demandes sur 160 aboutissent contre 73 si on retire à l’avis son droit de classement. Les 19 gains appariés se répartissent sur 15 des 40 bases. Aucune perte. Le même plafond de 92 est atteint par la projection sans cette prévision en autorisant huit recherches. Le prix de la présélection reste visible dans les temps. Les quatre cas supplémentaires avec un troisième service sont un effet de la construction d’une voie plus longue.

### Ce que GSA a effectivement fait

Pour la première différence d’appel (indice 2, indexé à zéro), l’opération 93 suffit. La proximité préfère essayer 92 avant de pouvoir appeler 105. Les deux stratégies réussissent. La première différence utile de maintien est visible à l’entrée 15, histoire 25. Un résultat d’origine 129 doit être utilisé et détruit par le service 41, tout en préservant une preuve du même type. L’offre 28 duplique la même origine. GSA anticipe que les deux exemplaires disparaîtraient ensemble et préfère 75. Celui-ci produit une origine indépendante, 105, valide trois unités. L’opération 41 en coûte exactement trois, réception comprise. La séquence 75 puis 41 réussit. La voie 28 puis 41 est écartée à T1, faute de maintien. L’ordre a été proposé avant la projection.

L’entrée 40 montre l’autre sens de la relation. Les deux opérations 95 et 97 ont besoin de la même prémisse. Seule 97 la consomme. Il faut donc faire passer 95 en premier. Un rapprochement limité aux types finance l’ordre inverse et la voie s’arrête. Ce cas illustre une incompatibilité temporelle qui n’est pas une relation directe entre produit et entrée.

### Mesure principale et contrôles

Le gel a précédé toute génération. Les dates UTC du 2 janvier 2027 sont celles des artefacts. Les trois archives et le résumé se reproduisent à empreinte identique, en excluant les chronométrages. Dix tests passent. Aucun contrefactuel ne revient dans les lecteurs.

| Étape | Gel | Empreinte SHA-256 hors chronométrages |
|---|---|---|
| T0, avant simulation | [17 h 48 min 43 s](https://github.com/yannick-fontan-1981/sra-playground/commit/f527cc6675444737332319fe7306b12d136b62b2) | `a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196` |
| T1, simulation payée | [17 h 49 min 31 s](https://github.com/yannick-fontan-1981/sra-playground/commit/8e984eca7423bea5a6d3836789860514a824ba92) | `10564082742f0aa7f4d4ac84f5117d44331d3e17248b407b4b60b32bde271b07` |
| T2, après retour | 17 h 50 min 09 s | `d6cb4f1bee031621a8fe8e6b5a5523295e259dcc50ff44086716ef2577596ebb` |

Les 160 demandes regroupent quatre circonstances sur chacune des 40 bases. Elles donnent 320 préfixes distincts avec les deux renommages, puis 424 déroulements en développant les retours cachés compatibles. On exige tous les retours et les deux renommages pour compter une demande. La colonne des déroulements donne les succès bruts, dépendants entre eux. L’examinateur a essayé 86 ordres par déroulement, de zéro à trois appels, dont 26 de longueur au plus deux.

| Condition | Toutes les variantes sur 160 | Succès bruts sur 424 |
|---|---:|---:|
| Choix anticipé | 92 | 264 |
| Prévision calculée, classement par types sur le même ensemble | 73 | 222 |
| Coût à couverture de buts égale | 39 | 122 |
| Fréquence locale des types | 56 | 176 |
| Une seule méthode proposée au départ | 40 | 144 |
| Types seuls, une recherche | 37 | 99 |
| Types seuls, huit recherches possibles | 92 | 220 |
| Prévision, huit recherches possibles | 92 | 264 |
| Paire fournie dans l’ordre de conception | 84 | 248 |
| Paire fournie dans l’autre sens | 52 | 104 |
| Direct avec déduction identique | 92 | 264 |
| Réparer une paire par une troisième opération | 96 | 272 |
| Ignorer l’identité à T0 | 75 | 187 |
| Ignorer les pertes à T0 | 72 | 216 |
| Ignorer la force de la preuve à T0 | 57 | 163 |
| Retraits séparés de durée de vie, horizon ou coût de réception à T0 | 92 chacun | 264 chacun |
| Retrait de la recherche d’un recours supplémentaire à T1 | 92 | 264 |
| Exiger toutes les branches à T1 | 92 | 216 |
| Arrêter après la première réception | 32 | 128 |
| Limite empirique avec deux opérations, voie libre par histoire | 92 | 276 |
| Limite empirique avec trois opérations, voie libre par histoire | 96 | 284 |

La limite par histoire autorise des choix distincts pour des préfixes identiques. Elle ne constitue pas une stratégie disponible. Dans 12 déroulements où une solution de deux appels existe, le délai réel se révèle court, alors que la borne haute de réception faisait refuser l’appel avant de le savoir. Il existe aussi 100 arrêts sans solution de longueur deux dans l’histoire réalisée. Au total, 304 histoires ont suscité une intervention. Aucun invariant perdu ni réception sans financement. Le cas d’inaction déjà satisfaisante est compté à part. L’appel individuel initial laisse à T1 un droit de réparation conditionnelle exercé 16 fois. Le calcul des droits ci-dessous isole la nécessité de l’association proprement dite.

| Famille de 16 demandes | Prévision | Avis écarté | Troisième service permis |
|---|---:|---:|---:|
| Maintien | 8 | 5 | 8 |
| Restauration | 8 | 4 | 8 |
| Partage d’une même ressource | 12 | 8 | 12 |
| Distribution de plusieurs résultats | 16 | 8 | 16 |
| Préparation | 8 | 8 | 8 |
| Relais | 8 | 8 | 8 |
| Réception | 4 | 4 | 4 |
| Redondance | 16 | 16 | 16 |
| Lacune nécessitant un troisième apport | 8 | 8 | 12 |
| Secours | 4 | 4 | 4 |

### Valeur du couple, de l’ordre et du diagnostic

Sur 416 déroulements avec une première paire classée, les quatre droits 00, 10, 01 et 11 donnent 8, 59, 69 et 264 succès. L’interaction vaut +144. Le gain net face à 00 vaut 256, face au meilleur bras individuel global 195 et face au meilleur individuel de chaque histoire 158. Les droits autorisent la conservation de l’inaction et des voies individuelles. Les deux voies individuelles suffisent dans 14 cas de redondance. Dans 52 cas, forcer les deux ordres ferait échouer une situation traitable avec un seul service. Les coûts logiques cumulés des cinq ordres imposés sont respectivement 0, 751, 529, 1 401 et 857 unités, échecs inclus. Les huit déroulements sans paire restent hors de ce calcul.

| Signe T0 sur la première paire | Positif observé | Nul observé | Négatif observé |
|---|---:|---:|---:|
| Positif | 120 | 0 | 0 |
| Nul | 0 | 128 | 0 |
| Négatif | 0 | 0 | 8 |
| Indéterminé | 38 | 116 | 6 |

Les 120 annonces strictes sont exactes. Le rappel est de 120/158, soit 75,9 %. Les 38 autres nécessités étaient indécidées. Sur 136 cas asymétriques, l’ordre est prédit correctement dans 108, laissé ouvert dans 28. Sur 280 égalités, 252 sont annoncées et 28 restent ouvertes. Sur les 148 histoires où aucune voie de longueur zéro ou un ne suffit mais une paire réussit, la première paire, l’ensemble des candidats et le chemin choisi à T0 contiennent tous une voie réussie. Ces 148 prennent en compte toutes les offres du catalogue. Les 158 nécessités du paragraphe précédent se limitent aux deux services évalués à la fois.

Les 104 préfixes à retours multiples conservent la même première action. Les retours produisent ensuite 24 divergences de parcours et 48 différences de réussite. Un renommage modifie le choix relatif sur quatre demandes sans changer le score. Le retrait de la poursuite après réception coûte 60 demandes garanties. Aucune réparation de secours extérieure à la voie principale n’a été consommée par ce bras. La preuve porte sur la poursuite conditionnelle. Un avantage causal d’un repli S7 préparé reste à mesurer.

### Coûts et portée

| Calcul | Présélection en arêtes | Projection en arêtes | Réceptions en arêtes | Recherches | Développements | Pic de branches |
|---|---:|---:|---:|---:|---:|---:|
| Prévision | 159 174 | 11 853 | 2 706 | 244 | 438 | 20 |
| Avis écarté | 159 174 | 13 763 | 2 378 | 320 | 583 | 20 |
| Types, huit recherches | 136 672 | 43 079 | 2 166 | 1 280 | 2 190 | 32 |
| Troisième apport autorisé | 180 412 | 12 345 | 2 838 | 252 | 462 | 22 |

T0 et T1 sont calculés une fois pour chacun des 320 préfixes, T2 une fois pour chacun des 424 déroulements. Le gain de recherche est de 80 % des développements par rapport au bras par types à huit recherches. Le temps cumulé des salles, démarrages inclus, est de 709 ms contre 538 ms environ. Le pic de mémoire résidente au classement est de 108 015 616 octets contre 77 082 624. Les compteurs CPU par petits lots renvoient parfois zéro. Une mesure alternée en régime chaud est nécessaire pour conclure sur la vitesse. Le calcul direct reproduit tous les choix. Aucun avantage propre au volume de l’atlas n’est établi.

### Fécondité, nouveauté et limites

Les premières paires proposées se regroupent en 22 signatures structurelles pour 416 histoires. Deux signatures sont déjà présentes en U923 et toutes deux apportent un effet strict quelque part. Dix-neuf autres associent des primitives au moins déclarées, dix ont un effet strict. Une seule signature inédite rapproche deux structures toutes deux vues individuellement en U923. Elle est à juste titre rejetée, les deux services consommant la même ressource. Les paires fournies couvrent 15 signatures. [Les témoins par signature](evidence/U925d-summary.json.gz) conservent les résultats négatifs et les absences d’effet.

- **N1 et N2.** Application de contrats fournis à des rôles opaques. Les 19 effets positifs face au retrait s’observent sur maintien, restauration, conflit de ressources et distribution. Les deux derniers domaines sont distincts de la protection travaillée en U923. Le générateur et le vocabulaire des rôles sont conçus par le développeur.
- **N3 et A3.** GSA raisonne sur le choix de ses propres calculs. Retirer la possibilité d’utiliser la prévision supprime 19 réussites. Les retraits d’horizon, de durée et de réception modifient respectivement 28, 8 et 36 premières offres. La vérification T1 corrige ces écarts avant émission. Aucune acquisition autonome persistante n’est déduite.
- **Croissance.** Remonter de la destruction d’une preuve à la perte d’un moyen commun, redescendre vers le partage et les ressources non interchangeables, comparer les fournisseurs concurrents, transférer la garantie du monde vers le calcul et mesurer la valeur du classement lui-même. Les contrats retrouvent des liens par obligation. La génération, les affinités, les cohérences et les profils restent distingués des effets de la délibération. Aucun chargement de C dans K natif.

**Prochaine épreuve.** Imposer à l’examinateur que chaque composant a déjà effectivement réussi seul et que le couple soit absent de tous les catalogues antérieurs, même sous renommage. Vérifier le cas positif, l’inversion et la fausse analogie. Conserver les douze renoncements liés au délai comme cas de développement. D et confirmations fermés, H, U447z, pilote par défaut et site inchangés.

~~~sh
node scripts/unified/relational/contract-verdict.mjs 10564082742f0aa7f4d4ac84f5117d44331d3e17248b407b4b60b32bde271b07
node scripts/unified/relational/contract-analysis.mjs
node --test --test-concurrency=1 tests/unified/contract-apparatus.test.mjs tests/unified/contract-ledger.test.mjs tests/unified/anticipate-services.test.mjs
~~~

## U925e · Où passe le temps après démarrage ?

[Mesures brutes](evidence/U925e-timings.json.gz) et [vérificateur](../../scripts/unified/relational/contract-timing.mjs). Les entrées et les décisions sont celles de U925b–d. Chaque condition a son propre processus par étape. Deux passages de préparation, puis douze mesures dans lesquelles chacun des six ordres apparaît deux fois. Les mesures internes excluent lancement, transport des messages et sérialisation de sortie. Chaque lot de réponses est comparé à son empreinte antérieure. Elles mesurent une charge préétablie. Elles ne fournissent aucune observation nouvelle au sélectionneur.

| Calcul | T0 sur 320 | T1 sur 320 | T2 sur les appels reçus | Médiane des douze totaux | p95 des totaux |
|---|---:|---:|---:|---:|---:|
| Anticipation | 31,78 ms | 2,05 ms | 1,45 ms sur 440 | 35,47 ms | 47,27 ms |
| Direct à déduction égale | 28,83 ms | 2,12 ms | 1,47 ms sur 440 | 32,78 ms | 49,29 ms |
| Types et huit recherches possibles | 11,20 ms | 4,34 ms | 1,14 ms sur 368 | 16,71 ms | 19,62 ms |

La médiane du total est calculée sur les sommes par passage. L’anticipation est plus rapide deux fois sur douze face au calcul direct, aucune fois face au choix par types avec recherche. Les pics de mémoire résidente de T0 sont de 151,3 Mo pour l’anticipation et de 90,4 Mo pour les types. Le compteur CPU est trop grossier par petit message pour isoler une différence sur T2. Le coût dominant pour ces cinq services est le classement et la justification de toutes les possibilités. La diminution du nombre de projections ne l’amortit pas sur ces petites entrées. Une piste consiste à ne demander la preuve détaillée que lorsque deux projets restent difficiles à départager. Il faudra conserver les cas où une opération bon marché consomme une prémisse de la suivante.

~~~sh
node scripts/unified/relational/contract-timing.mjs
node --test tests/unified/contract-timing.test.mjs
~~~
