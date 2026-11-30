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
