# CV-Web-page-HTML-statique

CV en ligne de Sacha Dubesset (BTS SIO option SISR), publié avec GitHub Pages.

- Site : https://sachadb.github.io/CV-Web-page-HTML-statique/ *(à vérifier après activation de GitHub Pages)*
- Contact : uniquement via le profil GitHub [github.com/SachaDb](https://github.com/SachaDb)

## Arborescence

```
.
├─ index.html          page principale
├─ cv.md               contenu du CV (rédigé avant l'intégration)
├─ css/style.css       mise en forme (mobile first, polices système)
├─ js/app.js           facultatif, chargé avec defer (particules, menu actif, apparitions)
└─ img/
   ├─ sacha-400.webp   photo optimisée (16 Ko)
   ├─ sacha.webp       photo haute densité (30 Ko, écrans très denses)
   └─ favicon.svg
```

## Choix techniques

- Site 100 % statique : HTML, CSS et JavaScript côté navigateur uniquement, sans serveur ni base de données.
- HTML sémantique : un seul `h1`, puis `h2` / `h3` sans saut de niveau ; `header`, `nav`, `main`, `section`, `article`, `footer`.
- CSS sans framework, mobile first, aucune police web (polices système, Bahnschrift pour les titres condensés).
- Portrait en particules : le script lit ma photo, retire le fond clair et transforme le visage en milliers de points qui sortent d'un « océan » de particules quand on arrive sur la section Profil. Il réagit à la souris et se met en pause quand l'onglet est caché.
- Accessibilité : lien d'évitement, focus visible, contrastes vérifiés, canvas décoratif masqué (`aria-hidden`), photo avec texte alternatif, lien GitHub explicite. Les animations sont désactivées si l'utilisateur a choisi « réduire les animations ».
- Le contenu reste entièrement lisible sans JavaScript.

## Auto-évaluation

Tests réalisés le 18/11/2026 sur la version locale (le site n'étant pas encore publié, Outiref, PageSpeed et GTmetrix — qui demandent une URL publique — sont à relancer après la mise en ligne).

### Résultats

- **W3C HTML** (https://validator.w3.org/) : **0 erreur, 0 avertissement**.
- **W3C CSS** (https://jigsaw.w3.org/css-validator/) : **valide, 0 erreur** ; avertissements non bloquants (variables CSS non vérifiables statiquement, préfixes `-webkit-`).
- **Structure H1–H6** (contrôle équivalent à Outiref) : 1 seul H1, hiérarchie H1 → H2 → H3 sans saut, title 38 caractères, meta description 144 caractères, toutes les images ont un `alt`.
- **Lighthouse mobile** (moteur de PageSpeed) : Accessibilité **100**, Bonnes pratiques **100**, SEO **100**.
- **Performance mobile** (CPU ×4, réseau 4G lent) : LCP **1,8 s** (< 2,5 s), CLS **0**.
- **PageSpeed / Outiref / GTmetrix en ligne** : … *à compléter après publication*

### Améliorations entre la V1 et la version finale

- Fond noir pur remplacé par une palette gris foncé, jaune conservé comme couleur d'accent.
- Correction orthographique (« traitement des appels »).
- Ajout d'un favicon (évite une erreur 404).
- V2 : refonte moderne (navigation collante, cartes, frise chronologique, thème clair/sombre).
- V3 : essai d'un style terminal rétro.
- V4 : portrait en particules à partir de ma photo, menu « HUD », panneaux translucides.
- Photo recadrée et convertie en WebP : 170 Ko → 16 Ko, avec `srcset` pour les écrans denses.
- Meta description raccourcie de 185 à 144 caractères (recommandation SEO : 150–160 max).
- Titre animé qui démarre légèrement visible : LCP mobile amélioré de 2,07 s à 1,82 s.
- Propriété CSS obsolète `clip` remplacée par `clip-path`.
