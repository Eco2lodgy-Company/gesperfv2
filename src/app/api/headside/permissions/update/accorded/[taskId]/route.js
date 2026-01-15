import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function PUT(req, { params }) {
  try {
    const { taskId } = params;
    const { status } = await req.json();

    if (!taskId || !status) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
    }

    // Mise à jour de la permission avec Prisma
    const updatedPermission = await prisma.permission.update({
      where: { id: Number(taskId) },
      data: { status },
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
