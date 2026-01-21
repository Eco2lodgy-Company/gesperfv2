# 🐛 BUGS CRITIQUES IDENTIFIÉS ET CORRIGÉS

## Date: 21 Janvier 2026 - 18h30

---

## 🔴 BUG CRITIQUE #1: Crash Frontend au Login

### Symptômes

- **Erreur:** `NotFoundError: Failed to execute 'insertBefore' on 'Node'`
- **Impact:** L'application crash après une connexion réussie, empêchant la redirection
- **Tous les rôles affectés:** Admin, TeamHead, Employee

### Cause Racine

Les redirections dans `src/app/login/page.js` utilisaient des chemins relatifs sans le `basePath` `/gesperf`:

```javascript
// ❌ AVANT (INCORRECT)
router.push("/admin");
router.push("/TeamHead");
router.push("/employees");
```

### Solution Appliquée

```javascript
// ✅ APRÈS (CORRECT)
router.push("/gesperf/admin");
router.push("/gesperf/TeamHead");
router.push("/gesperf/employees");
```

**Fichier modifié:** `src/app/login/page.js` (lignes 163, 167, 170)

---

## 🔴 BUG CRITIQUE #2: Tâches Non Créées (id_tache: null)

### Symptômes

- Les tâches créées depuis le planning admin retournent `id_tache: null`
- Les tâches ne s'affichent pas dans le calendrier
- Les tâches ne sont pas visibles pour TeamHead/Employee

### Cause Racine

L'API `/api/tache/add` retourne `id` mais le frontend attend `id_tache`

### Solution Appliquée

Ajout d'un mapping dans la réponse de l'API:

```typescript
return NextResponse.json({ 
  success: true, 
  data: {
    ...newTache,
    id_tache: newTache.id // Map id to id_tache
  }
}, { status: 201 });
```

**Fichier modifié:** `src/app/api/tache/add/route.ts`

---

## 🟡 BUG MAJEUR #3: Tâches Non Affichées dans le Planning

### Symptômes

- Le calendrier reste vide même après création de tâches
- Les filtres ne fonctionnent pas correctement

### Cause Racine

L'API `/api/taches` ne retournait pas les relations (user, projet, département)

### Solution Appliquée

Ajout des `include` dans la requête Prisma et mapping des données:

```typescript
const tasks = await prisma.tache.findMany({
  include: {
    user: { select: { id: true, nom_complet: true, departementId: true } },
    projet: { select: { id: true, name: true } },
    departement: { select: { id: true, titre: true } },
  },
  orderBy: { datedebut: 'desc' },
});

// Mapping pour le frontend
const formattedTasks = tasks.map(task => ({
  ...task,
  id_tache: task.id,
  nom_utilisateur: task.user?.nom_complet || 'Non assigné',
  nom_projet: task.projet?.name || 'Sans projet',
  nom_departement: task.departement?.titre || 'Sans département',
}));
```

**Fichier modifié:** `src/app/api/taches/route.ts`

---

## 🟡 BUG MAJEUR #4: Tâches Non Visibles pour TeamHead/Employee

### Symptômes

- Les tâches créées par l'admin ne s'affichent pas pour les autres rôles
- Le tableau des tâches reste vide

### Cause Racine

L'API `/api/tasks/list/[userId]` ne mappait pas correctement les champs de la base de données

### Solution Appliquée

Ajout du mapping des champs:

```javascript
const formattedTaches = taches.map(tache => ({
  ...tache,
  nom_utilisateur: tache.user?.nom_complet || 'Non assigné',
  nom_projet: tache.projet?.name || 'Sans projet',
  nom_departement: tache.departement?.titre || 'Sans département',
}));
```

**Fichier modifié:** `src/app/api/tasks/list/[userId]/route.js`

---

## 🟠 BUG MOYEN #5: Images Non Affichées

### Symptômes

- Les images uploadées pour la page de login ne s'affichent pas
- Erreur 404 sur les chemins d'images

### Cause Racine

L'API `/api/upload` retournait `/uploads/` au lieu de `/gesperf/uploads/`

### Solution Appliquée

```javascript
// ✅ CORRECT
return NextResponse.json({ url: `/gesperf/uploads/${filename}` });
```

**Fichier modifié:** `src/app/api/upload/route.js`

---

## 🟢 BUG MINEUR #6: Redirections Logout Incorrectes

### Symptômes

- Après déconnexion, redirection vers `/login` au lieu de `/gesperf/login`
- Confusion avec une autre application sur le VPS

### Solution Appliquée

Script automatique qui a corrigé tous les `router.push('/login')` en `router.push('/gesperf/login')`

**Fichiers modifiés:** 18 fichiers (admin, TeamHead, employees, hooks)
**Script utilisé:** `fix_login_redirects.js`

---

## 📊 RÉSUMÉ DES CORRECTIONS

