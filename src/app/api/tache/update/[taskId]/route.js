import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(req, { params }) {
  try {
    const taskId = Number(params.taskId);

    if (!params.taskId || isNaN(taskId)) {
      return NextResponse.json({ error: 'ID de tâche invalide ou manquant' }, { status: 400 });
    }

    const body = await req.json();

    // Extract fields that are allowed to be updated
    const {
      libelle,
      niveau,
      id_user,
      id_projet,
      departement,
      echeance,
      datedebut,
      datefin,
      status,
      priorite
    } = body;

    // Build update data object dynamically with proper type conversions
    const updateData = {};

    if (libelle !== undefined) updateData.libelle = libelle;
    if (niveau !== undefined) updateData.niveau = Number(niveau);
    if (id_user !== undefined) updateData.id_user = Number(id_user);
    if (id_projet !== undefined) updateData.id_projet = Number(id_projet);
    if (departement !== undefined) updateData.departementId = Number(departement);
    if (echeance !== undefined) updateData.echeance = Number(echeance);
    if (datedebut !== undefined) updateData.datedebut = new Date(datedebut);
    if (datefin !== undefined) updateData.datefin = datefin ? new Date(datefin) : null;
    if (status !== undefined) updateData.status = status;
    if (priorite !== undefined) updateData.priorite = Number(priorite);

    // Si le statut devient 'done' et qu'il n'y a pas de datefin, on la définit à maintenant
    if (status === 'done' && !datefin && !updateData.datefin) {
      updateData.datefin = new Date();
    }

    // Mise à jour de la tâche avec Prisma
    const updatedTask = await prisma.tache.update({
      where: { id: taskId },
      data: updateData,
    });

    return NextResponse.json({ message: 'Tâche mise à jour', task: updatedTask });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la tâche:', error);
    console.error('Stack:', error.stack);
    return NextResponse.json({
      error: 'Erreur serveur',
      details: error.message,
      type: error.constructor.name
    }, { status: 500 });
  }
}
