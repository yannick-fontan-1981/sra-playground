# AN733–740 · Quelle distinction change réellement l'issue ?

**Décision.** Conserver la révision locale AN731 comme témoin. Six premiers niveaux sur 138. Les deux mécanismes ajoutés ensemble en perdent deux. Une correction exploratoire retrouve les six, sans gain inédit. La découverte la plus utile vient de VC33 L2, où les contre-exemples imposent de revoir ce que signifie « répéter un geste ».

[Protocole](AN733-PLAN.md) · [Interventions](an734.mjs) · [Règles](AN735.json) · [Transfert](AN736.json) · [Résultats par jeu](AN740.json) · [Contre-épreuves](AN740-controls.json)

## AN734 · Préparation et geste final

3 320 gestes rejoués sur 56 procédures gagnantes de développement. Chaque préfixe P et chacune de ses versions P′ ayant un geste remplacé à durée égale sont testés avec la commande gagnante A et une autre commande B choisie parmi les perdantes connues sur P. Les trois cases déjà observées dans AN728 sont contrôlées par empreinte, mesure et verdict. La quatrième peut révéler un autre moyen de gagner.

| Préparation | A | B |
|---|---:|---:|
| P, choisie sur une réussite | 56/56 | 0/56 |
| P′, 232 remplacements | 58/232 | 0/232 |

Dans 174 cas, changer la préparation annule le bénéfice observé de A sur B. Dans les 58 autres, A garde son avantage. Aucun sauvetage par B. Une seule alternative B par procédure a été retenue. L'échantillonnage conditionné par les succès ne permet pas d'estimer le taux de victoires dans le jeu. Sur les 462 fins perdantes, 367 changent pourtant l'image.

## AN735–736 · Recherche de conditions réfutables

Le [générateur](../../../../../src/gsa/victory-concepts.mjs) réutilise les mesures typées AN728. Pour chaque procédure, il cherche une ou deux conditions vraies sur toutes ses réussites d'apprentissage et excluant des échecs de préparation et de commande. Il choisit la couverture maximale, puis le programme le plus court à égalité. Les valeurs absentes donnent lieu à une abstention. Contrôles distincts par suppression, permutation et quatrième case croisée.

- 46 hypothèses proposées. 29 séparent exactement les cas d'entraînement comparables. Une seule sépare aussi les deux classes sans erreur ni abstention dans les contrôles internes.
- Sur les contrôles des 46 hypothèses, 138 vrais positifs, 72 faux positifs, 8 faux négatifs, 346 vrais négatifs et 2 abstentions.
- À famille cible exclue, parmi 214 comparaisons entre gestes finaux de même type, 62 ordres corrects, 53 inversés et 99 égalités. La moyenne par famille vaut 52,65 % en accordant un demi-point aux égalités. La règle isolée ne départage aucune paire. Son statut est antérieur à la réfutation AN740.

Une réussite sans la propriété réfute sa nécessité. Un échec avec la propriété réfute sa suffisance. Une fenêtre finie sans contre-exemple ne prouve aucune de ces implications dans tout l'univers.

## AN737–738 · La commande fait-elle une différence ?

[Intervention indépendante](an737.mjs) sur le premier geste choisi avec un bonus local non nul dans 89 jeux. Les alternatives sont sélectionnées avant retour parmi les commandes de même modalité, proches selon les autres mesures. Les reprises partent exactement du même préfixe. Pas de sélection selon l'issue. 438 gestes de diagnostic par série.

- Dans 38 jeux, aucune alternative admissible de l'autre côté du seuil. Sur 51 comparaisons possibles, 20 variations du signal « changement visible » dans le sens prédit, 31 égalités, zéro inversion.
- Sur 43 paires encore jamais essayées à ce préfixe dans la première série, 14 différences dans le sens prédit. Dans les 49 cas disposant également d'une commande du même côté, le résultat binaire bascule 19 fois en franchissant le seuil et 8 fois sans le franchir. Sur la seconde série, 14 sur 44, puis 19 et 7 sur 49. Aucune alternative ne gagne directement.
- Ce contraste identifie l'effet d'une substitution de commande. Changer la commande peut modifier plusieurs propriétés. L'effet de l'aire seule, celui d'une progression temporelle sans intervention et les états invisibles restent à distinguer.

Le [contrôleur](../../../../../src/gsa/causal-goals.mjs) conserve l'hypothèse d'une réponse indépendante du geste. Il compare les deux côtés des seuils sur des commandes déjà payées au même nœud. La version stricte suspend le bonus sans contraste favorable. Elle peut proposer de sonder le côté encore inconnu. Le vote de but utilise les hypothèses comme préférences faibles entre commandes de même modalité. Les contradictions entre programmes d'une même famille annulent sa voix.

## AN739 · Comparaison native

[Banc](an739.mjs). Même répertoire de propositions, 138 premiers niveaux, deux séries dont sept départs publics différents, 24 gestes maximum par décision de niveau, huit par branche et reprises payées. Chaque référence est vérifiée contre la trace entière AN731. Chaque passage est rejoué et exige un niveau complété. Aucun choix de SIC. Les contrôles hors ligne sont comptés séparément.

| Variante | Passages | Sur 35 hors développement historiques | Gestes par série | Pertes |
|---|---:|---:|---:|---|
| Révision locale AN731 | 6 | 3 | 3 238 | Aucune |
| Contraste obligatoire | 5 | 2 | 3 239 | TICT |
| Préférences étrangères de but | 5 | 3 | 3 233 | AS66 |
| Combinaison | 4 | 2 | 3 242 | AS66 et TICT |

