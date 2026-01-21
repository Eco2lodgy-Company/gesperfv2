import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du seed de la base de données...');

  // Nettoyer la base de données
  await prisma.log.deleteMany();
  await prisma.rapport.deleteMany();
  await prisma.tache.deleteMany();
  await prisma.projet.deleteMany();
  await prisma.typeProjet.deleteMany();
  await prisma.retard.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.absence.deleteMany();
  await prisma.user.deleteMany();
  await prisma.departement.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.announcement.deleteMany();

  console.log('✅ Base de données nettoyée');

  // Créer les réglages par défaut
  await prisma.setting.create({
    data: { key: 'loginBackgroundImage', value: '/loginpg.png' }
  });
  await prisma.setting.create({
    data: { key: 'siteName', value: 'GesPerf' }
  });

  // Créer les départements
  const departements = await Promise.all([
    prisma.departement.create({
      data: {
        titre: 'Développement',
        description: 'Équipe de développement logiciel',
      },
    }),
    prisma.departement.create({
      data: {
        titre: 'Design',
        description: 'Équipe de design et UX/UI',
      },
    }),
    prisma.departement.create({
      data: {
        titre: 'Marketing',
        description: 'Équipe marketing et communication',
      },
    }),
    prisma.departement.create({
      data: {
        titre: 'Ressources Humaines',
        description: 'Gestion des ressources humaines',
      },
    }),
  ]);

  console.log(`✅ ${departements.length} départements créés`);

  // Créer les types de projets
  const typeProjets = await Promise.all([
    prisma.typeProjet.create({ data: { type: 'Web' } }),
    prisma.typeProjet.create({ data: { type: 'Mobile' } }),
    prisma.typeProjet.create({ data: { type: 'Desktop' } }),
    prisma.typeProjet.create({ data: { type: 'Infrastructure' } }),
  ]);

  console.log(`✅ ${typeProjets.length} types de projets créés`);

  // =========================================================================
  // MOTS DE PASSE
  // =========================================================================
  const passwordEco = await bcrypt.hash('Eco@2025', 10);
  const passwordStandard = await bcrypt.hash('password123', 10);

  // =========================================================================
  // 1. COMPTES VIP (Accès direct Admin/TeamHead/Agent) - MDP : Eco@2025
  // =========================================================================
  const adminVip = await prisma.user.create({
    data: {
      matricule: 'ADM_VIP',
      nom_complet: 'Admin Principal',
      nationality: 'Française',
      genre: 'M',
      tel: '+33600000001',
      mail: 'admin@gmail.com',
      adresse: 'Siège Social',
      departementId: departements[0].id,
      poste: 'Administrateur',
      password: passwordEco,
      role: 'admin',
      status: 'active',
    },
  });

  const teamHeadVip = await prisma.user.create({
    data: {
      matricule: 'TH_VIP',
      nom_complet: 'Chef Equipe',
      nationality: 'Française',
      genre: 'F',
      tel: '+33600000002',
      mail: 'teamhead@gmail.com',
      adresse: 'Bureau Chef',
      departementId: departements[0].id,
      poste: 'Team Head',
      password: passwordEco,
      role: 'TeamHead',
      status: 'active',
    },
  });

  const agentVip = await prisma.user.create({
    data: {
      matricule: 'AGT_VIP',
      nom_complet: 'Agent 001',
      nationality: 'Française',
      genre: 'M',
      tel: '+33600000003',
      mail: 'agent@gmail.com',
      adresse: 'Terrain',
      departementId: departements[0].id,
      poste: 'Agent',
      password: passwordEco,
      role: 'employee',
      status: 'active',
    },
  });

  // =========================================================================
  // 2. COMPTES LISTE UTILISATEUR (Standards) - MDP : password123
  // =========================================================================

  // ADM001 - Admin Principal
  await prisma.user.create({
    data: {
      matricule: 'ADM001',
      nom_complet: 'Admin Principal',
      nationality: 'Française',
      genre: 'M',
      tel: '+33612345678',
      mail: 'admin@planning.com',
      adresse: 'Paris',
      departementId: departements[0].id, // Développement
      poste: 'Administrateur Système',
      password: passwordStandard,
      role: 'admin',
      status: 'active',
    },
  });

  // TH001 - Sophie Martin
  const sophie = await prisma.user.create({
    data: {
      matricule: 'TH001',
      nom_complet: 'Sophie Martin',
      nationality: 'Française',
      genre: 'F',
      tel: '+33623456789',
      mail: 'sophie.martin@planning.com',
      adresse: 'Lyon',
      departementId: departements[0].id, // Développement
      poste: 'Chef de Projet Dev',
      password: passwordStandard,
      role: 'TeamHead', // Fonctionnel pour Chef de Projet
      status: 'active',
    },
  });

  // TH002 - Pierre Dubois
  await prisma.user.create({
    data: {
      matricule: 'TH002',
      nom_complet: 'Pierre Dubois',
      nationality: 'Française',
      genre: 'M',
      tel: '+33634567890',
      mail: 'pierre.dubois@planning.com',
      adresse: 'Marseille',
      departementId: departements[1].id, // Design
      poste: 'Chef de Projet Design',
      password: passwordStandard,
      role: 'TeamHead', // Fonctionnel pour Chef de Projet
      status: 'active',
    },
  });

  // EMP001 - Marie Dupont
  const marie = await prisma.user.create({
    data: {
      matricule: 'EMP001',
      nom_complet: 'Marie Dupont',
      nationality: 'Française',
      genre: 'F',
      tel: '+33645678901',
      mail: 'marie.dupont@planning.com',
      adresse: 'Paris',
      departementId: departements[0].id, // Développement
      poste: 'Développeur Full-Stack',
      password: passwordStandard,
      role: 'employee',
      status: 'active',
    },
  });

  // EMP004 - Thomas Petit
  await prisma.user.create({
    data: {
      matricule: 'EMP004',
      nom_complet: 'Thomas Petit',
      nationality: 'Française',
      genre: 'M',
      tel: '+33678901234',
      mail: 'thomas.petit@planning.com',
      adresse: 'Nantes',
      departementId: departements[0].id, // Développement
      poste: 'Développeur Backend',
      password: passwordStandard,
      role: 'employee',
      status: 'active',
    },
  });

  // EMP005 - Emma Rousseau (Marketing)
  await prisma.user.create({
    data: {
      matricule: 'EMP005',
      nom_complet: 'Emma Rousseau',
      nationality: 'Française',
      genre: 'F',
      tel: '+33689012345',
      mail: 'emma.rousseau@planning.com',
      adresse: 'Lille',
      departementId: departements[2].id, // Marketing (index 2 dans departements)
      poste: 'Responsable Marketing',
      password: passwordStandard,
      role: 'employee',
      status: 'active',
    },
  });

  // EMP002 - Jean Lefebvre
  await prisma.user.create({
    data: {
      matricule: 'EMP002',
      nom_complet: 'Jean Lefebvre',
      nationality: 'Française',
      genre: 'M',
      tel: '+33656789012',
      mail: 'jean.lefebvre@planning.com',
      adresse: 'Toulouse',
      departementId: departements[0].id, // Développement
      poste: 'Développeur Frontend',
      password: passwordStandard,
      role: 'employee',
      status: 'active',
    },
  });

  // EMP003 - Claire Bernard (Design)
  await prisma.user.create({
    data: {
      matricule: 'EMP003',
      nom_complet: 'Claire Bernard',
      nationality: 'Française',
      genre: 'F',
      tel: '+33667890123',
      mail: 'claire.bernard@planning.com',
      adresse: 'Bordeaux',
      departementId: departements[1].id, // Design (index 1)
      poste: 'Designer UX/UI',
      password: passwordStandard,
      role: 'employee',
      status: 'active',
    },
  });

  console.log('✅ Tous les utilisateurs standards ont été créés.');

  // =========================================================================
  // DONNÉES DE DÉMO (Projets, Tâches)
  // =========================================================================
  const projets = await Promise.all([
    prisma.projet.create({
      data: {
        name: 'Refonte Site Web',
        typeId: typeProjets[0].id,
        departementId: departements[0].id,
        partenaire: 'Client A',
        echeance: 90,
        chefId: sophie.id, // Sophie Martin
        status: 'in progress',
      },
    }),
    prisma.projet.create({
      data: {
        name: 'Application Mobile E-commerce',
        typeId: typeProjets[1].id,
        departementId: departements[0].id,
        partenaire: 'Client B',
        echeance: 120,
        chefId: sophie.id,
        status: 'in progress',
      },
    }),
  ]);

  await Promise.all([
    prisma.tache.create({
      data: {
        libelle: 'Maquette Homepage',
        niveau: 1,
        priorite: 3,
        id_user: marie.id, // Marie Dupont
        id_projet: projets[0].id,
        departementId: departements[0].id,
        echeance: 7,
        datedebut: new Date(),
        status: 'pending',
      },
    }),
    prisma.tache.create({
      data: {
        libelle: 'API Login',
        niveau: 2,
        priorite: 3,
        id_user: marie.id,
        id_projet: projets[1].id,
        departementId: departements[0].id,
        echeance: 5,
        datedebut: new Date(),
        status: 'in progress',
      },
    }),
  ]);

  console.log('\n🎉 Seed terminé avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
