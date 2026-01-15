# 🧪 Guide de Test - Système d'Authentification

## Tests à Effectuer

### ✅ Test 1 : Accès Non Authentifié

**Objectif** : Vérifier que les utilisateurs non connectés ne peuvent pas accéder aux pages protégées

**Étapes** :

1. Ouvrir le navigateur en mode navigation privée
2. Aller sur `http://localhost:3000/employees`
3. **Résultat attendu** : Redirection automatique vers `/login`

**Répéter pour** :

- `/admin`
- `/TeamHead`
- `/employees/tasks`
- `/admin/users`

---

### ✅ Test 2 : Login et Redirection

**Objectif** : Vérifier que le login fonctionne et redirige vers le bon dashboard

**Étapes** :

1. Aller sur `/login`
2. Se connecter avec un compte **employé**
3. **Résultat attendu** : Redirection vers `/employees`

**Répéter avec** :

- Compte **admin** → Doit rediriger vers `/admin`
- Compte **responsable** → Doit rediriger vers `/TeamHead`

---

### ✅ Test 3 : Protection par Rôle

**Objectif** : Vérifier qu'un utilisateur ne peut pas accéder aux pages d'un autre rôle

**Étapes** :

1. Se connecter en tant qu'**employé**
2. Essayer d'accéder à `/admin`
3. **Résultat attendu** : Redirection vers `/login` + cookie supprimé

**Répéter avec** :

- Employé → `/TeamHead` (doit être bloqué)
- Responsable → `/admin` (doit être bloqué)
- Responsable → `/employees` (doit être bloqué)

---

### ✅ Test 4 : Session Cookie

**Objectif** : Vérifier que le cookie de session est créé correctement

**Étapes** :

1. Se connecter
2. Ouvrir les DevTools (F12) → Onglet Application → Cookies
3. Chercher le cookie `user_session`
4. **Vérifier** :
   - ✅ Cookie existe
   - ✅ `HttpOnly` = true
   - ✅ `SameSite` = Lax
   - ✅ Contient : `{"userId":"...", "role":"...", "email":"..."}`

---

### ✅ Test 5 : Déconnexion

**Objectif** : Vérifier que la déconnexion fonctionne correctement

**Étapes** :

1. Se connecter
2. Cliquer sur "Se déconnecter" dans la sidebar
3. **Résultat attendu** :
   - Toast de confirmation
   - Redirection vers `/login`
   - Cookie `user_session` supprimé

4. Essayer d'accéder à une page protégée
5. **Résultat attendu** : Redirection vers `/login`

---

### ✅ Test 6 : Retour Arrière après Déconnexion

**Objectif** : Vérifier qu'on ne peut pas revenir en arrière après déconnexion

**Étapes** :

1. Se connecter et aller sur `/employees`
2. Se déconnecter
3. Cliquer sur le bouton "Retour" du navigateur
4. **Résultat attendu** : Redirection vers `/login` (pas de cache)

---

### ✅ Test 7 : API Protection

**Objectif** : Vérifier que les APIs sont protégées

**Étapes** :

1. Ouvrir les DevTools → Onglet Network
2. Se déconnecter
3. Dans la console, taper :

```javascript
fetch('/api/userSide/tasks/progress/1').then(r => r.json()).then(console.log)
```

4. **Résultat attendu** : Erreur 401 "Non authentifié"

---

### ✅ Test 8 : Accès aux Données d'un Autre Utilisateur

**Objectif** : Vérifier qu'un utilisateur ne peut pas accéder aux données d'un autre

**Étapes** :

1. Se connecter en tant qu'employé (userId = 5 par exemple)
2. Dans la console :

```javascript
fetch('/api/userSide/tasks/progress/999').then(r => r.json()).then(console.log)
```

3. **Résultat attendu** : Erreur 403 "Accès refusé"

---

### ✅ Test 9 : Cookie Invalide

**Objectif** : Vérifier que les cookies invalides sont gérés correctement

**Étapes** :

1. Se connecter
2. DevTools → Application → Cookies
3. Modifier manuellement la valeur du cookie `user_session` (mettre n'importe quoi)
4. Rafraîchir la page
5. **Résultat attendu** : Redirection vers `/login` + cookie supprimé

---

### ✅ Test 10 : Double Connexion

**Objectif** : Vérifier qu'un utilisateur déjà connecté est redirigé

**Étapes** :

1. Se connecter en tant qu'employé
2. Aller manuellement sur `/login`
3. **Résultat attendu** : Redirection automatique vers `/employees`

---

## 📊 Checklist de Test

Cochez au fur et à mesure :

- [ ] Test 1 : Accès non authentifié
- [ ] Test 2 : Login et redirection
- [ ] Test 3 : Protection par rôle
- [ ] Test 4 : Session cookie
- [ ] Test 5 : Déconnexion
- [ ] Test 6 : Retour arrière après déconnexion
- [ ] Test 7 : API protection
- [ ] Test 8 : Accès aux données d'un autre utilisateur
- [ ] Test 9 : Cookie invalide
- [ ] Test 10 : Double connexion

---

## 🐛 En Cas de Problème

### Problème : Redirection infinie

**Solution** : Vérifier que le middleware ne redirige pas en boucle. Regarder les logs de la console.

### Problème : Cookie non créé

**Solution** : Vérifier que l'API `/api/auth/login` retourne bien le cookie. Regarder l'onglet Network.

### Problème : Erreur TypeScript

**Solution** : Redémarrer le serveur de développement avec `npm run dev`

### Problème : Hook ne fonctionne pas

**Solution** : Vérifier que l'API `/api/auth/verify` fonctionne correctement

---

## 📝 Logs à Surveiller

Dans la console du serveur, vous devriez voir :

```
Middleware: /employees - Session: Présente
Utilisateur déjà connecté (employee) - Redirection vers dashboard
```

Ou :

```
Middleware: /employees - Session: Absente
Accès refusé à /employees - Non authentifié
```

---

**Bonne chance pour les tests !** 🚀
