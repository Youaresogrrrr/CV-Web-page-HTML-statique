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
   ├─ head3d-hd.bin    tête en 3D pour ordinateur (157 Ko : 22 428 points x, y, z, luminosité, normale)
   ├─ head3d-sd.bin    tête en 3D pour mobile (78 Ko : 11 214 points)
   └─ favicon.svg
```

## Choix techniques

- Site 100 % statique : HTML, CSS et JavaScript côté navigateur uniquement, sans serveur ni base de données.
- HTML sémantique : un seul `h1`, puis `h2` / `h3` sans saut de niveau ; `header`, `nav`, `main`, `section`, `article`, `footer`.
- CSS sans framework, mobile first, aucune police web (polices système, Bahnschrift pour les titres condensés).
- Tête en 3D en particules : reconstruite à partir d'une vidéo où la caméra fait le tour de ma tête. Chaque image a été détourée (cheveux, visage, cou, vêtements) avec MediaPipe Image Segmenter, uniquement sur mon PC. Un bloc de petits cubes a ensuite été « sculpté » en retirant tout ce qui sort des silhouettes des 72 images (volume par silhouettes, avec réalignement automatique des images) ; la surface obtenue a été colorée avec l'image où chaque point est le mieux vu. Sur le site, c'est un vrai rendu 3D : rotation, points arrière masqués, éclairage. La tête reste de face, suit légèrement la souris, et se tourne à 360° en cliquant-glissant (ou en glissant le doigt sur mobile) ; lâchée, elle revient de face. Aucune vidéo ni photo n'est publiée.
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
- Tête en vraie 3D reconstruite à partir d'une vidéo (volume par silhouettes, 22 428 points avec normales), à la place des 24 vues 2D qui se mélangeaient pendant la rotation ; fichier plus léger (157 Ko au lieu de 576 Ko), chargé seulement au premier geste : aucun impact sur le score PageSpeed.
- Plus de rotation automatique : la tête se tourne uniquement en la faisant glisser, puis revient de face.
- Titre animé qui démarre légèrement visible : LCP mobile amélioré de 2,07 s à 1,82 s.
- Propriété CSS obsolète `clip` remplacée par `clip-path`.
