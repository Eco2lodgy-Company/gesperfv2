import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: { userId: string } }
) {
    try {
        const userId = parseInt(params.userId);

        if (isNaN(userId)) {
            return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
        }

        // Get current month and year
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Fetch user data
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                departement: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Calculate absences for current month
        const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
        const endOfMonth = new Date(currentYear, currentMonth, 0);

        const absences = await prisma.absence.count({
            where: {
                id_user: userId,
                date_absence: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        // Calculate retards (delays) in minutes for current month
        const retardsData = await prisma.retard.findMany({
            where: {
                id_user: userId,
                date_retard: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        const totalRetards = retardsData.reduce((sum, retard) => {
            return sum + (retard.temps || 0);
        }, 0);

        // Calculate tasks for current month
        const tasks = await prisma.tache.findMany({
            where: {
                id_user: userId,
                createdAt: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        const completedTasks = tasks.filter((task) => task.status === 'terminée' || task.status === 'done').length;
        const totalTasks = tasks.length;

        // Calculate reports for current month
        const reports = await prisma.rapport.count({
            where: {
                userId: userId,
                date: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        // Calculate performance score using the same algorithm as admin eval page
        let score = 0;

        // If no activity at all, score is 0
        if (absences === 0 && totalRetards === 0 && totalTasks === 0 && reports === 0) {
            score = 0;
        } else {
            // Base: 100%
            score = 100;

            // 1. Absences (-10% per day)
            score -= absences * 10;

            // 2. Retards (-1% per 10 minutes)
            score -= Math.floor(totalRetards / 10);

            // 3. Tasks (-5% per incomplete task if total > 0)
            if (totalTasks > 0) {
                const notDone = totalTasks - completedTasks;
                score -= notDone * 5;
            }

            // 4. Reports (+2% per report, bonus capped at 10%)
            const reportBonus = Math.min(10, reports * 2);
            score += reportBonus;

            // Clamp score between 0 and 100
            score = Math.max(0, Math.min(100, score));
        }

        const performanceData = {
            user: {
                id: user.id,
                nom_complet: user.nom_complet,
                matricule: user.matricule,
                departement: user.departement,
            },
            absences,
            retards: totalRetards,
            tasks: {
                completed: completedTasks,
                total: totalTasks,
            },
            reports,
            score: Math.round(score),
        };

        return NextResponse.json(performanceData);
    } catch (error: any) {
        console.error('Error fetching user performance stats:', error);
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        );
    }
}
