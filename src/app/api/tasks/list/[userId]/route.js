import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId); // Assure-toi que userId est bien un entier

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    // Récupérer l'ID du département de l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { departementId: true },
    });

    if (!user || !user.departementId) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé ou sans département' },
        { status: 404 }
      );
    }

    // Récupérer toutes les tâches du département
    const taches = await prisma.tache.findMany({
      where: { departementId: user.departementId },
      include: {
        user: { select: { nom_complet: true } }, // Récupère le nom de l'utilisateur
        projet: { select: { name: true } }, // Récupère le nom du projet
        departement: { select: { titre: true } }, // Récupère le nom du département
      },
      orderBy: { datedebut: 'desc' },
    });

    // Map les données pour correspondre aux champs attendus par le frontend
    const formattedTaches = taches.map(tache => ({
      ...tache,
      nom_utilisateur: tache.user?.nom_complet || 'Non assigné',
      nom_projet: tache.projet?.name || 'Sans projet',
      nom_departement: tache.departement?.titre || 'Sans département',
    }));

    return NextResponse.json(formattedTaches, { status: 200 });
  } catch (err) {
    console.error('Erreur Prisma:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
