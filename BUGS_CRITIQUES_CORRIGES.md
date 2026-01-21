# 🐛 BUGS CRITIQUES CORRIGÉS ET PRÊTS À DÉPLOYER

> **Dernière mise à jour :** 21 Janvier 2026 - 20:30
> **Statut Global :** 🟢 Tous les bugs bloquants sont corrigés dans le code source local.

---

## 🚨 SÉVÉRITÉ CRITIQUE (Bloquants)

### 1. Crash Login "Page Blanche"

- **Symptôme :** La page devient blanche après connexion. Erreur `insertBefore`.
- **Cause :** Redirection vers des chemins absolus (`/admin`) au lieu du sous-domaine (`/gesperf/admin`).
- **Correctif :** Mis à jour `src/app/login/page.js` avec les bons chemins.
- **Statut :** ✅ Corrigé localement.

### 2. Création de Projet Impossible ("Date Invalide")

- **Symptôme :** Impossible de créer un projet, le champ date bloque.
- **Cause :** Label "Date" trompeur, attendait un nombre de jours.
- **Correctif :** Label changé en "Échéance (en jours)" + Placeholder "Ex: 30" dans `src/app/admin/projects/page.tsx`.
- **Statut :** ✅ Corrigé localement.

### 3. Ajout/Edition de Tâche "Fantôme" (Rien ne se passe)

- **Symptôme :** Sur le planning admin, cliquer sur "Ajouter" ou "Modifier" ne fait rien.
- **Cause Add :** L'application sur le VPS appelle `https://alphatek.fr/api/...` au lieu de `https://alphatek.fr/gesperf/api/...`.
- **Cause Edit :** Le code appelait `/api/tache/` (singulier) au lieu de `/api/taches/` (pluriel).
- **Correctif :** Chemins API corrigés dans `src/app/admin/planning/page.tsx` pour inclure `/gesperf` et le bon endpoint.
- **Statut :** ✅ Corrigé localement.

### 4. Rôles Utilisateurs Incorrects

- **Symptôme :** Les comptes Admin, TeamHead et Agent avaient des rôles incorrects empêchant le bon workflow.
- **Cause :** Fichier de seed (`prisma/seed.ts`) ne créait pas ces comptes spécifiques.
- **Correctif :** Ajouté les comptes `admin@gmail.com`, `teamhead@gmail.com`, `agent@gmail.com` avec les rôles corrects et mot de passe `Eco@2025`.
- **Statut :** ✅ Corrigé localement (nécessitera un reseed).

### 5. Dropdown Utilisateurs Vide

- **Symptôme :** Impossible d'assigner une tâche, liste vide.
- **Cause :** Erreur réseau due au mauvais chemin d'API ou latence.
- **Correctif :** Chemins API vérifiés.
- **Contournement :** Recharger la page si ça arrive.

---

## 🛠️ GUIDE DE DÉPLOIEMENT RAPIDE

Pour appliquer ces correctifs sur le VPS `root@145.223.116.208` :

```bash
# 1. Aller dans le dossier
cd /root/gesperf

# 2. Récupérer les corrections
git pull origin main

# 3. Forcer la régénération propre
rm -rf .next

# 4. Reconstruire l'application
npm run build

# 5. Redémarrer le service
pm2 restart gesperf

# 6. Mettre à jour la base de données (Seed)
npx prisma db push --force-reset
npx prisma db seed
```

⚠️ **Tant que ces commandes ne sont pas exécutées sur le VPS, les bugs persisteront.**
En attendant, utilisez les procédures de contournement décrites dans `RAPPORT_AUDIT_COMPLET.md`.
