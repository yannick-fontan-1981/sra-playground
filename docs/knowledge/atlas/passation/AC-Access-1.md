# AC-Access/1 · Contrat convenu entre AC et HID

**État à la passation du 31 décembre 2026 — spécification uniquement.** La seule sortie exécutable est [la preuve de projet AC11a](../preuves-de-projet.md) et, indépendamment, [la trajectoire](../trajectoire.md). `exportAccess` serait aujourd’hui refusé par la validation des options. Il n’existe aucun producteur `access-window.mjs` dans AC. Les tests du consommateur de HID ne vérifient donc pas encore une boucle de bout en bout.

## Entrées et chronologie

Le lecteur est créé par épisode. À chaque occasion, dès la première, `consider({frame,menu,remaining})` reçoit seulement l’image publique, les numéros de commande et le budget public restant. Le lecteur forme ses hypothèses de monde, ses buts, les écarts et sa proposition. Un consommateur extérieur ne fournit ni but, ni condition à prouver, ni question. Le projet et ses prémisses existent avant l’arbitrage.

Avec l’option future `exportAccess:true`, l’accès serait disponible sur `proposal.proof.access` et par copie détachée via `learner.access()` entre la considération et l’engagement. L’absence se représente par `undefined`. Aucune proposition artificielle, aucun effet d’un diagnostic seul sur l’arbitrage ou la poursuite d’un autre plan.

`commit({command})` porte sur le geste public effectivement choisi, y compris celui d’un tiers. Sa prévision doit être fixée avant le résultat. `receive({frame,menu,credit:false})` ou `receive({credit:true})` peut produire `accessReview`. À chaque crédit, annulation ou réinitialisation, `boundary()` vide les liens locaux. Aucune remontée d’identifiant de jeu, de niveau, de campagne ou de résultat futur.

## Sortie envisagée avant action

```ts
type Point = [number, number]
type Open = boolean | null
type Command = {d:number, p?:Point}
type Progress = 'approach' | 'via' | 'beyond' | 'elsewhere' | 'unknown'
type Item = {
  id:string, actor:number, origin:Point, via:Point, beyond:Point,
  state:'maintain'|'establish'|'defer'|'insufficient', reason:string,
  open:Open, supports:{kind:string, at:Point, present:Open, holder?:number}[],
  from:number, until:number, expires:'observed-passage',
  predictions:{op:number, command:Command, position:Point, open:Open,
    progress:Progress, coverage:'live'|'partial'}[],
  contradictions:unknown[]
}
type Access = {version:1, at:number, items:Item[], cost:{branches:number,checks:number}}
type AccessReview = {version:1, at:number, items:{
  id:string, progress:Progress, open:Open,
  status:'pending'|'crossed'|'lost'|'unmeasured'|'expired'|'revised'
}[]}
```

Les coordonnées sont les centres en pixels publics `[x,y]`. Le rôle local est réancré par `origin`. Les tours commencent à zéro dans l’épisode local. Les bornes `from` et `until` concernent les commandes projetées et sont inclusives. L’échéance borne la validité de la preuve. Seule une observation confirme le franchissement. Le codage détaillé des contradictions et du rapprochement après changement de plan reste à fixer avec le consommateur.

- **Maintenir** quand l’accès déjà établi reste nécessaire. **Établir** quand il doit être obtenu dès maintenant. **Différer** quand il appartient à une phase ultérieure. **Information insuffisante** quand la mesure manque ou que les appuis se contredisent. Réévaluer la fenêtre au prochain geste. Les primitives AC6 sont [reviewNeeds](../../../../src/gsa/knowledge/scope.mjs) et [compilePremises](../../../../src/gsa/knowledge/premises.mjs).
- La présence d’un appui et la praticabilité sont distinctes. Une plaque peut fermer une porte et en ouvrir une autre. Un occupant, une charge, un pont et une commande distante ne jouent pas le même rôle. Une valeur `null` ne permet aucune conclusion défavorable.
- Les prédictions décrivent **le prochain pas** sous la commande explicitement nommée. Reprendre la commande publique déjà traduite dans la proposition. La sélection vise la position présente. `live` couvre toutes les lois encore vivantes de cette représentation pour cette commande. `partial` décrit certains scénarios, notamment sur les appuis superposés. Une commande absente, une mesure absente ou une couverture partielle ne justifie aucun veto.
- `via` constate l’arrivée sur le passage. `crossed` exige une arrivée observée du même rôle sur `via` puis sa sortie observée vers `beyond`. Une attente sur place, un retour sur ses pas, un crédit sans image ou l’écoulement du délai ne suffisent pas. Distinguer perte mesurée de l’appui, absence de mesure, projet révisé et simple expiration. Une fermeture accompagnant une sortie peut faire partie du franchissement.
- Le coût est compris dans les 32 branches de l’occasion entière, engagement et retour inclus. Séparer consultations, mesures et recherche physique. Une obligation sans budget ne donne aucune autorité.

## Points de raccordement repérés, encore à vérifier

Dans `src/gsa/knowledge/atlas/`, [learner.mjs](../../../../src/gsa/knowledge/atlas/learner.mjs) fixe la proposition et l’engagement. [project-evidence.mjs](../../../../src/gsa/knowledge/atlas/project-evidence.mjs) exporte les prévisions existantes. [projects.mjs](../../../../src/gsa/knowledge/atlas/projects.mjs) garde les états des trajets si `exportEvidence` est actif. [commitments.mjs](../../../../src/gsa/knowledge/atlas/commitments.mjs) les remplace après vérification du suffixe. L’autre représentation dispose du programme de [layered-plans.mjs](../../../../src/gsa/knowledge/atlas/layered-plans.mjs). [contact-observation.mjs](../../../../src/gsa/knowledge/atlas/contact-observation.mjs) distingue les charges masquées. Les alternatives d’un pas et les états du trajet ont des portées différentes. Certaines investigations n’ont aucune suite déjà projetée.

Le premier contrôle à reprendre chez HID est l’identité des propositions, engagements, réponses, reprises, budgets et empreintes, après suppression des seules sorties passives. La fonction `passive` de [partnership.mjs](../../../../scripts/knowledge/atlas/partnership.mjs) montre cette comparaison pour les deux sorties existantes. Ensuite viennent la commande d’un tiers, le franchissement réellement constaté, l’abstention, le retrait, la première divergence effective et son coût. Aucun essai AC-Access/1 de bout en bout n’a été lancé par AC.
