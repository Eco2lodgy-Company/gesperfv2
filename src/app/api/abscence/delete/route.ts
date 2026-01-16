import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 🔹 Supprimer une absence
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { id_absence } = body;

    if (!id_absence) {
      return NextResponse.json(
        { error: "Le champ 'id_absence' est obligatoire." },
        { status: 400 }
      );
    }

    await prisma.absence.delete({
      where: { id: id_absence },
    });

    return NextResponse.json({ message: "Absence supprimée avec succès" }, { status: 200 });
  } catch (error) {
    console.error("Erreur serveur :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
