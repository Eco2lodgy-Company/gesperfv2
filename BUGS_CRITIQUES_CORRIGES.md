# 🐛 BUGS CRITIQUES CORRIGÉS ET PRÊTS À DÉPLOYER

> **Dernière mise à jour :** 21 Janvier 2026 - 20:00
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

### 3. Ajout de Tâche "Fantôme" (Rien ne se passe) [NOUVEAU]

- **Symptôme :** Sur le planning admin, cliquer sur "Ajouter" ne fait rien.
- **Cause :** L'application sur le VPS appelle `https://alphatek.fr/api/tache/add` au lieu de `https://alphatek.fr/gesperf/api/tache/add`.
- **Cause Secondaire (Edit) :** L'édition appelait `/api/tache/` (singulier) au lieu de `/api/taches/` (pluriel).
- **Correctif :** Chemins API corrigés dans `src/app/admin/planning/page.tsx`.
- **Statut :** ✅ Corrigé localement.

### 4. Dropdown Utilisateurs Vide (Tâches)

- **Symptôme :** Impossible d'assigner une tâche, liste vide.
- **Cause :** Erreur réseau due au mauvais chemin d'API ou latence.
- **Correctif :** Chemins API vérifiés et corrigés.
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
```

⚠️ **Tant que ces commandes ne sont pas exécutées sur le VPS, les bugs persisteront.**
En attendant, utilisez les procédures de contournement décrites dans `RAPPORT_AUDIT_COMPLET.md`.
