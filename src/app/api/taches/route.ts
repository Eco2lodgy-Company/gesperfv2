import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const tasks = await prisma.tache.findMany({
      include: {
        user: {
          select: {
            id: true,
            nom_complet: true,
            departementId: true,
          },
        },
        projet: {
          select: {
            id: true,
            name: true,
          },
        },
        departement: {
          select: {
            id: true,
            titre: true,
          },
        },
      },
      orderBy: {
        datedebut: 'desc',
      },
    });

    // Map les données pour correspondre aux champs attendus par le frontend
    const formattedTasks = tasks.map(task => ({
      ...task,
      id_tache: task.id,
      id_user: task.id_user,
      nom_utilisateur: task.user?.nom_complet || 'Non assigné',
      nom_projet: task.projet?.name || 'Sans projet',
      nom_departement: task.departement?.titre || 'Sans département',
      departementId: task.departementId,
    }));

    return NextResponse.json({
      success: true,
      data: formattedTasks,
    });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des tâches:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la récupération des tâches', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { libelle, niveau, id_user, id_projet, departement, echeance, datedebut, status, motif } = body;

    const newTask = await prisma.tache.create({
      data: {
        libelle,
        niveau,
        id_user,
        id_projet,
        departement,
        echeance: new Date(echeance),
        datedebut: new Date(datedebut),
        status,
        motif,
      },
    });

    return NextResponse.json({
      success: true,
      data: newTask,
    });
  } catch (error: any) {
    console.error('Erreur lors de la création de la tâche:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la création de la tâche', error: error.message },
      { status: 500 }
    );
  }
}
