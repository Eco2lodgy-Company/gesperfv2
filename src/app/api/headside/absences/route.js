import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const { employe, date, raison } = await request.json();

    // Vérification des données
    if (!employe || !date || !raison) {
      return NextResponse.json(
        { message: "Tous les champs sont requis" },
        { status: 400 }
      );
    }

    console.log(employe, date, raison);
    const id_user = parseInt(employe, 10);
    const date_absence = new Date(date);
    const motif = raison;

    if (isNaN(id_user)) {
      return NextResponse.json({ message: "ID employé invalide" }, { status: 400 });
    }

    // Insertion des données dans la table "absences"
    const absence = await prisma.absence.create({
      data: {
        id_user,
        date_absence,
        motif
      },
      include: {
        user: {
          select: { nom_complet: true }
        }
      }
    });

    const formattedAbsence = {
      ...absence,
      nom_complet: absence.user.nom_complet
    };

    return NextResponse.json(formattedAbsence, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de l'ajout de l'absence :", error);

    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Erreur lors de l'ajout de l'absence" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const absences = await prisma.absence.findMany({
      include: {
        user: {
          select: {
            nom_complet: true,
            mail: true, // using mail as per schema (mapped to email in frontend usually)
            matricule: true
          }
        }
      },
      orderBy: {
        date_absence: 'desc'
      }
    });

    // Format for frontend
    const formattedAbsences = absences.map(a => ({
      ...a,
      nom_complet: a.user?.nom_complet || 'Inconnu',
      email: a.user?.mail || '',
      matricule: a.user?.matricule || ''
    }));

    return NextResponse.json(formattedAbsences, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la récupération des absences :", error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { error: "Erreur lors de la récupération des absences" },
      { status: 500 }
    );
  }
}
