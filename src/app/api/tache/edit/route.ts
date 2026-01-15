import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

// 📌 Mise à jour d'une tâche
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = body.id || body.id_tache;
    const { id: _id, id_tache: _id_tache, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "L'identifiant de la tâche est obligatoire." }, { status: 400 });
    }

    // Vérifier si la tâche existe
    const existingTask = await prisma.tache.findUnique({
      where: { id: Number(id) },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Tâche non trouvée." }, { status: 404 });
    }

    // Mise à jour de la tâche : extraction propre des champs pour éviter les objets de relation
    const {
      libelle,
      niveau,
      priorite,
      id_user,
      id_projet,
      departementId,
      echeance,
      datedebut,
      status,
    } = body;

    const data: any = {};
    if (libelle !== undefined) data.libelle = libelle;
    if (niveau !== undefined) data.niveau = Number(niveau);
    if (priorite !== undefined) data.priorite = Number(priorite);
    if (id_user !== undefined) data.id_user = Number(id_user);
    if (id_projet !== undefined) data.id_projet = Number(id_projet);
    if (departementId !== undefined) data.departementId = Number(departementId);
    if (echeance !== undefined) data.echeance = Number(echeance);
    if (datedebut !== undefined) data.datedebut = new Date(datedebut);
    if (status !== undefined) data.status = status;

    const updatedTask = await prisma.tache.update({
      where: { id: Number(id) },
      data,
    });

    return NextResponse.json({ message: "Tâche mise à jour avec succès.", data: updatedTask }, { status: 200 });
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour de la tâche:", error);
    return NextResponse.json({ error: "Erreur serveur", message: error.message }, { status: 500 });
  }
}
