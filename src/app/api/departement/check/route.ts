import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { titre } = body;

    if (!titre) {
      return NextResponse.json({ error: "Le champ 'titre' est obligatoire." }, { status: 400 });
    }

    // Vérifier l'existence du département en fonction du 'titre'
    const departement = await prisma.departement.findFirst({
      where: { titre },
    });

    if (!departement) {
      return NextResponse.json({ exists: false }, { status: 404 });
    }

    return NextResponse.json({ exists: true, data: departement }, { status: 200 });
  } catch (error: unknown) {
    console.error("Erreur serveur :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