| Bug | Sévérité | Statut | Fichiers Modifiés |
|-----|----------|--------|-------------------|
| Crash Login | 🔴 Critique | ✅ Corrigé | 1 |
| id_tache null | 🔴 Critique | ✅ Corrigé | 1 |
| Planning vide | 🟡 Majeur | ✅ Corrigé | 1 |
| Tâches invisibles | 🟡 Majeur | ✅ Corrigé | 1 |
| Images 404 | 🟠 Moyen | ✅ Corrigé | 1 |
| Redirections logout | 🟢 Mineur | ✅ Corrigé | 18 |

**Total:** 6 bugs corrigés, 23 fichiers modifiés

---

## 🚀 DÉPLOIEMENT SUR LE VPS

### Commandes à Exécuter

```bash
# 1. Se connecter au VPS
ssh root@195.35.24.128

# 2. Aller dans le dossier
cd /root/gesperf

# 3. Récupérer les corrections
git pull origin main

# 4. Installer les dépendances (si nécessaire)
npm install

# 5. Régénérer le client Prisma
npx prisma generate

# 6. REBUILD COMPLET (CRITIQUE!)
npm run build

# 7. Redémarrer l'application
pm2 restart gesperf

# 8. Vérifier les logs
pm2 logs gesperf --lines 50
```

### ⚠️ IMPORTANT

Le `npm run build` est **ABSOLUMENT CRITIQUE**. Sans lui, les anciennes versions compilées continueront de tourner avec les bugs.

---

## 🧪 TESTS À EFFECTUER APRÈS DÉPLOIEMENT

### Test 1: Login et Redirection

- [ ] Se connecter avec `admin@gmail.com` / `Eco@2025`
- [ ] Vérifier que la redirection va vers `/gesperf/admin` (pas de crash)
- [ ] Se déconnecter
- [ ] Vérifier que la redirection va vers `/gesperf/login`

### Test 2: Création de Tâches (Admin)

- [ ] Aller dans Planning
- [ ] Créer une nouvelle tâche
- [ ] Vérifier qu'elle apparaît immédiatement dans le calendrier
- [ ] Vérifier que `id_tache` n'est pas null dans la console

### Test 3: Visibilité des Tâches (TeamHead)

- [ ] Se connecter avec `teamhead@gmail.com` / `Eco@2025`
- [ ] Aller dans Tâches
- [ ] Vérifier que les tâches créées par l'admin sont visibles
- [ ] Vérifier que les noms de projet et département s'affichent

### Test 4: Visibilité des Tâches (Employee)

- [ ] Se connecter avec `agent@gmail.com` / `Eco@2025`
- [ ] Aller dans Tâches
- [ ] Vérifier que les tâches assignées sont visibles

### Test 5: Upload d'Images

- [ ] Se connecter en tant qu'admin
- [ ] Aller dans Annonces
- [ ] Uploader une image de fond
- [ ] Se déconnecter
- [ ] Vérifier que l'image s'affiche sur la page de login

---

## 📝 NOTES TECHNIQUES

### Problème du basePath

Le `basePath: '/gesperf'` dans `next.config.mjs` affecte:

- ✅ Les routes de pages automatiquement
- ❌ Les `router.push()` manuels (doivent inclure `/gesperf`)
- ❌ Les `fetch()` vers les APIs (doivent inclure `/gesperf`)
- ❌ Les chemins d'images statiques (doivent inclure `/gesperf`)

### Mapping des Champs

La base de données utilise `id` mais le frontend attend `id_tache`. Toutes les APIs doivent mapper:

```javascript
{
  ...task,
  id_tache: task.id
}
```

### Relations Prisma

Pour afficher les noms (user, projet, département), il faut:

1. Utiliser `include` dans la requête Prisma
2. Mapper les données pour le frontend
3. Gérer les cas `null` avec des valeurs par défaut

---

## 🎯 PROCHAINES ÉTAPES

Après validation du déploiement:

1. ✅ Tester tous les scénarios ci-dessus
2. ✅ Créer des données de test pour chaque rôle
3. ✅ Vérifier les performances du calendrier avec plusieurs tâches
4. ✅ Tester les filtres du planning
5. ✅ Documenter les workflows pour les utilisateurs finaux

---

## 🆘 EN CAS DE PROBLÈME

Si après le déploiement, les bugs persistent:

1. **Vérifier le build:**

   ```bash
   cd /root/gesperf
   rm -rf .next
   npm run build
   ```

2. **Vérifier les logs:**

   ```bash
   pm2 logs gesperf --lines 100
   ```

3. **Vérifier la version du code:**

   ```bash
   git log -1
   # Doit montrer le dernier commit avec les corrections
   ```

4. **Redémarrer complètement:**

   ```bash
   pm2 delete gesperf
   pm2 start npm --name gesperf -- start -- -p 3001
   ```

---

**Dernière mise à jour:** 21 Janvier 2026 - 18:30
**Statut:** ✅ Toutes les corrections appliquées et poussées sur GitHub
