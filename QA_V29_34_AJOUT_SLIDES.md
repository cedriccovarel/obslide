# Obslide V29.34.0 — fenêtre « Ajouter des slides »

- Le menu déroulant « Ajouter slide ▾ » et le bouton « Catalogue » sont remplacés par un seul bouton « ＋ Ajouter des slides ».
- Fenêtre : recherche, slides regroupées par chapitre (repliables, nombre de slides et de sélectionnées par chapitre, « Tout le chapitre »),
  sélection multiple par cases (clic sur une ligne déjà affichée = cocher, Entrée / Espace au clavier), puces de la sélection, bouton « Ajouter N slides ».
- Aperçu réel au survol ou au clic : la slide est rendue avec les réglages par défaut (et les données connectées s'il y en a), puis copiée et réduite ;
  rien n'est ajouté et l'onglet actif est rétabli aussitôt (catalogPreviewNode).
- Recette (Suivi du 30/11 collé, local) : 138 aperçus sur 139 slides (la slide vierge n'a pas d'aperçu), onglet actif et onglets inchangés après les 139 aperçus,
  ajout groupé de 3 slides OK (26 → 29), présentation par défaut inchangée (26 slides, même ordre), 0 erreur.

## V29.34.1 — correctif « charge sans fin »

- Cause : les 7 slides « Évolution des mentions » mettaient 5 à 6 s chacune à se calculer sur 6 125 opérations (chaque en-tête de chaque ligne
  normalisé à chaque lecture), d'où des aperçus et des réglages figés ; l'aperçu redessinait aussi la slide en cours à chaque survol.
- Correctif : en-têtes résolus une fois par jeu de colonnes, enregistrements mis en cache par opération, calculs mémorisés par réglages,
  familles / mentions mémorisées ; la slide en cours n'est redessinée qu'à la fermeture de la fenêtre.
- Mesures (Suivi du 30/11, 139 aperçus) : 66,7 s → 17,4 s au total ; slides mentions 5,0–6,0 s → < 0,2 s. Chiffres inchangés (BEE+ 64 % → 40 %, etc.),
  138/139 aperçus, ajout groupé OK, présentation par défaut inchangée, 0 erreur.

## V29.34.2 — filtres de la slide active

- Cause (slides « Évolution des mentions ») : Obslide affiche une copie des réglages (loadTabData) ; les enregistrements étaient retrouvés par l'objet
  → repli sur le dernier calcul, filtres ignorés. Correctif : enregistrements retrouvés par les filtres de la slide (fkey). Date de référence
  (année incomplète, date équivalente) = toute la base, plus le sous-ensemble filtré. Filtres de la slide cités dans le pied de page.
- Indicateurs carbone / DPE : quand le filtre ne laisse aucune valeur alors que la base en contient, message « Aucune valeur … dans les opérations
  de ce périmètre » (aperçu et PNG) au lieu des valeurs précédentes. Source sans la colonne : valeurs saisies conservées (inchangé).
- Tour complet (139 slides du catalogue, filtre Référentiel = BEE Logement Rénovation, puis aller-retour d'onglet) :
  105 filtrées et filtre conservé ; 26 sans barre de filtres par conception (couverture, vierge, annulations, Nexity, jauges carbone,
  exigences, panier moyen, bilan Excel) ; carte des communes, construction & isolation, transitions chauffage / ECS vérifiées sur l'export
  OPERATIONS (le Suivi n'a pas ces colonnes) ; carbone corrigé ; DPE : aucune colonne DPE dans les sources disponibles (valeurs saisies affichées).
  0 erreur ; présentation par défaut inchangée.
