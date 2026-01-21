import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      libelle,
      niveau,
      id_user,
      id_projet,
      priorite,
      departement,
      echeance,
      datedebut,
      status,
    } = body;

    // 📌 Validation des types pour les ID numériques
    if (isNaN(Number(id_user)) || isNaN(Number(id_projet)) || isNaN(Number(departement))) {
      return NextResponse.json(
        { error: 'Les identifiants doivent être des nombres valides' },
        { status: 400 }
      );
    }

    // 📌 Insérer les données dans la base
    const newTache = await prisma.tache.create({
      data: {
        libelle,
        niveau: Number(niveau),
        id_user: Number(id_user), // Conversion en entier
        id_projet: Number(id_projet), // Conversion en entier
        priorite: Number(priorite), // Conversion en entier
        departementId: Number(departement), // Champ optionnel
        echeance: Number(echeance), // Conversion en Date
        datedebut: new Date(datedebut), // Conversion en Date
        status: status ?? 'En cours', // Valeur par défaut
      },
    });

    // 📌 Succès : retour de la tâche créée avec mapping pour le frontend
    return NextResponse.json({
      success: true,
      data: {
        ...newTache,
        id_tache: newTache.id // Map id to id_tache for frontend compatibility
      }
    }, { status: 201 });
  } catch (error: unknown) {
    console.error('Erreur lors de l’ajout de la tâche :', error);

    let errorMessage = 'Erreur serveur';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    // 📌 Gestion des erreurs serveur
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
