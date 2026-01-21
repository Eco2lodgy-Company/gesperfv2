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

  // Hash du mot de passe par défaut
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Créer les utilisateurs
  const admin = await prisma.user.create({
    data: {
      matricule: 'ADM001',
      nom_complet: 'Admin Principal',
      nationality: 'Française',
      genre: 'M',
      tel: '+33612345678',
      mail: 'admin@planning.com',
      adresse: '1 Rue de la Paix, Paris',
      departementId: departements[0].id,
      poste: 'Administrateur Système',
      password: hashedPassword,
      role: 'admin',
      status: 'active',
    },
  });

  const teamHead1 = await prisma.user.create({
    data: {
      matricule: 'TH001',
      nom_complet: 'Sophie Martin',
      nationality: 'Française',
      genre: 'F',
      tel: '+33623456789',
      mail: 'sophie.martin@planning.com',
      adresse: '15 Avenue des Champs, Lyon',
      departementId: departements[0].id,
      poste: 'Chef de Projet Dev',
      password: hashedPassword,
      role: 'teamHead',
      status: 'active',
    },
  });

  const teamHead2 = await prisma.user.create({
    data: {
      matricule: 'TH002',
      nom_complet: 'Pierre Dubois',
      nationality: 'Française',
      genre: 'M',
      tel: '+33634567890',
      mail: 'pierre.dubois@planning.com',
      adresse: '8 Rue du Commerce, Marseille',
      departementId: departements[1].id,
      poste: 'Chef de Projet Design',
      password: hashedPassword,
      role: 'teamHead',
      status: 'active',
    },
  });

  const employees = await Promise.all([
    prisma.user.create({
      data: {
        matricule: 'EMP001',
        nom_complet: 'Marie Dupont',
        nationality: 'Française',
        genre: 'F',
        tel: '+33645678901',
        mail: 'marie.dupont@planning.com',
        adresse: '23 Boulevard Saint-Michel, Paris',
        departementId: departements[0].id,
        poste: 'Développeur Full-Stack',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
    prisma.user.create({
      data: {
        matricule: 'EMP002',
        nom_complet: 'Jean Lefebvre',
        nationality: 'Française',
        genre: 'M',
        tel: '+33656789012',
        mail: 'jean.lefebvre@planning.com',
        adresse: '45 Rue de la République, Toulouse',
        departementId: departements[0].id,
        poste: 'Développeur Frontend',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
    prisma.user.create({
      data: {
        matricule: 'EMP003',
        nom_complet: 'Claire Bernard',
        nationality: 'Française',
        genre: 'F',
        tel: '+33667890123',
        mail: 'claire.bernard@planning.com',
        adresse: '12 Place de la Liberté, Bordeaux',
        departementId: departements[1].id,
        poste: 'Designer UX/UI',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
    prisma.user.create({
      data: {
        matricule: 'EMP004',
        nom_complet: 'Thomas Petit',
        nationality: 'Française',
        genre: 'M',
        tel: '+33678901234',
        mail: 'thomas.petit@planning.com',
        adresse: '7 Avenue Victor Hugo, Nantes',
        departementId: departements[0].id,
        poste: 'Développeur Backend',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
    prisma.user.create({
      data: {
        matricule: 'EMP005',
        nom_complet: 'Emma Rousseau',
        nationality: 'Française',
        genre: 'F',
        tel: '+33689012345',
        mail: 'emma.rousseau@planning.com',
        adresse: '34 Rue Nationale, Lille',
        departementId: departements[2].id,
        poste: 'Responsable Marketing',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
  ]);

  // Hash du mot de passe 'Eco@2025' pour les comptes spécifiques
  const hashedEcoPass = await bcrypt.hash('Eco@2025', 10);

  // Création des comptes spécifiques demandés
  await prisma.user.create({
    data: {
      matricule: 'ADM_SPEC',
      nom_complet: 'Admin Spécifique',
      nationality: 'Française',
      genre: 'M',
      tel: '+33600000001',
      mail: 'admin@gmail.com',
      adresse: 'Siège Social',
      departementId: departements[0].id,
      poste: 'Administrateur',
      password: hashedEcoPass,
      role: 'admin',
      status: 'active',
    },
  });

  const specificTeamHead = await prisma.user.create({
    data: {
      matricule: 'TH_SPEC',
      nom_complet: 'Chef Équipe Spécifique',
      nationality: 'Française',
      genre: 'F',
      tel: '+33600000002',
      mail: 'teamhead@gmail.com',
      adresse: 'Bureau Chef',
      departementId: departements[0].id,
      poste: 'Team Head',
      password: hashedEcoPass,
      role: 'TeamHead',
      status: 'active',
    },
  });

  const specificAgent = await prisma.user.create({
    data: {
      matricule: 'AGT_SPEC',
      nom_complet: 'Agent Spécifique',
      nationality: 'Française',
      genre: 'M',
      tel: '+33600000003',
      mail: 'agent@gmail.com',
      adresse: 'Bureau Agent',
      departementId: departements[0].id,
      poste: 'Agent',
      password: hashedEcoPass,
      role: 'employee',
      status: 'active',
    },
  });

  console.log(`✅ ${employees.length + 3 + 3} utilisateurs créés (dont les 3 comptes spécifiques)`);

  // Créer des projets
  const projets = await Promise.all([
    prisma.projet.create({
      data: {
        name: 'Refonte Site Web',
        typeId: typeProjets[0].id,
        departementId: departements[0].id,
        partenaire: 'Client A',
        echeance: 90,
        chefId: teamHead1.id,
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
        chefId: teamHead1.id,
        status: 'in progress',
      },
    }),
    prisma.projet.create({
      data: {
        name: 'Redesign Interface Admin',
        typeId: typeProjets[0].id,
        departementId: departements[1].id,
        partenaire: 'Interne',
        echeance: 60,
        chefId: teamHead2.id,
        status: 'pending',
      },
    }),
    prisma.projet.create({
      data: {
        name: 'Campagne Marketing Q1',
        typeId: typeProjets[0].id,
        departementId: departements[2].id,
        partenaire: 'Client C',
        echeance: 45,
        chefId: teamHead1.id,
        status: 'done',
      },
    }),
  ]);

  console.log(`✅ ${projets.length} projets créés`);

  // Créer des tâches
  const taches = await Promise.all([
    // Tâches pour Refonte Site Web
    prisma.tache.create({
      data: {
        libelle: 'Analyse des besoins',
        niveau: 1,
        priorite: 3,
        id_user: employees[0].id,
        id_projet: projets[0].id,
        departementId: departements[0].id,
        echeance: 7,
        datedebut: new Date('2026-01-01'),
        status: 'done',
      },
    }),
    prisma.tache.create({
      data: {
        libelle: 'Maquettes UI/UX',
        niveau: 2,
        priorite: 3,
        id_user: employees[2].id,
        id_projet: projets[0].id,
        departementId: departements[1].id,
        echeance: 14,
        datedebut: new Date('2026-01-08'),
        status: 'in progress',
      },
    }),
    prisma.tache.create({
      data: {
        libelle: 'Développement Frontend',
        niveau: 2,
        priorite: 2,
        id_user: employees[1].id,
        id_projet: projets[0].id,
        departementId: departements[0].id,
        echeance: 30,
        datedebut: new Date('2026-01-15'),
        status: 'pending',
      },
    }),
    // Tâches pour App Mobile
    prisma.tache.create({
      data: {
        libelle: 'Setup projet React Native',
        niveau: 1,
        priorite: 3,
        id_user: employees[0].id,
        id_projet: projets[1].id,
        departementId: departements[0].id,
        echeance: 3,
        datedebut: new Date('2026-01-05'),
        status: 'done',
      },
    }),
    prisma.tache.create({
      data: {
        libelle: 'Intégration API Backend',
        niveau: 3,
        priorite: 3,
        id_user: employees[3].id,
        id_projet: projets[1].id,
        departementId: departements[0].id,
        echeance: 21,
        datedebut: new Date('2026-01-10'),
        status: 'in progress',
      },
    }),
    // Tâches pour Redesign
    prisma.tache.create({
      data: {
        libelle: 'Audit UX actuel',
        niveau: 1,
        priorite: 2,
        id_user: employees[2].id,
        id_projet: projets[2].id,
        departementId: departements[1].id,
        echeance: 7,
        datedebut: new Date('2026-01-12'),
        status: 'pending',
      },
    }),
  ]);

  console.log(`✅ ${taches.length} tâches créées`);

  // Créer des absences
  const absences = await Promise.all([
    prisma.absence.create({
      data: {
        id_user: employees[0].id,
        date_absence: new Date('2026-01-20'),
        motif: 'Congé maladie',
      },
    }),
    prisma.absence.create({
      data: {
        id_user: employees[1].id,
        date_absence: new Date('2026-01-25'),
        motif: 'Rendez-vous médical',
      },
    }),
  ]);

  console.log(`✅ ${absences.length} absences créées`);

  // Créer des permissions
  const permissions = await Promise.all([
    prisma.permission.create({
      data: {
        id_user: employees[2].id,
        datedebut: new Date('2026-02-01'),
        datefin: new Date('2026-02-07'),
        motif: 'Congés annuels',
        status: 'approved',
        type: 'vacation',
      },
    }),
    prisma.permission.create({
      data: {
        id_user: employees[3].id,
        datedebut: new Date('2026-01-30'),
        datefin: new Date('2026-01-30'),
        motif: 'Formation',
        status: 'pending',
        type: 'training',
      },
    }),
  ]);

  console.log(`✅ ${permissions.length} permissions créées`);

  // Créer des retards
  const retards = await Promise.all([
    prisma.retard.create({
      data: {
        id_user: employees[1].id,
        date_retard: new Date('2026-01-15'),
        motif: 'Transport en commun',
        temps: 30,
      },
    }),
  ]);

  console.log(`✅ ${retards.length} retards créés`);

  // Créer des rapports
  const rapports = await Promise.all([
    prisma.rapport.create({
      data: {
        userId: employees[0].id,
        content: 'Avancement du projet Refonte Site Web',
        taches: 'Analyse des besoins terminée, maquettes en cours',
        blockage: 'Attente validation client',
        solution: 'Relance prévue demain',
        temps: true,
        date: new Date('2026-01-10'),
      },
    }),
    prisma.rapport.create({
      data: {
        userId: employees[3].id,
        content: 'Développement API Backend',
        taches: 'Endpoints users et projets créés',
        blockage: 'Aucun',
        solution: 'N/A',
        temps: true,
        date: new Date('2026-01-12'),
      },
    }),
  ]);

  console.log(`✅ ${rapports.length} rapports créés`);

  // Créer des logs de connexion
  const logs = await Promise.all([
    prisma.log.create({
      data: {
        userId: admin.id,
        loginAt: new Date('2026-01-08T08:00:00'),
        logoutAt: new Date('2026-01-08T17:00:00'),
      },
    }),
    prisma.log.create({
      data: {
        userId: teamHead1.id,
        loginAt: new Date('2026-01-08T09:00:00'),
      },
    }),
  ]);

  console.log(`✅ ${logs.length} logs de connexion créés`);

  console.log('\n🎉 Seed terminé avec succès !');
  console.log('\n📊 Résumé :');
  console.log(`   - ${departements.length} départements`);
  console.log(`   - ${typeProjets.length} types de projets`);
  console.log(`   - ${employees.length + 3} utilisateurs`);
  console.log(`   - ${projets.length} projets`);
  console.log(`   - ${taches.length} tâches`);
  console.log(`   - ${absences.length} absences`);
  console.log(`   - ${permissions.length} permissions`);
  console.log(`   - ${retards.length} retards`);
  console.log(`   - ${rapports.length} rapports`);
  console.log(`   - ${logs.length} logs`);
  console.log('\n🔑 Identifiants de test :');
  console.log('   Admin: admin@planning.com / password123');
  console.log('   Team Head: sophie.martin@planning.com / password123');
  console.log('   Employee: marie.dupont@planning.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
