import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 🔹 Modifier une absence
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id_absence, ...updates } = body;

    if (!id_absence) {
      return NextResponse.json(
        { error: "Le champ 'id_absence' est obligatoire." },
        { status: 400 }
      );
    }

    const updatedAbsence = await prisma.absence.update({
      where: { id: id_absence },
      data: updates,
    });

    return NextResponse.json(updatedAbsence, { status: 200 });
  } catch (error) {
    console.error("Erreur serveur :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}