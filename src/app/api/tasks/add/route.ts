import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      libelle,
      niveau,
      id_user,
      id_projet,
      echeance,
      datedebut,
      status,
      departement,
      priorite,
    } = body;

    // Validation des données obligatoires
    if (!libelle || !niveau || !echeance || !datedebut) {
      return NextResponse.json(
        { error: 'Les champs libelle, niveau, echeance, et datedebut sont obligatoires.' },
        { status: 400 }
      );
    }

    // Insérer la tâche dans la table `taches`
    const data = await prisma.tache.create({
      libelle,
      niveau,
      id_user,
      id_projet,
      echeance,
      datedebut,
      status,
      departement,
      priorite,
    });

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
