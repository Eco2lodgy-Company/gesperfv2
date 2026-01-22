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
    const userId = Number(id_user);
    const projectId = Number(id_projet);
    const deptId = Number(departement);

    if (isNaN(userId) || isNaN(projectId) || isNaN(deptId) || projectId === 0) {
      return NextResponse.json(
        { error: 'Les identifiants utilisateur, projet et département sont obligatoires et doivent être valides' },
        { status: 400 }
      );
    }

    // 📌 Insérer les données dans la base
    const newTache = await prisma.tache.create({
      data: {
        libelle,
        niveau: Number(niveau),
        id_user: userId,
        id_projet: projectId,
        priorite: Number(priorite),
        departementId: deptId,
        echeance: Number(echeance),
        datedebut: new Date(datedebut),
        status: status ?? 'En cours',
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
