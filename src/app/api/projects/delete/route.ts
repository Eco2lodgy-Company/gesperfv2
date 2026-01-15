import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 🔹 Supprimer un projet
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { id_projet } = body;

    if (!id_projet) {
      return NextResponse.json({ error: "Le champ 'id_projet' est obligatoire." }, { status: 400 });
    }

    // Utilisation d'une transaction pour garantir l'intégrité
    await prisma.$transaction(async (tx) => {
      // 1. Supprimer les tâches liées au projet
      await tx.tache.deleteMany({
        where: { id_projet: Number(id_projet) },
      });

      // 2. Supprimer le projet
      await tx.projet.delete({
        where: { id: Number(id_projet) },
      });
    });

    return NextResponse.json({ message: 'Projet supprimé avec succès' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
