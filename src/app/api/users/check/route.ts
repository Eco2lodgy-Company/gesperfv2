import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); // Assure-toi que ce fichier existe

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_user } = body;

    if (!id_user) {
      return NextResponse.json(
        { error: "Le champ 'id_user' est obligatoire." },
        { status: 400 }
      );
    }

    // Vérifier l'existence de l'utilisateur avec Prisma
    const user = await prisma.user.findUnique({
      where: { id: id_user }, // Assurez-vous que 'id' est bien la colonne correspondante dans votre modèle
      select: { id_user: true }, // Sélectionne uniquement 'id_user'
    });

    if (!user) {
      return NextResponse.json(
        { exists: false, message: "Utilisateur non trouvé." },
        { status: 404 }
      );
    }

    return NextResponse.json({ exists: true, message: "Utilisateur trouvé." }, { status: 200 });
  } catch (error) {
    console.error("Erreur serveur :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
