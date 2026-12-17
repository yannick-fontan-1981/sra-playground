# Repères scientifiques de la seconde passe

Les liens précisent le champ et les hypothèses à examiner. Les cas, classements et rapprochements avec le catalogue relèvent de cette passe. Le signe « — » signale une proposition interne. Les identifiants de cette page ont un seul chiffre pour les distinguer des 267 repères historiques.

| Repère | Lecture | Usage dans l’audit |
|---|---|---|
| G1 | [CGAL, prédicats et constructions](https://doc.cgal.org/Manual/3.1/doc_html/cgal_manual/Kernel_d/Chapter_predicates_constructions_d.html) | Séparer la décision de signe de la construction numérique. |
| G2 | [LaValle, Planning Algorithms, chapitres 4 et 5](https://lavalle.pl/planning/book.pdf) | Passer des points aux configurations et aux trajectoires. |
| G3 | [PostGIS, ST_Relate](https://www.postgis.net/docs/manual-dev/be/ST_Relate.html) | Distinguer intérieurs, frontières et extérieurs. |
| G4 | [CGAL, arrangements planaires](https://doc.cgal.org/latest/Arrangement_on_surface_2/group__PkgArrangementOnSurface2Funcs.html) | Découper et superposer des subdivisions. |
| G5 | [Hartley et Zisserman, transformations projectives du plan](https://www.cambridge.org/core/books/abs/multiple-view-geometry-in-computer-vision/projective-geometry-and-transformations-of-2d/37E8B5A426C2FEB440C335F65DFD63FB) | Déterminer ce que préserve un changement de vue. |
| G6 | [MathWorld, Rigidity Theory](https://mathworld.wolfram.com/RigidityTheory.html) | Distinguer longueurs d’un assemblage et formes compatibles. |
| G7 | [CGAL, enveloppes convexes et triangulations](https://doc.cgal.org/Manual/3.3/doc_html/cgal_manual/Convex_hull_d/Chapter_main.html) | Distinguer appartenance, extrémalité et proximité. |
| C1 | [SageMath, intervalles MPFI](https://doc.sagemath.org/html/en/reference/rings_numerical/sage/rings/real_mpfi.html) | Distinguer inclusion certifiée et valeur ponctuelle. |
| C2 | [MIT, existence et unicité des solutions](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/d67e32aae7f8ff49031552dacdc15a42_MIT18_03SCF11_s2_3text.pdf) | Identifier les hypothèses d’une trajectoire unique. |
| C3 | [Chen et al., Flow*](https://home.cs.colorado.edu/~xich8622/papers/arch15.pdf) | Interpréter une enveloppe d’états accessibles. |
| C4 | [MIT, analyse de Lyapunov](https://underactuated.mit.edu/lyapunov.html) | Séparer stabilité, invariance et attraction. |
| C5 | [Berkeley, Functional Design](https://ptolemy.berkeley.edu/projects/chess/design/2012/references/Chapter5.pdf) | Traiter une infinité de sauts en temps borné. |
| C6 | [NIST, DLMF §3.5](https://dlmf.nist.gov/3.5) | Relier quadrature, régularité et borne d’erreur. |
| L0 | [Plural Quantification](https://plato.stanford.edu/entries/plural-quant/) | Distinguer prédications collective et distributive. |
| L1 | [Stanford Encyclopedia of Philosophy, Presupposition](https://plato.stanford.edu/entries/presupposition/) | Distinguer présupposition et assertion sous négation. |
| L2 | [Discourse Representation Theory](https://plato.stanford.edu/entries/discourse-representation-theory/) | Suivre l’accessibilité des référents au fil du discours. |
| L3 | [Speech Acts](https://plato.stanford.edu/entries/speech-acts/) | Relier la force d’un acte à son contenu. |
| L4 | [Generalized Quantifiers](https://plato.stanford.edu/entries/generalized-quantifiers/) | Contrôler les inférences dans les restrictions des quantificateurs. |
| L5 | [Questions](https://plato.stanford.edu/archives/spr2024/entries/questions/) | Représenter les réponses qui résolvent une question. |
| L6 | [Ambiguity](https://plato.stanford.edu/entries/ambiguity/) | Distinguer structure et sens lexical. |
| L7 | [Intensional Transitive Verbs](https://plato.stanford.edu/archives/spr2025/entries/intensional-trans-verbs/) | Traiter des descriptions sans référent établi. |
| L8 | [Tense and Aspect](https://plato.stanford.edu/entries/tense-aspect/) | Séparer temps de l’événement, progression et accomplissement. |
| D0 | [Aspnes, Notes on Theory of Distributed Systems](https://www.cs.yale.edu/homes/aspnes/classes/4650/notes.pdf) | Vérifier la possibilité de distinguer des processus symétriques. |
| D1 | [Lamport, Time, Clocks, and the Ordering of Events](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) | Distinguer causalité et ordre ajouté. |
| D2 | [Chandy et Lamport, Distributed Snapshots](https://www.microsoft.com/en-us/research/publication/distributed-snapshots-determining-global-states-distributed-system/) | Reconstruire un état global avec messages en transit. |
| D3 | [Yale, A Compositional Theory of Linearizability](https://flint.cs.yale.edu/flint/publications/ctlinear-slides.pdf) | Comparer une histoire concurrente à une spécification séquentielle. |
| D4 | [Ongaro et Ousterhout, Raft](https://raft.github.io/raft.pdf) | Vérifier les intersections lors des changements de configuration. |
| D5 | [Shapiro et al., Conflict-Free Replicated Data Types](https://www.csa.iisc.ac.in/~raghavan/CleanedPods2021/crdt-shapiro-2011.pdf) | Spécifier les hypothèses de convergence et de livraison. |
| D6 | [Fischer, Lynch et Paterson, Impossibility of Distributed Consensus with One Faulty Process](https://groups.csail.mit.edu/tds/papers/Lynch/jacm85.pdf) | Délimiter les hypothèses d’une impossibilité de terminaison. |
| D7 | [Lamport, Shostak et Pease, The Byzantine Generals Problem](https://lamport.azurewebsites.net/pubs/byz.pdf) | Distinguer panne silencieuse et déclarations incompatibles. |
| D8 | [Cornell, horloges logiques](https://www.cs.cornell.edu/courses/cs734/2000FA/cached%20papers/hsae99.pdf) | Reconnaître des événements incomparables. |
| D9 | [Berkeley, Coordination-Avoiding Databases](https://amplab.cs.berkeley.edu/wp-content/uploads/2014/04/berkeley-db-norcal.pdf) | Tester un invariant après fusion de mises à jour indépendantes. |
| X0 | [Dynamic Epistemic Logic](https://plato.stanford.edu/archives/spr2026/entries/dynamic-epistemic/) | Séparer la vérité de l’annonce et la vérité après annonce. |
| X1 | [Combining Logics](https://plato.stanford.edu/archives/fall2025/entries/logic-combining/) | Identifier la sémantique des interactions entre opérateurs. |
| X2 | [Barrett et Tinelli, Satisfiability Modulo Theories](https://cs.stanford.edu/~barrett/pubs/BT18.pdf) | Partager égalités et contraintes entre théories. |
| X3 | [Cousot, Cousot et Mauborgne, Theories, Solvers and Abstract Interpretation](https://www.di.ens.fr/~cousot/publications.www/CousotCousotMauborgne-JACM-59-6-32p-2012.pdf) | Combiner des approximations en préservant leur sens. |
| X4 | [Logic of Belief Revision](https://plato.stanford.edu/entries/logic-belief-revision/) | Choisir les conséquences à réexaminer après révision. |
| X5 | [Approximate Lifted Inference in Probabilistic Databases](https://homes.cs.washington.edu/~suciu/file43_mainPVLDB.pdf) | Prendre en compte la formule des dépendances entre dérivations. |
| X6 | [Carnegie Mellon, raisonnement par hypothèses et garanties](https://www.cs.cmu.edu/~nishants/pubs/csubst.pdf) | Détecter une obligation de raccord entre composants. |
| X7 | [Verscht et Kaminski, logiques de programmes](https://www.cs.cornell.edu/courses/cs6861/2024sp/Papers/VerschtKaminski.pdf) | Distinguer correction partielle et terminaison. |
