# CV en ligne – Sacha Dubesset

CV statique d'un étudiant en BTS SIO option SISR, publié avec GitHub Pages.

- **Site** : https://youaresogrrrr.github.io/CV-Web-page-HTML-statique/
- **Dépôt** : https://github.com/Youaresogrrrr/CV-Web-page-HTML-statique
- **Contact** : uniquement par mon profil GitHub, [github.com/Youaresogrrrr](https://github.com/Youaresogrrrr)

Confidentialité : le site et le dépôt ne contiennent ni téléphone, ni adresse postale, ni e-mail personnel, ni photo.

## Arborescence

```
.
├─ index.html          page principale
├─ cv.md               contenu du CV, rédigé avant l'intégration
├─ css/
│  └─ style.css        mise en forme (mobile first, polices système)
├─ js/
│  └─ app.js           facultatif, chargé avec defer (particules, menu actif, apparitions)
├─ img/
│  ├─ favicon.svg
│  ├─ head3d-hd.bin    tête en 3D pour ordinateur (157 Ko, 22 428 points)
│  └─ head3d-sd.bin    tête en 3D pour mobile (78 Ko, 11 214 points)
├─ _headers            règles de cache pour Netlify (ignorées par GitHub Pages)
└─ README.md
```

## Choix techniques

- **Site statique** : HTML, CSS et JavaScript côté navigateur, sans serveur, base de données, framework ni librairie.
- **HTML sémantique** : un seul `h1`, puis `h2` et `h3` sans saut de niveau ; `header`, `nav`, `main`, `section`, `article`, `footer`.
- **Responsive** : mobile first, grille CSS et flexbox, pas de défilement horizontal.
- **Polices** : polices système uniquement, texte de 16 px minimum.
- **Accessibilité** : lien d'évitement, focus visible au clavier, liens explicites, éléments décoratifs masqués (`aria-hidden`), animations coupées si l'utilisateur a choisi « réduire les animations ».
- **Sans JavaScript** : tout le contenu du CV reste lisible.
- **Tête en 3D** : modèle reconstruit sur mon PC à partir d'une vidéo, en « sculptant » un volume avec les silhouettes de 72 images. Seuls des points sont publiés, aucune image. On la fait tourner en cliquant-glissant, ou en glissant le doigt sur mobile.

## Auto-évaluation

Tests réalisés le 15/12/2026 sur le site publié avec GitHub Pages.

### Résultats

| Outil | Résultat |
|---|---|
| [W3C HTML](https://validator.w3.org/) | **0 erreur, 0 avertissement** |
| [W3C CSS](https://jigsaw.w3.org/css-validator/) | **Valide, 0 erreur**, 12 avertissements non bloquants |
| [Outiref](https://www.outiref.fr/) | **H1 unique**, hiérarchie H1 → H2 → H3 sans saut, titre de 11 mots noté 5 étoiles, meta description de 188 caractères |
| [PageSpeed mobile](https://pagespeed.web.dev/analysis/https-youaresogrrrr-github-io-CV-Web-page-HTML-statique/mep7uy9wyzpfym2jyh7ypf?form_factor=mobile&hl=fr) | Performances **100**, Accessibilité **100**, Bonnes pratiques **100**, SEO **100** |
| [GTmetrix](https://gtmetrix.com/reports/youaresogrrrr.github.io/fLaw5rYS/) (optionnel) | Performance **100 %**, Structure **99 %** |

Détail PageSpeed mobile : FCP 0,9 s, LCP 0,9 s, TBT 0 ms, CLS 0, Speed Index 1,0 s.
Détail GTmetrix : LCP 435 ms, TBT 0 ms, CLS 0.

### Analyse des problèmes et impact des corrections

Les mesures « avant » ont été faites en novembre 2026 sur des copies de test du site.

| Problème relevé | Cause | Correction | Avant | Après |
|---|---|---|---|---|
| GTmetrix échoue (« No CPU idle period ») | Canvas animé en continu et flou d'arrière-plan recalculé à chaque image | 30 images/s maximum, moins de particules si la machine est lente, flou supprimé | Test impossible | Performance 100 % |
| Speed Index trop élevé sur mobile | Animations d'arrivée longues (2,6 s) et particules lancées pendant le chargement | Arrivée en 0,7 s, animation lancée au premier geste du visiteur | 4,4 s | 1,0 s |
| La page bouge pendant le chargement (CLS, GTmetrix) | L'espacement des lettres du nom était animé | Animation remplacée par un léger zoom | 0,14 | 0 |
| Titre trop court (Outiref) | 9 mots | Titre plus descriptif | 9 mots | 11 mots |
| Description trop courte (Outiref) | 143 caractères | Compétences ajoutées | 143 caractères | 188 caractères |

### Points restants

- Outiref conseille une description de 200 à 300 caractères. Je suis resté à 188, car Google coupe les descriptions trop longues.
- Les avertissements CSS du W3C concernent surtout les variables CSS, que l'outil ne sait pas vérifier.
- PageSpeed signale une durée de cache courte : elle est fixée par GitHub Pages et n'est pas modifiable.

### Améliorations entre la V1 et la version finale

- **V1** : CV en ligne, structure HTML et premier style.
- **V2** : fond noir remplacé par du gris foncé, jaune conservé, navigation collante, cartes, frise chronologique, favicon, faute d'orthographe corrigée.
- **V3** : essai d'un style terminal rétro, non conservé.
- **V4** : océan de particules, menu à coins coupés, panneaux, optimisation des performances pour mobile.
- **Version finale** : tête en vraie 3D, fichier 3D téléchargé seulement au premier geste, publication sur GitHub Pages.
