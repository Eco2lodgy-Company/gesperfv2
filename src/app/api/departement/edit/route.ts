import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, titre, description } = body;

    if (!id) {
      return NextResponse.json({ error: "Le champ 'id' est obligatoire." }, { status: 400 });
    }

    const updatedDepartement = await prisma.departement.update({
      where: { id },
      data: { titre, description },
    });

    return NextResponse.json(updatedDepartement, { status: 200 });
  } catch (error: unknown) {
    console.error("Erreur serveur :", error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
