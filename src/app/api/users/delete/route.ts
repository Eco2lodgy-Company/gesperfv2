import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/app/utils/auth';
import prisma from '@/lib/prisma';

export async function DELETE(req: NextRequest) {
  try {
    // 1. Vérifier l'authentification Admin ou Resp
    const authResult = await requireAuth(req, ['admin', 'resp']);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const body = await req.json();
    const { id_user } = body;

    if (!id_user) {
      return NextResponse.json({ message: "Le champ 'id_user' est obligatoire." }, { status: 400 });
    }

    const userIdNum = Number(id_user);

    // 2. Nettoyage des relations avant suppression (SQLite contraintes)
    // On utilise une transaction pour tout faire proprement
    await prisma.$transaction(async (tx) => {
      // a. Trouver les projets dont l'utilisateur est chef
      const userProjects = await tx.projet.findMany({
        where: { chefId: userIdNum },
        select: { id: true }
      });
      const projectIds = userProjects.map(p => p.id);

      // b. Supprimer les tâches liées à ces projets (pour éviter P2003 sur Tache.id_projet)
      if (projectIds.length > 0) {
        await tx.tache.deleteMany({
          where: { id_projet: { in: projectIds } }
        });
      }

      // c. Supprimer les projets menés par l'utilisateur
      await tx.projet.deleteMany({ where: { chefId: userIdNum } });

      // d. Supprimer les autres entités liées directement à l'ID utilisateur
      await tx.absence.deleteMany({ where: { id_user: userIdNum } });
      await tx.permission.deleteMany({ where: { id_user: userIdNum } });
      await tx.retard.deleteMany({ where: { id_user: userIdNum } });
      await tx.rapport.deleteMany({ where: { userId: userIdNum } });
      await tx.log.deleteMany({ where: { userId: userIdNum } });
      await tx.tache.deleteMany({ where: { id_user: userIdNum } });

      // e. Enfin, supprimer l'utilisateur
      await tx.user.delete({ where: { id: userIdNum } });
    });

    return NextResponse.json(
      { message: 'Utilisateur supprimé avec succès' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Erreur lors de la suppression de l'utilisateur:", error);

    // Message spécifique pour les contraintes de clé étrangère (P2003)
    if (error.code === 'P2003') {
      return NextResponse.json({
        message: "Impossible de supprimer cet utilisateur car il est responsable de projets ou d'autres entités liées. Veuillez réassigner ses responsabilités d'abord."
      }, { status: 400 });
    }

    return NextResponse.json({
      message: error.message || "Une erreur serveur est survenue lors de la suppression."
    }, { status: 500 });
  }
}
