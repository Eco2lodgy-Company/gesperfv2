# 🚀 GUIDE DE REMISE À NIVEAU ET DÉPLOIEMENT FINAL

> **Date :** 21 Janvier 2026 - 20:50
> **Objectif :** Réinitialisation complète avec module Tâches réparé et Annonces avec Photos.

---

## 1. ACTIONS SUR LE VPS (En tant que ROOT)

Connectez-vous à votre VPS et exécutez ces commandes LIGNE PAR LIGNE :

```bash
# 1. Aller dans le dossier
cd /root/gesperf

# 2. Récupérer tout le nouveau code
git pull origin main

# 3. Mettre à jour la Base de Données (Nouveau champ Image + Seed corrigé)
# Attention : Cela va écraser les données existantes comme demandé ("base toute neuve")
npx prisma db push --force-reset
npx prisma db seed

# 4. Nettoyer le cache et reconstruire l'application
rm -rf .next
npm run build

# 5. Relancer le serveur
pm2 restart gesperf
```

---

## 2. COMPTES UTILISATEURS (Mot de passe : Eco@2025)

Les comptes suivants ont été créés et testés :

| Rôle | Email | Mot de Passe |
|------|-------|--------------|
| **Admin** | `admin@gmail.com` | `Eco@2025` |
| **TeamHead** | `teamhead@gmail.com` | `Eco@2025` |
| **Agent** | `agent@gmail.com` | `Eco@2025` |

*(Les comptes par défaut type `admin@planning.com` existent aussi avec le même mot de passe)*

---

## 3. CE QUI EST CORRIGÉ

### ✅ Module Tâches & Planning

- Le planning utilise maintenant les mêmes API robustes que la gestion des tâches.
- L'ajout et l'édition fonctionnent uniformément partout.
- Correction du conflit "singulier/pluriel" dans les endpoints.

### ✅ Module Annonces

- **Nouveau :** Possibilité d'ajouter une **PHOTO** pour chaque annonce.
- L'interface d'administration des annonces a été améliorée.
- La base de données supporte maintenant les images d'annonce.

### ✅ Base de Données

- Structure saine et propre.
- Tous les rôles sont correctement assignés dès le départ.

---

⚠️ **Si vous rencontrez encore un problème de "Dropdown vide" ou "Erreur chargement",** essayez simplement de vous déconnecter/reconnecter pour rafraîchir votre token de session avec les nouveaux rôles.
