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

  // Hash du mot de passe UNIQUE pour tout le monde : Eco@2025
  const hashedPassword = await bcrypt.hash('Eco@2025', 10);

  // 1. COMPTES VIP (Scénario Client)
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
      password: hashedPassword,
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
      password: hashedPassword,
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
      password: hashedPassword,
      role: 'employee',
      status: 'active',
    },
  });

  // 2. COMPTES PAR DÉFAUT (Standards)
  const employees = await Promise.all([
    prisma.user.create({
      data: {
        matricule: 'ADM001',
        nom_complet: 'Admin System',
        nationality: 'Française',
        genre: 'M',
        tel: '+33612345678',
        mail: 'admin@planning.com',
        adresse: 'Paris',
        departementId: departements[0].id,
        poste: 'Admin Sys',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      },
    }),
    prisma.user.create({
      data: {
        matricule: 'EMP001',
        nom_complet: 'Marie Dupont',
        nationality: 'Française',
        genre: 'F',
        tel: '+33645678901',
        mail: 'marie.dupont@planning.com',
        adresse: 'Paris',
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
        adresse: 'Toulouse',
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
        adresse: 'Bordeaux',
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
        adresse: 'Nantes',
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
        adresse: 'Lille',
        departementId: departements[2].id,
        poste: 'Responsable Marketing',
        password: hashedPassword,
        role: 'employee',
        status: 'active',
      },
    }),
  ]);

  console.log(`✅ ${employees.length + 3} utilisateurs créés (3 VIP + ${employees.length} Standards)`);

  // Créer des projets
  const projets = await Promise.all([
    prisma.projet.create({
      data: {
        name: 'Refonte Site Web',
        typeId: typeProjets[0].id,
        departementId: departements[0].id,
        partenaire: 'Client A',
        echeance: 90,
        chefId: teamHeadVip.id,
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
        chefId: teamHeadVip.id,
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
        chefId: teamHeadVip.id,
        status: 'pending',
      },
    }),
  ]);

  console.log(`✅ ${projets.length} projets créés`);

  // Créer des tâches
  // Utilisons les comptes créés
  const taches = await Promise.all([
    prisma.tache.create({
      data: {
        libelle: 'Analyse des besoins',
        niveau: 1,
        priorite: 3,
        id_user: employees[1].id, // Marie Dupont
        id_projet: projets[0].id,
        departementId: departements[0].id,
        echeance: 7,
        datedebut: new Date('2026-01-01'),
        status: 'done',
      },
    }),
    prisma.tache.create({
      data: {
        libelle: 'Tâche pour Agent VIP',
        niveau: 1,
        priorite: 3,
        id_user: agentVip.id,
        id_projet: projets[0].id,
        departementId: departements[0].id,
        echeance: 5,
        datedebut: new Date('2026-01-22'),
        status: 'in progress',
      },
    }),
  ]);

  console.log(`✅ ${taches.length} tâches créées`);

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