Le témoin gagne AS66, DICO, GRAV, ONDE, REGN et TICT. HDDM reste ouvert. Le modèle combiné change 106 parcours dans la première série et 105 dans la seconde. Les victoires restent identiques entre séries. Aucun résultat n'est ajouté aux 22 succès du banc à ouverture différente ou au bilan HID.

## AN740 · Contre-épreuves et révision

Inverser l'ordre des égalités ou le sens des votes étrangers rétablit AS66 dans le contrôleur combiné. TICT reste perdu avec le contraste obligatoire. Ces régressions relèvent du classement des plans dans le budget fixé. [Retraits et substitutions](AN740-controls.json) et [énumération des sous-séquences](AN740-subsets.json) couvrent les six parcours gagnants. Les 24 substitutions du dernier geste testées détruisent le passage. Sur TICT, quatre des 31 sous-séquences non vides gagnent et partagent leurs trois derniers gestes. Ces trois gestes seuls gagnent. Les deux premiers étaient dispensables pour l'exécution. Cette compression a été obtenue après observation de la victoire.

[Correction exploratoire](AN740-EXPLORATION.md) après constat des pertes, sur les mêmes 138 jeux. Conserver le bonus sous incertitude, le réduire sur égalité et l'annuler sur opposition reproduit les trajectoires du témoin. Limiter les préférences aux fins déjà envisagées avec des règles mieux vérifiées en interne modifie 60 trajectoires. Les deux corrections ensemble conservent les six passages, 3 236 gestes contre 3 238. DICO gagne quatre gestes, TICT en consomme deux de plus. Aucun bénéfice exclusif du nouveau contrôle causal démontré. Aucun changement du pilote déployé.

### Une règle réfutée puis réparée sur VC33 L2

L'hypothèse retenue en développement exigeait plus de 142 cases modifiées lors du dernier changement observé et plus de trois commandes antérieures au même pixel que le geste envisagé. [Contre-exemples](AN740-challenge.json). Décaler d'une case un seul des sept pointages donne 28 réussites sur 28, dont 20 prévues perdantes. La répétition du pixel exact n’est donc pas nécessaire. Les 67 doubles substitutions échouent. Les 28 insertions évaluables réussissent. Trois préfixes interrompus sont exclus.

Le [réparateur](../../../../../src/gsa/contact-binding.mjs) conserve les seuils et remplace l'égalité entre positions par plusieurs relations candidates. Les comparaisons utilisent uniquement les grilles avant les gestes. Sur les 24 expériences archivées et les 28 déplacements voisins, trois lectures sont à égalité sans erreur. La première selon l'ordre déclaré compte les clics dont la case et la nouvelle cible appartenaient à la même composante connexe dans l'image précédant chaque ancien clic. Les deux autres utilisent la composante de l'image courante ou la proximité immédiate.

[Contrôle complémentaire](AN740-rebind.json) sur 58 séquences distinctes de la sélection, avec déplacements diagonaux ou plus éloignés. 42 succès, 16 échecs.

| Définition de la répétition | Réussites manquées | Victoires annoncées à tort |
|---|---:|---:|
| Pixel exact | 30 | 0 |
| Retrait du critère de répétition | 0 | 13 |
| Proximité immédiate | 30 | 0 |
| Même couleur, grille passée ou présente | 0 | 4 |
| Même composante, grille passée ou présente | 0 | 0 |

La composante connexe sépare les cas mieux que la proximité dans ce contrôle. Les deux définitions temporelles restent indiscernables. Le choix parmi les expressions est appris. La liste des relations candidates a été introduite après les contre-exemples. Un niveau de développement, sans essai de cette réparation sur d'autres familles. Elle prédit le résultat d'une commande proposée et ne produit pas encore un itinéraire autonome.

## Reprise

AN741–748. Réutiliser la concurrence de rôles de HID-12. Rendre l'équivalence de contact elle-même révisable avant toute victoire. Chercher des objets qui bougent entre deux actions pour départager la composante courante et celle observée au moment du contact. Simuler deux plans depuis le but en gardant distincts les coûts de découverte et d'exécution. Geler les hypothèses avant de mesurer leur transfert sur des familles écartées. Conserver le témoin local et publier toute régression.

## Reproduction

Node 24.22.3, PowerShell. Sans option d'écriture, les scripts vérifient les reçus archivés. Chaque processus natif dispose de sa propre graine.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($i in 0..2) { node "$lab/an734.mjs" --part=$i }
node "$lab/an735.mjs"
foreach ($mode in @('base','replicate')) {
  $extra = @()
  if ($mode -eq 'replicate') { $extra = @('--replicate') }
  node "$lab/an737.mjs" @extra
  foreach ($i in 0..2) {
    node "$lab/an739.mjs" --part=$i @extra
    node "$lab/an739.mjs" --part=$i --repair @extra
  }
  node "$lab/an740-controls.mjs" @extra
  node "$lab/an740-subsets.mjs" @extra
}
node "$lab/an740-challenge.mjs"
node "$lab/an740-challenge.mjs" --rebind
node "$lab/an740.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs" tests/gsa-causal-inquiry.test.mjs tests/gsa-strategy.test.mjs
```

Les 523 tests combinés passent sur le banc étudié. Le contrôle long indépendant de continuité SIC lancé sur la copie antérieure à AN728 s'est arrêté à DIMS L6 au plafond de temps actif après 251 gestes. Le septième niveau n'a pas été atteint dans cette exécution. La continuité SIC globale reste non validée. Le contrôle n'exécute pas les politiques expérimentales de ce rapport.
