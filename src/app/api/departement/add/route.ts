import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { titre } = body;

    if (!titre) {
      return NextResponse.json({ error: "Le champ 'titre' est obligatoire." }, { status: 400 });
    }

    const departement = await prisma.departement.create({
      data: { titre },
    });

    return NextResponse.json(departement, { status: 201 });
  } catch (error: unknown) {
    console.error("Erreur serveur :", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
