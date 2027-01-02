# U939a · Perte causale d’une fonction au premier crédit

[Relevé U936](U936-resultats.md) · [Interruption complète U928](U928-interruption.md) · [Mandat PC8](GSA-proprioception-cognitive.md) · [Continuité S7](U915-circonstances.md)

**But.** Distinguer un état qui change au premier niveau et une fonction dont la perte affaiblit réellement la suite. Les sept cas sont exposés, choisis dans U928. Les prévisions ci-dessous viennent du développeur au vu des constats passifs. Pas de nouvelle sélection par résultat. CAVA sans retrait a servi au contrôle de démarrage de la mesure, 84 gestes. Aucun essai préalable des retraits.

## Masques et limites

Même instance privée du début à la fin de chaque partie. Intervention unique après le retour du premier crédit, avant la frontière normale qui précède l’entrée suivante. [Familles retirées](../../scripts/unified/readiness/family-removal.mjs) une à une, puis ensemble. Témoin sans retrait. Les dix conditions sont croisées avec les sept départs. Les noms de condition ne sont pas fournis au moteur. Le répertoire du lecteur, sa version historique et les règles de coût restent inchangés. Ne pas substituer de solution ni de connaissance nouvelle.

| Condition | Ce qui disparaît | Ce qui reste explicitement |
|---|---|---|
| spatial | Instance de raisonnement spatial, y compris apprentissages et compteurs locaux | Priorités initiales, buts enseignés, options |
| courses | Expériences de trajets, cas et études de signes du module | Options et construction normale à l’entrée |
| pursuit | État de poursuite et commandes locales associées | Options et statistiques extérieures |
| alphabet | Associations de touches inférées par les alphabets | Arbres de lecture initiaux et objet référencé par les études |
| credit | Marques de crédit et d’activité | Niveau réellement gagné, coût engagé et lois apprises ailleurs |
| reason | Mémoire des preuves et attentes liées | Référentiels et inférences des autres organes |
| local | Arrangements locaux de l’organe d’inférence s’ils existent | Échantillons antérieurs et cours initial |
| carry | Contenu transmis entre représentations par le champ interne de ce nom | Les autres mécanismes d’héritage |
| joint | Union des huit opérations | Autres états privés, horloge publique, environnement et droits |

Ces suppressions ne partitionnent pas mathématiquement la mémoire. Les dépendances partagées et les réinitialisations internes peuvent agir sur plusieurs variables à la fois. Un champ absent est consigné et ne vaut pas une intervention effective. La comparaison des huit retraits et de leur union peut révéler une redondance ou un angle mort. L’union ne garantit pas l’effacement de toute mémoire privée. Aucune information ne passe à un autre émetteur.

## Prévisions scellées avant essai

1. CAVA et FT09 présentent un changement spatial précoce. Vérifier si le retrait spatial suffit à changer le premier clic et reproduire la perte. FT09 possède aussi un changement de contenu au crédit. Une deuxième piste est donc le retrait de carry.
2. LS19 et LS20 partagent la poursuite et la lecture des commandes. Vérifier si le retrait de poursuite ou d’alphabet suffit à perdre le premier changement d’intention. Conserver le résultat négatif si aucun n’intervient.
3. MEMO ne se distingue pas par la présence seule des marques de crédit. Examiner les cours, la mémoire d’attentes et les associations. DICO et SS10 servent de contre-épreuves à une perte automatique. Rapporter une autre trajectoire à résultat égal.
4. Si une suppression est nécessaire à la perte dans un dossier, éprouver ensuite la suffisance locale par conservation de cette seule famille parmi les huit, avec témoins de conflit et de redondance. Si rien ne suffit, chercher les dépendances laissées intactes. La suffisance globale exige davantage de preuves.

## Contrôles

[Exécution séparée](../../scripts/unified/readiness/family-series.mjs). Comparer toutes les commandes, observations et quittances au témoin historique jusqu’au premier crédit, puis le coût du premier changement, les gestes perdus ou économisés, les crédits, les fins et les effets indésirables. L’état public du niveau suivant et l’horloge ne changent pas au moment du retrait. Redémarrage interdit en cours d’essai, aucun saut de niveau. Les compteurs propres à l’expérience et les commandes antérieures ne servent jamais de suggestions. Une divergence du témoin sans retrait invaliderait l’attribution. Vérification de l’intégrité directement à la clôture dans le dossier fixe de la série. Pas de recours au filtre d’index général.

~~~sh
node --test tests/unified/family-removal.test.mjs tests/unified/boundary-observer.test.mjs
node scripts/unified/readiness/family-trial.mjs
~~~

Les 70 trajectoires prévues partent du premier écran des seuls sept diagnostics. Deux travailleurs isolés. Aucun essai de mémoire interparties en natif. Aucun accès à D ou aux confirmations. Ces manipulations d’examinateur de développement n’entrent ni dans K ni dans F.
