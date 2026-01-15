import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function PUT(req, { params }) {
  try {
    const { taskId } = params;
    const { status, rejectMotif } = await req.json();

    if (!taskId || !status || !rejectMotif) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
    }

    console.log('taskId:', taskId);
    console.log('status:', status);
    console.log('rejectMotif:', rejectMotif);

    // Mise à jour de la permission avec Prisma
    // Note: 'motif_rejet' n'existe pas dans le schema actuel. Seul le statut est mis à jour.
    const updatedPermission = await prisma.permission.update({
      where: { id: Number(taskId) },
      data: {
        status,
        // motif_rejet: rejectMotif, // Field does not exist in schema
      },
    });

    return NextResponse.json({ message: 'Permission mise à jour', task: updatedPermission });
  } catch (error) {
    console.error('Erreur serveur :', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: 'Erreur serveur inconnue' }, { status: 500 });
  }
}
