# Portfolio — Max Aurès Randolphe HOUNZA

Portfolio professionnel statique (HTML5, CSS3, JavaScript sans framework), prêt à être publié gratuitement sur **GitHub Pages**.

**Data Analysis · Operational Excellence · Digital Transformation · Sustainable Development**

---

## 1. Contenu du projet

```
portfolio-max-hounza/
├── index.html, a-propos.html, competences.html, projets.html,
│   projet.html, formation.html, contact.html, 404.html     Pages du site
├── admin/index.html                 🔐 ESPACE D'ADMINISTRATION
├── .nojekyll, robots.txt
└── assets/
    ├── data/                        📁 CONTENU DU SITE (modifié par l'administration)
    │   ├── projects.json            Projets
    │   ├── profile.json             Chronologie, formations, certifications
    │   └── site-config.json         Réglages (contact, GitHub, photo, CV…)
    ├── css/style.css, css/admin.css
    ├── js/main.js                   Affichage du site
    ├── js/admin.js                  Espace d'administration
    ├── images/                      Photo, favicon, image de partage
    │   └── projects/<projet>/       Images de chaque projet (ajoutées via l'administration)
    └── documents/CV_Max_HOUNZA.pdf  CV public téléchargeable
```

> **Confidentialité :** le site n'affiche ni votre adresse ni vos numéros de téléphone. Le CV téléchargeable est une version publique, sans téléphone, adresse détaillée ni coordonnées de vos référents.

## 2. Mettre le site en ligne sur GitHub Pages

### Étape 1 — Créer un compte GitHub
Si vous n'en avez pas : <https://github.com/signup>.

### Étape 2 — Créer le dépôt (repository)
1. Cliquez sur **+** (en haut à droite) → **New repository**.
2. **Repository name :** deux options :
   - `portfolio-max-hounza` → adresse finale : `https://VOTRE-PSEUDO.github.io/portfolio-max-hounza/`
   - `VOTRE-PSEUDO.github.io` (exactement votre pseudo) → adresse finale plus courte : `https://VOTRE-PSEUDO.github.io/`
3. Choisissez **Public** (obligatoire pour GitHub Pages avec un compte gratuit).
4. Ne cochez rien d'autre, puis cliquez sur **Create repository**.

### Étape 3 — Téléverser les fichiers (sans ligne de commande)
1. Décompressez l'archive ZIP sur votre ordinateur.
2. Dans votre dépôt GitHub, cliquez sur **uploading an existing file** (ou **Add file → Upload files**).
3. Ouvrez le dossier `portfolio-max-hounza` décompressé, **sélectionnez tout son contenu** (fichiers et dossier `assets`) et glissez-le dans la fenêtre GitHub.
   ⚠️ Glissez le **contenu** du dossier, pas le dossier lui-même : `index.html` doit se trouver à la racine du dépôt.
4. Le fichier `.nojekyll` est caché sur certains ordinateurs. S'il n'apparaît pas dans le dépôt après l'envoi, créez-le : **Add file → Create new file**, nommez-le `.nojekyll`, laissez-le vide et validez.
5. Cliquez sur **Commit changes**.

**Alternative en ligne de commande** (si Git est installé) :
```bash
cd portfolio-max-hounza
git init
git add .
git commit -m "Première version du portfolio"
git branch -M main
git remote add origin https://github.com/VOTRE-PSEUDO/portfolio-max-hounza.git
git push -u origin main
```

### Étape 4 — Activer GitHub Pages
1. Dans le dépôt : **Settings** → **Pages** (menu de gauche).
2. **Source :** *Deploy from a branch*.
3. **Branch :** `main` et dossier `/ (root)` → **Save**.

### Étape 5 — Obtenir l'adresse publique
Après une à deux minutes, la page **Settings → Pages** affiche :
*« Your site is live at https://VOTRE-PSEUDO.github.io/portfolio-max-hounza/ »*.
C'est l'adresse à mettre sur votre CV et votre profil LinkedIn. L'onglet **Actions** du dépôt montre l'avancement de la publication.

Chaque fois que vous modifiez un fichier sur GitHub, le site se met à jour automatiquement en une à deux minutes.

---

## 3. Votre espace d'administration

Une fois le site publié, l'administration se trouve à l'adresse :
**`https://VOTRE-PSEUDO.github.io/portfolio-max-hounza/admin/`**

Elle permet, sans toucher au code :

| Onglet | Ce que vous pouvez faire |
|---|---|
| **Projets** | Ajouter, modifier, supprimer et réordonner les projets ; **verrouiller** les projets confidentiels (nom seulement, avec un cadenas) ou les masquer ; choisir le statut, le domaine, la mise à la une ; remplir toute la fiche (contexte, objectifs, méthode, résultats, liens) ; **téléverser des images** (couverture + galerie avec légendes). |
| **Parcours** | Modifier la chronologie (expériences, formations) et la liste des diplômes. |
| **Certifications** | Ajouter ou modifier des certifications et leurs **liens de vérification**. |
| **Réglages** | E-mail, LinkedIn, GitHub, formulaire de contact, encadrés « À compléter », **photo de profil**, **CV**, sauvegarde du contenu. |

### Projets confidentiels : le cadenas
Chaque projet a une **visibilité**, réglable dans sa fiche ou d'un clic sur le bouton 🔓/🔒 de la liste :

