import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const { user_name, date, temps, taches, blockage, solution, created_at } = await request.json(); // Directly destructure from request body


    // Vérification des données obligatoires
    const userId = Number(user_name);
    if (!userId || !date || !taches) {
      return NextResponse.json(
        { message: "Les champs 'userId', 'date' et 'taches' sont obligatoires." },
        { status: 400 }
      );
    }

    // Insertion dans la base de données avec Prisma
    const newRapport = await prisma.rapport.create({
      data: {
        userId,
        date: new Date(date), // S'assurer que la date est bien formatée
        temps: Boolean(temps),
        taches,
        blockage: blockage ?? '',
        solution: solution ?? '',
        createdAt: created_at,
      },
    });

    return NextResponse.json({ success: true, data: newRapport }, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de l'ajout du rapport:", error);
    return NextResponse.json(
      { message: "Erreur serveur lors de l'ajout du rapport" },
      { status: 500 }
    );
  }
}
