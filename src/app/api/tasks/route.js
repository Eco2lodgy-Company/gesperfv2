import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { libelle, niveau, id_user, id_projet, departement, echeance, datedebut, status, priorite } = await req.json();

    // Vérification des champs requis
    if (!libelle || !niveau || !echeance || !datedebut) {
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
    }

    // Insertion dans la base de données avec Prisma
    const newTache = await prisma.tache.create({
      data: {
        libelle,
        niveau,
        id_user,
        id_projet,
        departementId: departement, // Changer "departement" en "departementId" pour correspondre au modèle Prisma
        echeance: new Date(echeance), // Conversion en format Date
        datedebut: new Date(datedebut), // Conversion en format Date
        status,
        priorite,
      },
    });

    return NextResponse.json(newTache, { status: 201 });
  } catch (error) {
    console.error("Erreur Prisma:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