| Visibilité | Sur le site public |
|---|---|
| **Public** | Carte et fiche complètes. |
| **Public anonymisé** | Fiche complète, avec la mention « présentation anonymisée ». |
| **Verrouillé 🔒** | Seuls le nom, le domaine, le statut, l'organisation, la période, le rôle et les outils apparaissent, avec un cadenas. La fiche affiche « Projet confidentiel » et invite à vous contacter. Une phrase publique facultative peut être ajoutée. |
| **Masqué** | Le projet n'apparaît nulle part sur le site. |

⚠️ Votre dépôt est public : tout fichier qu'il contient peut être lu. C'est pourquoi **verrouiller un projet supprime réellement** sa description, sa fiche détaillée, ses liens et ses images du dépôt, au lieu de simplement les cacher. Un projet **masqué**, lui, garde son contenu dans `projects.json` : n'y mettez donc jamais d'information confidentielle. Pour un projet qui ne doit pas être dévoilé, utilisez **Verrouillé**.

### Comment ça marche
GitHub Pages n'exécute pas de serveur. L'administration enregistre donc vos modifications **directement dans votre dépôt GitHub**, via l'API de GitHub. Chaque clic sur « Enregistrer et publier » crée une modification dans le dépôt, et GitHub Pages republie le site **en 1 à 2 minutes**. Vos images sont donc hébergées sur GitHub, dans `assets/images/projects/`.

Les images sont automatiquement redimensionnées (1 600 px maximum) et converties en WebP avant l'envoi : une photo de téléphone de 5 Mo devient un fichier de quelques centaines de Ko, ce qui garde le site rapide.

### Créer votre accès (une seule fois)
L'accès se fait avec un **jeton GitHub** (un mot de passe limité à votre dépôt) :

1. Sur GitHub : photo de profil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token** (lien direct : <https://github.com/settings/personal-access-tokens/new>).
2. **Token name :** `Admin portfolio` · **Expiration :** jusqu'à 1 an.
3. **Repository access :** *Only select repositories* → votre dépôt `portfolio-max-hounza`.
4. **Permissions → Repository permissions → Contents :** *Read and write*. Rien d'autre.
5. **Generate token**, puis copiez le jeton (il commence par `github_pat_`). GitHub ne l'affichera plus : si vous le perdez, créez-en un nouveau.
6. Ouvrez `/admin/`, saisissez votre pseudo, le nom du dépôt et le jeton, puis **Se connecter**. Le pseudo et le dépôt sont détectés automatiquement sur l'adresse github.io.

**Sécurité :** la page `/admin/` est publique mais inutilisable sans jeton. Le jeton est conservé uniquement dans votre navigateur. Décochez « Rester connecté » sur un ordinateur partagé, et cliquez sur « Déconnexion » après usage. Ce jeton ne donne accès qu'à ce dépôt. En cas de perte ou de doute, supprimez-le sur GitHub : l'accès est aussitôt coupé. À son expiration, créez-en un nouveau de la même façon.

### Bonnes pratiques
- Pour les projets Gozem ou confidentiels : uniquement des visuels anonymisés, sans noms, numéros, montants internes, identifiants ni code de l'employeur.
- Avant de diffuser le site : décochez « Afficher les encadrés À compléter » dans **Réglages**.
- Faites de temps en temps une **sauvegarde** (Réglages → Télécharger une sauvegarde). De toute façon, GitHub conserve l'historique de chaque modification (onglet *History* de chaque fichier), ce qui permet de revenir en arrière.

---

## 4. Modifier sans l'administration (facultatif)

Le contenu est dans `assets/data/*.json`. Vous pouvez aussi éditer ces fichiers directement sur GitHub (icône ✏️, puis *Commit changes*). Attention à la syntaxe JSON (guillemets, virgules). En cas d'erreur, la page *History* du fichier permet de revenir à la version précédente.

## 5. Formulaire de contact (facultatif)
1. Créez un compte gratuit sur <https://formspree.io> et un nouveau formulaire.
2. Copiez son adresse (par ex. `https://formspree.io/f/abcdwxyz`).
3. Collez-la dans **Administration → Réglages → Formulaire de contact**.

---

## 6. Tester en local (facultatif)

Le site charge son contenu depuis `assets/data/`. Il ne s'affiche donc pas correctement si vous ouvrez `index.html` par un double-clic. Lancez un petit serveur local :
```bash
cd portfolio-max-hounza
python3 -m http.server 8000
```
puis ouvrez <http://localhost:8000>.

---

## 7. Choix techniques

- **Contenu dynamique** chargé depuis `assets/data/*.json` et modifiable via `/admin/`, sans serveur ni base de données payants.
- **Aucune dépendance** ni étape de compilation : HTML, CSS et JavaScript natifs. Seule ressource externe : la police *Plus Jakarta Sans* (Google Fonts), avec une police système de secours.
- **Chemins relatifs** partout : le site fonctionne aussi bien à `https://pseudo.github.io/` qu'à `https://pseudo.github.io/portfolio-max-hounza/`.
- **Accessibilité :** contrastes vérifiés sur fond clair, navigation au clavier, lien d'évitement, animations désactivées si l'utilisateur a demandé moins de mouvement.
- **Pas de mode sombre**, conformément à la palette claire choisie (blanc, bleu ciel, vert, jaune).
- **Nom de domaine personnalisé** (facultatif) : *Settings → Pages → Custom domain*.
