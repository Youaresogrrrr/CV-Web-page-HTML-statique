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
   ├─ face360-hd.bin   portrait 360° pour ordinateur (576 Ko : 24 vues × 8 000 points x, y, luminosité)
   ├─ face360-sd.bin   portrait 360° pour mobile (288 Ko : 24 vues × 4 000 points)
   └─ favicon.svg
```

## Choix techniques

- Site 100 % statique : HTML, CSS et JavaScript côté navigateur uniquement, sans serveur ni base de données.
- HTML sémantique : un seul `h1`, puis `h2` / `h3` sans saut de niveau ; `header`, `nav`, `main`, `section`, `article`, `footer`.
- CSS sans framework, mobile first, aucune police web (polices système, Bahnschrift pour les titres condensés).
- Portrait 360° en particules : préparé à partir d'une vidéo où la caméra fait le tour de ma tête. Chaque image a été détourée (cheveux, visage, cou, vêtements) avec MediaPipe Image Segmenter, uniquement sur mon PC, puis 24 vues (une tous les 15°) ont été converties en points. Les parties sorties du cadre ont été complétées avec la vue voisine ou la vue opposée retournée. Sur le site, les particules sortent d'un « océan » quand on arrive sur la section Profil, puis la tête reste de face et suit légèrement la souris. On la fait tourner à 360° en cliquant-glissant à côté du texte (ou en glissant le doigt horizontalement sur mobile) ; lâchée, elle revient de face. Le visage est rendu en « trame » : beaucoup de points fins sur la peau claire, peu sur les yeux, sourcils, barbe et bouche, qui ressortent ainsi en creux. Aucune vidéo ni photo n'est publiée.
- Accessibilité : lien d'évitement, focus visible, contrastes vérifiés, canvas décoratif masqué (`aria-hidden`), lien GitHub explicite. Les animations sont désactivées si l'utilisateur a choisi « réduire les animations ».
- Le contenu reste entièrement lisible sans JavaScript.

## Auto-évaluation

Mon compte GitHub étant temporairement masqué par GitHub (demande de réexamen envoyée au support), les tests en ligne ont été faits le 18/11/2026 sur une copie publiée sur Netlify (mêmes fichiers).

### Résultats en ligne

| Test | V4 (version finale) | V2 (ancienne version) |
|---|---|---|
| W3C HTML (https://validator.w3.org/) | **0 erreur, 0 avertissement** | 0 erreur dans le fichier source ; 2 erreurs en ligne dues au script ajouté automatiquement par Netlify après `</html>` |
| W3C CSS (https://jigsaw.w3.org/css-validator/) | **Valide, 0 erreur** | — |
| Outiref (https://www.outiref.fr/) | H1 unique, hiérarchie H2/H3 cohérente, URL sans accent ni underscore, aucune image sans `alt` ; conseils : titre de 10–12 mots, description plus longue | Audit bloqué par un reCAPTCHA ; contrôle équivalent : H1 unique, H2/H3 sans saut |
| PageSpeed mobile (https://pagespeed.web.dev/) | Performances **98**, Accessibilité **100**, Bonnes pratiques **100**, SEO **100** (FCP 0,8 s, LCP 0,8 s, TBT 0 ms, CLS 0) | Performances **98**, Accessibilité **100**, Bonnes pratiques **100**, SEO **100** (FCP 0,9 s, LCP 0,9 s, TBT 0 ms, CLS 0) |
| GTmetrix (https://gtmetrix.com/) | Erreur « No CPU idle period » → **corrigé** (voir ci-dessous), à relancer | Erreur « No CPU idle period » (animations CSS infinies non composées) |

### Analyse et corrections suite aux tests

- **GTmetrix « No CPU idle period »** : l'animation du canvas, le flou d'arrière-plan (`backdrop-filter`) recalculé à chaque image et une lueur animée (`text-shadow`) empêchaient le processeur de se reposer sur les serveurs de test (sans carte graphique). Corrections : animation limitée à 30 images/s, démarrée une fois la page au repos, qualité adaptative (moins de particules si la machine est lente), suppression du `backdrop-filter` et de l'animation de lueur. Mesure avec processeur ralenti ×6 : plus aucune tâche longue après 4,5 s (avant : une tâche de 80–130 ms chaque seconde).
- **Outiref** : titre passé de 9 à 10 mots (58 caractères, sous la limite d'affichage de Google) et meta description enrichie (188 caractères, mots-clés dans les 150 premiers).

### Tests locaux complémentaires

- Lighthouse mobile local : Accessibilité 100, Bonnes pratiques 100, SEO 100 ; LCP 1,8 s et CLS 0 avec CPU ×4 et 4G lente.

### Améliorations entre la V1 et la version finale

- Fond noir pur remplacé par une palette gris foncé, jaune conservé comme couleur d'accent.
- Correction orthographique (« traitement des appels »).
- Ajout d'un favicon (évite une erreur 404).
- V2 : refonte moderne (navigation collante, cartes, frise chronologique, thème clair/sombre).
- V3 : essai d'un style terminal rétro.
- V4 : portrait en particules à partir de ma photo, menu « HUD », panneaux translucides.
- Photo source recadrée et convertie en WebP : 170 Ko → 16 Ko.
- Photo retirée de la section Présentation (seul le portrait en particules reste).
- Meta description retravaillée (185 → 144 → 188 caractères) avec les mots-clés en tête.
- Animation optimisée pour GTmetrix (30 images/s, qualité adaptative, sans `backdrop-filter`).
- Portrait pré-calculé (`img/face.bin`, 21 Ko) : plus d'analyse de photo au chargement, photo retirée du site ; CLS ramené de 0,14 à 0.
- Mobile : Speed Index 4,4 s → animations d'arrivée raccourcies (0,7 s au lieu de 2,6 s) et océan affiché en image fixe, animé seulement au premier geste du visiteur (ou après 8 s). Le fichier du portrait n'est téléchargé qu'à ce moment-là.
- Portrait 360° à partir d'une vidéo (24 vues, 8 000 points par vue sur ordinateur, 4 000 sur mobile, tête agrandie dans la grille pour plus de précision), chargé seulement au premier geste : aucun impact sur le score PageSpeed.
- Plus de rotation automatique : la tête se tourne uniquement en la faisant glisser, puis revient de face.
- Titre animé qui démarre légèrement visible : LCP mobile amélioré de 2,07 s à 1,82 s.
- Propriété CSS obsolète `clip` remplacée par `clip-path`.
