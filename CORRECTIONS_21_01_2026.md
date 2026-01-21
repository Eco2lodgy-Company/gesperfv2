# 🔧 Corrections Appliquées - GesPerf

## Date: 21 Janvier 2026

### ✅ Problèmes Résolus

#### 1. **Redirection vers `/login` au lieu de `/gesperf/login`**

**Problème:** Après déconnexion, l'application redirige vers `/login` qui pointe vers une autre application sur le VPS.

**Solution:**

- Créé un script `fix_login_redirects.js` qui a corrigé tous les appels `router.push('/login')` en `router.push('/gesperf/login')`
- Fichiers modifiés: 18 fichiers dans les dossiers `admin`, `TeamHead`, `employees`, et `hooks`

#### 2. **Les tâches créées par l'admin ne s'affichent pas pour TeamHead/Employee**

**Problème:** Les tâches créées ne s'affichent pas dans les modules TeamHead et Employee.

**Solution:**

- Modifié `/api/tasks/list/[userId]/route.js` pour mapper correctement les champs de la base de données
- Ajouté les champs `nom_utilisateur`, `nom_projet`, `nom_departement` dans la réponse API
- Les tâches sont maintenant filtrées par département et affichées correctement

#### 3. **Le planning n'affiche pas les tâches dans le calendrier**

**Problème:** Les tâches ne s'affichent pas dans le calendrier dynamique du planning admin.

**Solution:**

- Modifié `/api/taches/route.ts` pour inclure les relations avec `user`, `projet`, et `departement`
- Ajouté le mapping des données pour correspondre aux champs attendus par le frontend
- Les tâches incluent maintenant:
  - `id_tache`: ID de la tâche
  - `nom_utilisateur`: Nom complet de l'utilisateur assigné
  - `nom_projet`: Nom du projet associé
  - `nom_departement`: Nom du département
  - `departementId`: ID du département

#### 4. **Upload d'image pour la page login ne fonctionne pas**

**Problème:** Les images uploadées ne s'affichent pas car les URLs ne prennent pas en compte le basePath `/gesperf`.

**Solution:**

- Modifié `/api/upload/route.js` pour retourner `/gesperf/uploads/` au lieu de `/uploads/`
- Créé un script `fix_image_paths.js` pour corriger tous les chemins d'images dans le code

#### 5. **Les annonces ne fonctionnent pas**

**Problème:** Les annonces ne s'affichent pas sur la page de login.

**Solution:**

- Les APIs `/api/announcements` et `/api/settings` ont été migrées vers PostgreSQL
- Les appels API utilisent maintenant le bon chemin `/gesperf/api/announcements`
- Les annonces sont stockées dans la table `Announcement` de la base de données

---

## 📋 Instructions de Déploiement sur le VPS

Pour appliquer toutes ces corrections sur votre VPS, exécutez les commandes suivantes:

```bash
# 1. Se connecter au VPS
ssh root@195.35.24.128

# 2. Aller dans le dossier de l'application
cd /root/gesperf

# 3. Récupérer les dernières modifications
git pull origin main

# 4. Installer les dépendances (si nécessaire)
npm install

# 5. Mettre à jour le schéma de la base de données
npx prisma generate

# 6. Reconstruire l'application (TRÈS IMPORTANT)
npm run build

# 7. Redémarrer l'application
pm2 restart gesperf

# 8. Vérifier les logs
pm2 logs gesperf --lines 50
```

---

## 🧪 Tests à Effectuer

Après le déploiement, vérifiez:

1. **Connexion/Déconnexion:**
   - Se connecter avec un compte
   - Se déconnecter
   - Vérifier que la redirection va bien vers `https://alphatek.fr/gesperf/login`

2. **Création de Tâches:**
   - En tant qu'admin, créer une nouvelle tâche
   - Assigner la tâche à un employé
   - Vérifier que la tâche apparaît dans le module TeamHead
   - Vérifier que la tâche apparaît dans le module Employee

3. **Planning/Calendrier:**
   - Aller dans Admin > Planning
   - Vérifier que les tâches s'affichent dans le calendrier
   - Vérifier que les filtres fonctionnent (département, utilisateur, projet)

4. **Upload d'Image:**
   - Aller dans Admin > Annonces
   - Uploader une nouvelle image de fond pour la page de login
   - Vérifier que l'image s'affiche correctement

5. **Annonces:**
   - Créer une nouvelle annonce
   - Vérifier qu'elle s'affiche sur la page de login
   - Modifier/Supprimer une annonce

---

## 📝 Notes Importantes

- **Ne pas toucher à la base de données:** Toutes les corrections sont au niveau du code uniquement
- **Nginx:** La configuration Nginx doit pointer vers `http://localhost:3001` sans le suffixe `/gesperf`
- **BasePath:** Le `basePath: '/gesperf'` dans `next.config.mjs` est essentiel pour le bon fonctionnement

---

## 🔍 Fichiers Modifiés

### APIs

- `src/app/api/tasks/list/[userId]/route.js`
- `src/app/api/taches/route.ts`
- `src/app/api/upload/route.js`

### Scripts de correction

- `fix_login_redirects.js` (nouveau)
- `fix_image_paths.js` (nouveau)

### Pages (18 fichiers)

- Tous les fichiers avec `router.push('/login')` ont été corrigés
- Inclut: admin, TeamHead, employees, hooks

---

## ⚠️ Problèmes Potentiels

Si après le déploiement vous rencontrez encore des problèmes:

1. **Vérifier le build:** Assurez-vous que `npm run build` s'est terminé sans erreur
2. **Vérifier PM2:** `pm2 status` pour voir si l'application tourne
3. **Vérifier les logs:** `pm2 logs gesperf` pour voir les erreurs
4. **Vérifier Nginx:** `sudo nginx -t` pour tester la configuration
5. **Redémarrer Nginx:** `sudo systemctl restart nginx` si nécessaire

---

## 🎯 Prochaines Étapes

Une fois que tout fonctionne:

1. Tester toutes les fonctionnalités de l'application
2. Créer des utilisateurs de test pour chaque rôle
3. Vérifier les permissions et accès
4. Documenter les workflows pour les utilisateurs finaux
