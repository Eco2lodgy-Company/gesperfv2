import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); // Assure-toi que ce fichier existe

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Récupérer le count des utilisateurs
    const totalUsers = await prisma.user.count(); // Utiliser Prisma pour compter les utilisateurs

    return NextResponse.json({ totalUsers }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la récupération du count des utilisateurs:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
