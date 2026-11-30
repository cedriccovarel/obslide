# Obslide V29.27.0 — périmètre identique sur toutes les slides, garde-fous visibles

Demande : tester Obslide avec l'Observatoire / des données Excel, vérifier que le périmètre est identique sur toutes les slides et qu'il n'y a pas de perte de données (chiffres qui fluctuaient à filtres identiques) ; avoir les contrats annulés, abandonnés, en version préliminaire ; savoir sur chaque slide ce qui est pris en compte ou non, lignes sans numéro de contrat signalées par statut.

## Causes trouvées
1. Slides focalisées : filtrage contrat par contrat (année de création de l'affaire, statut du contrat) et compte en « lignes source » ; les autres slides filtrent par opération ⇒ à filtres égaux, périmètres différents (ex. 6 902 lignes contre 6 344 opérations).
2. Regroupement des contrats d'une opération : valeurs prises sur la première ligne non vide ⇒ dépendait de l'ordre des lignes de la source.
3. Opérations sans la donnée utilisée (année, département, commune, mention…) écartées des graphiques sans le dire (ex. Évolution : 1 255 / 6 344 représentées en mode automatique = année de certification, comme l'Observatoire).
4. Observatoire (V6.69) : une seule ligne transmise par opération (o.raw ou rawRows[0]) ⇒ contrats annulés / abandonnés / préliminaires d'une opération à plusieurs contrats jamais reçus. Corrigé côté Observatoire V6.70 (tous les rawRows, périmètre et hors périmètre).

## Garde-fous
- Périmètre unique (dataPerimeter) : opérations retenues par les filtres, même calcul pour toutes les slides ; empreinte #XXXXXX (hachage des codes) affichée dans la barre de filtres ; slides focalisées = contrats des opérations du périmètre.
- Contrats d'une opération lus du plus récent au plus ancien (date de création du contrat, puis numéro) ; contrats contradictoires (référentiel, statut, année) comptés.
- Bandeau « Données de cette slide » sous les filtres : périmètre (opérations, contrats, empreinte), contrats par statut dont lignes sans numéro de contrat, pris en compte (unité comptée), non pris en compte (hors périmètre Observatoire, écartées par les filtres, sans la donnée utilisée — motif).
- Panneau « Contrôle du périmètre » : lignes lues / écartées, regroupement, contradictions, périmètre Observatoire (codes absents des données = perte), contrats par statut, slides aux mêmes filtres (groupes A, B… ; même combinaison ⇒ même empreinte, écart signalé en rouge), tableau de toutes les slides.

## Recette (données réelles, locales, jamais versionnées)
TotalRecoll_OPERATIONS_2026-11-16.xlsx (onglet OPERATIONS) collé en source + projet utilisateur du 26/11 : 6 902 lignes, 0 écartée, 6 344 opérations, 131 à plusieurs contrats, 0 contradiction ; 25 slides, 5 combinaisons de filtres, 0 écart d'empreinte. Contrats : en cours 3 777, soldés 2 241, annulés 756, abandonnés 77, version préliminaire 50, statut non renseigné 1 (sans numéro de contrat). Bancs : scratchpad ob/perim1.mjs, perim2.mjs.

## V29.28.0 — Évolution des opérations : statut des contrats créés
En « Année de création », réglage « Statut des contrats créés » : Tous sans distinction (défaut, inchangé) ; Tous en distinguant (une colonne par référentiel — LN, LR, TN, TR, TE — et par année : part active pleine, version préliminaire hachurée, annulée / abandonnée quadrillée grise ; encarts « Version préliminaire » et « Annulées / abandonnées ») ; Contrats actifs seulement (exclus comptés dans l'encart et dans le bandeau « Non pris en compte »). Statut = contrat le plus récent de l'opération (o.contractState). Données réelles TotalRecoll : 6 343 créations datées, dont 50 en version préliminaire et 833 annulées / abandonnées (756 + 77) ; 1 sans année de création. Export PNG 4K reproduit (cEvolutionSlide). Rendu par défaut identique avant / après (démonstration). Banc : ob/evo1.mjs, evo0.mjs.

## V29.28.1 — lenteur au chargement, compléments manuels
- « La page ne répond pas » au chargement depuis l'Observatoire : profilage sur 6 902 lignes réelles — dataNorm appelée des millions de fois (en-têtes de 195 colonnes normalisés à chaque ligne, pour chaque slide ; dataResolveHeader ligne par ligne) et String.prototype.trim remplacé par le polyfill core-js lent de pptxgen.bundle.js. Correctifs : dataNorm et dataResolveHeader mémorisés, présence de mention / performance mémorisée par opération, trim natif rétabli après pptxgen. Connexion 181 s → 3 s ; changement de slide 8,7 s → ≤ 0,3 s.
- Contrôles : lignes sans code d'opération (comptées chacune comme une opération) et sans numéro de contrat, par statut.
- « Compléter N opérations » (bandeau de la slide) : liste paginée et filtrable des opérations du périmètre sans la donnée de la slide (Évolution : année de création / certification ; cartes : département ; communes : commune + CP ; MOA ; mentions ; performances ; chauffage / ECS avant-après ; mode de chauffage ; mode constructif), saisie contrôlée, « Valider et intégrer » → state.dataOverrides, appliqué à chaque chargement, « ✎ N complétées à la main » ; export CSV des compléments. Source non modifiée.
- Fichier utilisateur « Suivi tous contrats enrichi » 26/11 : 6 129 lignes, 5 130 codes d'opération, 994 lignes sans code (755 soldées, 163 annulées, 68 en cours, 5 abandonnées, 3 sans statut), 701 opérations uniquement annulées / abandonnées ⇒ périmètre Observatoire ≈ 5 296 opérations actives.

## V29.28.2 — contrats distincts, lignes bâtiment, lignes sans code d'opération
- Excel TotalRecoll (6 902 lignes) : les « opérations à plusieurs lignes » répètent le même n° de contrat (une ligne par bâtiment, colonne « Bâtiment ») ; dans l'Observatoire, TotalRecoll ajoute aussi des lignes bâtiment (__recollExtra), transmises à Obslide depuis la V6.70. Désormais : contrat = 1re ligne d'un n° de contrat dans l'opération (dataContractRows) ; les autres = « lignes bâtiment », comptées à part, données techniques conservées ; statuts comptés par contrat.
- Lignes sans code d'opération : regroupées par n° de contrat comme dans l'Observatoire (clé o.key = code, sinon « contrat: n° », sinon nom) — avant : une opération fictive OPE-n par ligne. En lien avec l'Observatoire, ces opérations reçues dans l'envoi « périmètre » sont incluses (o._launch) — avant : écartées faute de code dans operationCodes (perte silencieuse). Fusion des contrats hors périmètre par cette même clé.
- Résultat Excel TotalRecoll : 6 902 lignes = 6 082 opérations, 6 083 contrats, 819 lignes bâtiment ; 991 contrats sans code d'opération ; 2 opérations aux contrats d'années contradictoires. Simulation du pont (ob/sim.mjs nocode) : 8 lignes → 6 opérations, 6 contrats, 2 lignes bâtiment (dont 1 TotalRecoll), 6 dans le périmètre.

## V29.28.3 — opérations de l'Observatoire non reçues (avec Observatoire V6.71)
- Constat utilisateur : case « Limiter au périmètre Observatoire » décochée, 5 958 opérations au lieu d'environ 6 124, et le contrôle annonçait « aucune opération laissée de côté » : Obslide ne pouvait pas voir ce qu'il n'avait pas reçu.
- Cause (Observatoire) : generatorOtherRows comparait les opérations hors périmètre sur le seul code ; toutes les opérations sans code partageaient le code vide → aucune n'était envoyée dès qu'une figurait dans le périmètre (Excel : 163 annulés + 5 abandonnés sans code). V6.71 : même clé que le regroupement (code, sinon n° de contrat, sinon nom).
- Garde-fou : l'Observatoire transmet sourceStats (opérations et lignes de toute sa base, opérations du périmètre) ; Obslide compare à ce qu'il a reçu (dataSourceGap) : ligne « Base de l'Observatoire » dans le contrôle du périmètre, et « N opération(s) de l'Observatoire non reçue(s) » dans le bandeau de chaque slide.
- Simulation (sim.mjs nocode, base annoncée 9 opérations dont 7 dans le périmètre) : bandeau « 1 opération de l'Observatoire non reçue (6 reçues sur 7 dans son périmètre) », panneau « Base de l'Observatoire 9 opérations · 11 lignes » en rouge.

## V29.29.0 — « Évolution des certifications » sans bilan Excel
- Demande : le graphique en barres « Contrats soldés avec décision datée · année de décision · effectifs » sans passer par le bilan Excel.
- Commutateur « Graphique annuel par label (barres, courbes, tableau) » (ex-« Utiliser le bilan Excel » sur cette slide) + menu « Source des chiffres » : données chargées / bilan Excel importé. Par défaut : bilan s'il est importé avec la feuille « Décisions annuelles », sinon données chargées (aucun changement pour qui utilisait le bilan).
- Calcul (OBSFocusedSlides.certAnnualBook, sur le périmètre et les filtres de la slide) : contrat = numéro unique ; décisions = soldés avec date de décision de certification (sinon date CD) ; créations = soldés ou en cours par année de création de l'affaire ; une famille (BEE+, BBCA, Biosourcé, Effinergie, IC Énergie, IC Construction, Cep, Cep,nr, Bbio) compte un contrat dès qu'une valeur est renseignée ; détail par famille = colonnes « Création AAAA » / « Décision AAAA ». Toutes les vues du bilan fonctionnent (courbes, barres, tableau, labels, niveaux, détail, part annuelle).
- Bandeau : filtres de la slide + « Source de la slide : données chargées … » au lieu de « bilan Excel ».
- Excel TotalRecoll (6 902 lignes) : 6 082 contrats, 1 970 soldés avec décision datée, 5 199 soldés ou en cours, 11 sans année de création. Non-régression : import du bilan (imp26) et collages (paste26e) inchangés.

## V29.30.0 — « Évolution des opérations », barres « en distinguant » plus lisibles
- Encart « Total période » réduit à un bandeau d'une ligne (total + soldées · en cours · version préliminaire · annulées / abandonnées · sans année), ou masqué (menu « Encart Total période ») ; le graphique récupère la hauteur, aussi à l'export PNG.
- Colonnes par référentiel empilées depuis le pied : soldées = teinte foncée du référentiel (evoDark, 55 %), en cours = teinte pleine, version préliminaire = hachures 45° de la couleur, annulées / abandonnées = gris uni (#b8c0c3). Soldé = statut du contrat le plus récent contenant « sold » (o.contractSold).
- Légende sur une ligne continue (référentiels | 4 états) ; export PNG : légende repliée sur 2 lignes si besoin.
- Excel TotalRecoll : 6 081 opérations datées = 1 972 soldées + 3 226 en cours + 50 préliminaires + 833 annulées / abandonnées.

## V29.31.0 — « Évolution des opérations » : effectifs dans les barres, années et référentiels au choix
- Effectif de chaque partie (soldées, en cours, préliminaire, annulées / abandonnées) écrit dans la barre quand la place le permet (hauteur ≥ police + 3 px, largeur suffisante), sinon seul le total au-dessus ; chiffre blanc sur fond foncé, encre foncée liserée de blanc sur fond clair ou hachuré (evoLight, luminance) ; police agrandie quand les barres sont larges.
- Barres plus larges (64 px max, 120 px avec un seul référentiel ; export 70 / 130).
- « Années affichées » : regrouper les années antérieures à une année choisie (colonne « Avant 2020 », effectifs et statuts additionnés) ; cases à cocher par année (state.evolution.hiddenYears, attribut data-evolution-show-year — data-evolution-year était déjà pris par l'éditeur du tableau). Total, statuts, graphique et export suivent ; bandeau « (années sélectionnées) ».
- « Référentiel affiché » : un référentiel seul (state.evolution.solo, conservé au recalcul des données) ou tous.
- Excel TotalRecoll, regroupement avant 2020 et 2026 masquée : 5 387 opérations, 68 chiffres dans les barres ; export PNG vérifié.

## V29.32.0 — dupliquer une slide juste après
- Bouton ⧉ sous la croix de chaque onglet (visible au survol et sur l'onglet actif, masqué en présentation) : copie insérée juste après l'originale (avant : « Ajouter slide » ajoutait en fin), nom « … (copie) », réglages / textes / filtres / taille de texte copiés ; slide vide copiée aussi. duplicateTab(tabId).
- Test (ob/dup.mjs) : titre modifié sur « 1. Évolution des opérations » → copie en position 2 avec le même titre, originale inchangée, ordre conservé après rechargement.
