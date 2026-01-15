# ⚠️ INSTALLATION NODE.JS REQUISE

**Date:** 2026-01-08 16:45  
**Problème:** npm n'est pas reconnu  
**Cause:** Node.js n'est pas installé ou pas dans le PATH  
**Solution:** Installer Node.js

---

## 🔴 PROBLÈME DÉTECTÉ

Lors de l'exécution de `npm install`, l'erreur suivante est apparue :

```
npm : Le terme 'npm' n'est pas reconnu comme nom d'applet de commande, 
fonction, fichier de script ou programme exécutable.
```

**Cela signifie que Node.js n'est pas installé sur votre système.**

---

## ✅ SOLUTION : INSTALLER NODE.JS

### **Étape 1 : Télécharger Node.js**

1. Aller sur **[nodejs.org](https://nodejs.org)**
2. Télécharger la version **LTS** (Long Term Support)
   - Version recommandée : **20.11.0 LTS** ou supérieure
   - Fichier : `node-v20.x.x-x64.msi` (pour Windows 64-bit)

### **Étape 2 : Installer Node.js**

1. **Lancer l'installateur** téléchargé
2. Cliquer sur **"Next"**
3. Accepter les termes de la licence
4. **Laisser le chemin d'installation par défaut**
   - `C:\Program Files\nodejs\`
5. **Cocher toutes les options** :
   - ✅ Node.js runtime
   - ✅ npm package manager
   - ✅ Online documentation shortcuts
   - ✅ Add to PATH
6. **Cocher "Automatically install the necessary tools"** (optionnel mais recommandé)
7. Cliquer sur **"Install"**
8. Attendre la fin de l'installation (~2-3 minutes)
9. Cliquer sur **"Finish"**

### **Étape 3 : Redémarrer le terminal**

**IMPORTANT:** Après l'installation, vous DEVEZ redémarrer votre terminal (PowerShell/CMD).

1. **Fermer** tous les terminaux ouverts
2. **Ouvrir un nouveau terminal** (PowerShell ou CMD)

### **Étape 4 : Vérifier l'installation**

Dans le nouveau terminal, exécuter :

```bash
node --version
```

**Résultat attendu:**
```
v20.11.0  (ou supérieur)
```

Puis vérifier npm :

```bash
npm --version
```

**Résultat attendu:**
```
10.2.4  (ou supérieur)
```

**Si les deux commandes fonctionnent, Node.js est correctement installé !** ✅

---

## 🚀 APRÈS L'INSTALLATION

Une fois Node.js installé et vérifié, reprendre les étapes :

### **1. Aller dans le dossier du projet**

```bash
cd c:\Users\nawar\Documents\Pro\planning2
```

### **2. Installer les dépendances**

```bash
npm install
```

**Durée:** 2-5 minutes  
**Résultat attendu:**
```
added 500+ packages in 2m
```

### **3. Générer le client Prisma**

```bash
npm run db:generate
```

**Résultat attendu:**
```
✔ Generated Prisma Client
```

### **4. Créer la base de données**

```bash
npm run db:push
```

**Résultat attendu:**
```
🚀 Your database is now in sync with your Prisma schema.
```

### **5. Peupler la base**

```bash
npm run db:seed
```

**Résultat attendu:**
```
🎉 Seed terminé avec succès !
🔑 Identifiants de test :
   Admin: admin@planning.com / password123
```

### **6. Lancer l'application**

```bash
npm run dev
```

**Résultat attendu:**
```
▲ Next.js 14.2.23
- Local: http://localhost:3000
✓ Ready in 3.5s
```

### **7. Tester dans le navigateur**

- Ouvrir `http://localhost:3000`
- Login avec `admin@planning.com / password123`

---

## 🔍 VÉRIFICATION RAPIDE

### **Avant l'installation**

```bash
node --version
# Erreur: 'node' n'est pas reconnu ❌
```

### **Après l'installation**

```bash
node --version
# v20.11.0 ✅

npm --version
# 10.2.4 ✅
```

---

## 📋 CHECKLIST D'INSTALLATION

- [ ] Télécharger Node.js LTS depuis nodejs.org
- [ ] Lancer l'installateur
- [ ] Cocher "Add to PATH"
- [ ] Terminer l'installation
- [ ] Fermer tous les terminaux
- [ ] Ouvrir un nouveau terminal
- [ ] Vérifier `node --version`
- [ ] Vérifier `npm --version`
- [ ] Aller dans le dossier du projet
- [ ] Exécuter `npm install`
- [ ] Continuer avec les autres commandes

---

## ⚠️ PROBLÈMES COURANTS

### **Problème 1 : "node n'est toujours pas reconnu"**

**Cause:** Terminal pas redémarré ou PATH pas configuré

**Solution:**
1. Fermer **TOUS** les terminaux
2. Ouvrir un **nouveau** terminal
3. Réessayer `node --version`

Si ça ne fonctionne toujours pas :
1. Redémarrer l'ordinateur
2. Ouvrir un nouveau terminal
3. Réessayer

---

### **Problème 2 : "npm install échoue avec des erreurs"**

**Cause:** Connexion internet ou permissions

**Solution:**
```bash
# Nettoyer le cache npm
npm cache clean --force

# Réessayer
npm install
```

---

### **Problème 3 : "Installation très lente"**

**Cause:** Connexion internet lente

**Solution:**
- Patienter (peut prendre 5-10 minutes)
- Vérifier la connexion internet
- Réessayer plus tard

---

## 🎯 OBJECTIF

**Installer Node.js pour pouvoir exécuter les commandes npm et démarrer le projet.**

---

## 📞 RESSOURCES

- **Site officiel Node.js:** [nodejs.org](https://nodejs.org)
- **Documentation npm:** [docs.npmjs.com](https://docs.npmjs.com)
- **Guide d'installation Windows:** [nodejs.org/en/download/package-manager](https://nodejs.org/en/download/package-manager)

---

## ✅ PROCHAINE ÉTAPE

**Une fois Node.js installé et vérifié, reprendre le GUIDE_DEMARRAGE.md à l'Étape 2.**

---

**Créé le:** 2026-01-08 16:45  
**Statut:** ⏳ En attente de l'installation de Node.js  
**Action requise:** Installer Node.js puis redémarrer le terminal
