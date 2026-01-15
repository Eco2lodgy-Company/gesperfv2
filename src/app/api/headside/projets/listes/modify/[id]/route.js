import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const { newStatus } = await req.json();

    if (!id || newStatus === undefined) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 });
    }

    // ⚡ Mise à jour du projet avec Prisma
    const updatedProject = await prisma.projet.update({
      where: { id: Number(id) },
      data: { status: newStatus },
    });

    return NextResponse.json({ success: true, updatedProject }, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: 'Erreur serveur inconnue' }, { status: 500 });
  }
}
