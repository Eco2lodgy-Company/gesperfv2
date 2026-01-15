import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID invalide" }, { status: 400 });
    }

    const task = await prisma.tache.findUnique({
      where: { id_tache: id },
    });

    if (!task) {
      return NextResponse.json({ success: false, message: "Tâche non trouvée" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: task });
  } catch (error: any) {
    console.error("Erreur lors de la récupération de la tâche:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID invalide" }, { status: 400 });
    }

    const body = await request.json();
    console.log(`Mise à jour de la tâche ${id} avec les données:`, body);

    const updatedTask = await prisma.tache.update({
      where: { id_tache: id },
      data: body,
    });

    return NextResponse.json({ success: true, data: updatedTask });
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour de la tâche:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID invalide" }, { status: 400 });
    }

    const deletedTask = await prisma.tache.delete({
      where: { id_tache: id },
    });

    return NextResponse.json({ success: true, message: "Tâche supprimée avec succès" });
  } catch (error: any) {
    console.error("Erreur lors de la suppression de la tâche:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}
