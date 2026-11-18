# CV-Web-page-HTML-statique

CV en ligne de Sacha Dubesset (BTS SIO option SISR), publié avec GitHub Pages.

- Site : https://sachadb.github.io/CV-Web-page-HTML-statique/ *(à vérifier après activation de GitHub Pages)*
- Contact : uniquement via le profil GitHub [github.com/SachaDb](https://github.com/SachaDb)

## Arborescence

```
.
├─ index.html      page principale
├─ cv.md           contenu du CV (rédigé avant l'intégration)
├─ css/style.css   mise en forme (mobile first, polices système)
├─ js/app.js       facultatif, chargé avec defer (thème, animations)
└─ img/            favicon SVG
```

## Choix techniques

- HTML sémantique : un seul `h1`, puis `h2` / `h3` sans saut de niveau ; `header`, `nav`, `main`, `section`, `article`, `footer`.
- CSS sans framework : grille et flexbox, mobile first, aucune police web (polices système), taille de base 18 px.
- Thème gris foncé + jaune, avec un thème clair (bouton dans la barre de navigation, choix mémorisé).
- Animations légères (apparition au défilement, frise chronologique, halo au survol), désactivées si l'utilisateur a choisi « réduire les animations ».
- Accessibilité : lien d'évitement, focus visible, contrastes vérifiés, icônes décoratives masquées (`aria-hidden`), lien GitHub explicite.
- Le contenu reste lisible sans JavaScript.

## Auto-évaluation

### Résultats des validateurs

- **W3C** (https://validator.w3.org/) : … erreur(s) / … avertissement(s) — *à compléter*
- **Outiref** (https://www.outiref.fr/) : H1 unique, hiérarchie H2–H3 correcte — *à confirmer*
- **PageSpeed mobile** (https://pagespeed.web.dev/) : Performance .. / Accessibilité .. / Bonnes pratiques .. / SEO .. — *à compléter*

### Améliorations entre la V1 et la version finale

- Fond noir pur remplacé par une palette gris foncé, jaune conservé comme couleur d'accent.
- Nouveau bandeau d'accueil (badge, chiffres clés, boutons d'action, avatar animé).
- Navigation collante avec mise en évidence de la section en cours et barre de progression de lecture.
- Compétences en cartes avec icônes SVG, formation et expériences en frise chronologique (de la plus récente à la plus ancienne).
- Ajout d'un favicon (évite une erreur 404 signalée par PageSpeed).
- Styles d'impression ajoutés.
- Correction orthographique (« traitement des appels »).
