import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

// 📌 Supprimer une tâche par ID
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const id = body.id || body.id_tache;

    if (!id) {
      return NextResponse.json({ error: "L'identifiant de la tâche est obligatoire." }, { status: 400 });
    }

    // Vérifier si la tâche existe
    const existingTask = await prisma.tache.findUnique({
      where: { id: Number(id) },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Tâche non trouvée ou déjà supprimée." }, { status: 404 });
    }

    // Suppression de la tâche
    const deletedTask = await prisma.tache.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Tâche supprimée avec succès.", data: deletedTask }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la suppression de la tâche:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
