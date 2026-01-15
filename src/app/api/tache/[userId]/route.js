import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req, { params }) {
  const userId = parseInt(params.userId, 10); // Assurez-vous que userId est un entier

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    // Requête Prisma pour récupérer les données des tâches
    const tasks = await prisma.tache.findMany({
      where: {
        id_user: userId, // Filtrer par utilisateur
      },
      select: {
        id: true,
        libelle: true,
        niveau: true,
        id_user: true,
        id_projet: true,
        departement: {
          select: {
            titre: true, // Récupération du titre du département
          },
        },
        echeance: true,
        datedebut: true,
        datefin: true,
        status: true,
      },
    });

    // Transformer les données pour correspondre à la structure demandée
    const formattedTasks = tasks.map((task) => ({
      id: task.id,
      libelle: task.libelle,
      niveau: task.niveau,
      id_user: task.id_user,
      id_projet: task.id_projet,
      departement: task.departement?.titre || null, // Récupérer le titre ou null
      echeance: task.echeance, // Prisma retourne un DateTime (JavaScript `Date`)
      datedebut: task.datedebut ? task.datedebut.toISOString().split('T')[0] : null,
      datefin: task.datefin ? task.datefin.toISOString().split('T')[0] : null,
      status: task.status || null,
    }));

    return NextResponse.json(formattedTasks, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des tâches :', err);

    return NextResponse.json(
      { error: err.message || 'Erreur lors de la récupération des tâches' },
      { status: 500 }
    );
  }
}
