import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "Le champ 'id' est obligatoire." }, { status: 400 });
    }

    const deletedDepartement = await prisma.departement.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Département supprimé avec succès.", data: deletedDepartement }, { status: 200 });
  } catch (error: unknown) {
    console.error("Erreur serveur :", error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
