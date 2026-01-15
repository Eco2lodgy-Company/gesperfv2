import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id_type = searchParams.get('id');

    if (!id_type) {
      return NextResponse.json({ error: "Le champ 'id_type' est obligatoire." }, { status: 400 });
    }

    // Suppression en cascade profonde via transaction
    await prisma.$transaction(async (tx) => {
      // 1. Trouver les IDs des projets liés à ce type
      const projetsLies = await tx.projet.findMany({
        where: { typeId: parseInt(id_type) },
        select: { id: true }
      });

      const idsProjets = projetsLies.map(p => p.id);

      if (idsProjets.length > 0) {
        // 2. Supprimer les tâches de ces projets
        await tx.tache.deleteMany({
          where: { id_projet: { in: idsProjets } }
        });

        // 3. Supprimer les projets
        await tx.projet.deleteMany({
          where: { id: { in: idsProjets } }
        });
      }

      // 4. Supprimer le type
      await tx.typeProjet.delete({
        where: { id: parseInt(id_type) },
      });
    });

    return NextResponse.json({ message: "Type et dépendances supprimés" }, { status: 200 });
  } catch (error: any) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
