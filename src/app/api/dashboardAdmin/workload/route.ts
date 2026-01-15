import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Lundi
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 5); // Vendredi

    // Récupérer toutes les tâches de la semaine en cours
    const tasks = await prisma.tache.findMany({
      where: {
        datedebut: {
          gte: startOfWeek,
          lt: endOfWeek,
        },
      },
    });

    // Initialiser un tableau pour stocker le nombre de tâches par jour
    const weekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
    const taskSummary = weekDays.map(day => ({
      day,
      tasks: 0,
      completed: 0,
    }));

    // Compter les tâches et les tâches terminées
    tasks.forEach(task => {
      const taskDay = task.datedebut.toLocaleString('fr-FR', { weekday: 'long' });

      const daySummary = taskSummary.find(summary => summary.day.toLowerCase() === taskDay.toLowerCase());
      if (daySummary) {
        daySummary.tasks += 1;
        if (task.status === 'done') {
          daySummary.completed += 1;
        }
      }
    });

    return NextResponse.json({ workloadEvolution: taskSummary });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Une erreur inconnue s'est produite." }, { status: 500 });
  }
}
