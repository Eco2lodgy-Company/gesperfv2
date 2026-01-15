import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const tasks = await prisma.tache.findMany({
      orderBy: {
        datedebut: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      data: tasks,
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
