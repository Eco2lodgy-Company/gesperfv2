import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = parseInt(searchParams.get('month') || (new Date().getMonth() + 1).toString());
        const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());

        // 1. Fetch all employees
        const employees = await prisma.user.findMany({
            where: {
                role: {
                    not: 'admin' // Fetch all non-admins (employe, manager, etc.)
                }
            },
            select: {
                id: true,
                nom_complet: true,
                matricule: true,
                departement: {
                    select: { titre: true }
                }
            }
        });

        // Stats container
        const stats = [];

        for (const emp of employees) {
            // 2. Fetch Absences (Count days)
            const absences = await prisma.absence.findMany({
                where: {
                    id_user: emp.id,
                    date_absence: {
                        gte: new Date(year, month - 1, 1),
                        lt: new Date(year, month, 1) // First day of next month
                    }
                }
            });
            const absenceDays = absences.length;

            // 3. Fetch Retards (Sum minutes)
            const retards = await prisma.retard.findMany({
                where: {
                    id_user: emp.id,
                    date_retard: {
                        gte: new Date(year, month - 1, 1),
                        lt: new Date(year, month, 1)
                    }
                }
            });
            const retardMinutes = retards.reduce((sum, r) => sum + parseInt(r.temps || 0), 0);

            // 4. Fetch Tasks (Completed on time)
            // Note: Assuming 'done' status and checking dates. 
            // This is a simplified logic as actual 'completion date' might not be stored explicitly separate from 'updatedAt'.
            // For now, we'll check tasks due in this month that are done.
            // 5. Fetch Tasks due in this month
            // Echeance is in days, so DueDate = datedebut + echeance
            const allTasks = await prisma.tache.findMany({
                where: { id_user: emp.id }
            });

            const targetMonthStart = new Date(year, month - 1, 1);
            const targetMonthEnd = new Date(year, month, 1); // Start of next month (for strictly less than comparison)

            const tasksDueInMonth = allTasks.filter(t => {
                if (!t.datedebut) return false;
                const startDate = new Date(t.datedebut);
                const dueDate = new Date(startDate);
                dueDate.setDate(startDate.getDate() + (t.echeance || 0));

                return dueDate >= targetMonthStart && dueDate < targetMonthEnd;
            });

            const totalTasks = tasksDueInMonth.length;
            const completedTasks = tasksDueInMonth.filter(t => t.status === 'completed' || t.status === 'done').length;



            // 5. Fetch Daily Reports (Rapport)
            const reports = await prisma.rapport.findMany({
                where: {
                    userId: emp.id,
                    date: {
                        gte: new Date(year, month - 1, 1),
                        lt: new Date(year, month, 1) // First day of next month
                    }
                }
            });
            const reportCount = reports.length;

            stats.push({
                user: emp,
                absences: absenceDays,
                retards: retardMinutes,
                tasks: {
                    total: totalTasks,
                    completed: completedTasks
                },
                reports: reportCount
            });
        }

        return NextResponse.json(stats, { status: 200 });
    } catch (error) {
        console.error('Performance API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
