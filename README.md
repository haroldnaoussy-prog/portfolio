# Portfolio BTS SIO SISR, Harold Naoussy

Site statique en HTML, CSS et JavaScript, sans framework.

- `index.html` : accueil, compétences, parcours, projets, veille, contact
- `1life.html` : alternance chez 1Life
- `projets.html` : détail des projets
- `bts-sio.html` : présentation du diplôme
- `epreuve-e5.html` : tableau de synthèse et fiches R1 à R16
- `style.css`, `script.js` : mise en page et interactions
- `particules.js` : animation de l'accueil
- `barlow-400.woff2`, `barlow-600.woff2`, `barlow-condensed-600.woff2` : police du site (licence dans `LICENCE-Barlow.txt`)
- `jdc-carte.jpg`, `jdc-materiel.jpg`, `jdc-telephone.jpg` : captures du site du Jardin des Colombes
- `cv.pdf` : fichier du bouton « Télécharger mon CV », à remplacer si ton CV change (garde ce nom)

## Mise en ligne sur GitHub Pages

1. Sur github.com, ouvre le dépôt `portfolio`.
2. Add file > Upload files : sélectionne tous les fichiers (Ctrl + A) et dépose-les. Puis Commit changes.
3. Settings > Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis Save.
4. Le site est en ligne après une ou deux minutes : https://haroldnaoussy-prog.github.io/portfolio/

## Ajouter une réalisation

Dans `epreuve-e5.html`, copie une ligne du tableau et un bloc `<details>`, puis change le numéro, le texte et `data-tags` (`1life`, `ecole` ou `jdc`, et les compétences `c1` à `c6`).
