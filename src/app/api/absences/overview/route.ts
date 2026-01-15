import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Fetch all users
        const users = await prisma.user.findMany({
            select: { id: true, nom_complet: true, matricule: true, poste: true, departement: { select: { titre: true } } },
        });

        // 2. Fetch All Single Absences
        const absences = await prisma.absence.findMany({
            include: { user: { select: { nom_complet: true } } },
        });

        // 3. Fetch All Approved Permissions (Leaves)
        const permissions = await prisma.permission.findMany({
            where: {
                status: { in: ['Accordé', 'Validé', 'Approved'] }
            },
            include: { user: { select: { nom_complet: true } } },
        });

        // 4. Calculate Data
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();

        // A. Current Absentees
        const currentAbsentees = [];

        // Check Permissions
        permissions.forEach(p => {
            const start = new Date(p.datedebut);
            const end = new Date(p.datefin);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);

            if (today >= start && today <= end) {
                currentAbsentees.push({
                    id: p.id,
                    type: 'Permission/Congé',
                    user: p.user,
                    userId: p.id_user,
                    date: `${p.datedebut.toISOString().split('T')[0]} - ${p.datefin.toISOString().split('T')[0]}`,
                    motif: p.motif
                });
            }
        });

        // Check Absences
        absences.forEach(a => {
            const absDate = new Date(a.date_absence);
            absDate.setHours(0, 0, 0, 0);
            if (absDate.getTime() === today.getTime()) {
                currentAbsentees.push({
                    id: a.id,
                    type: 'Absence',
                    user: a.user,
                    userId: a.id_user,
                    date: a.date_absence.toISOString().split('T')[0],
                    motif: a.motif
                });
            }
        });

        // B. Statistics
        const statsMap = {};

        users.forEach(u => {
            statsMap[u.id] = {
                user: u,
                monthDays: 0,
                yearDays: 0
            };
        });

        const countOverlap = (start, end, targetStart, targetEnd) => {
            const s = start > targetStart ? start : targetStart;
            const e = end < targetEnd ? end : targetEnd;
            if (s > e) return 0;
            const diffTime = Math.abs(e - s);
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        };

        permissions.forEach(p => {
            const stats = statsMap[p.id_user];
            if (!stats) return;

            const start = new Date(p.datedebut);
            const end = new Date(p.datefin);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);

            const yearStart = new Date(currentYear, 0, 1);
            const yearEnd = new Date(currentYear, 11, 31);
            stats.yearDays += countOverlap(start, end, yearStart, yearEnd);

            const monthStart = new Date(currentYear, currentMonth, 1);
            const monthEnd = new Date(currentYear, currentMonth + 1, 0);
            stats.monthDays += countOverlap(start, end, monthStart, monthEnd);
        });

        absences.forEach(a => {
            const stats = statsMap[a.id_user];
            if (!stats) return;

            const date = new Date(a.date_absence);
            if (date.getFullYear() === currentYear) {
                stats.yearDays += 1;
                if (date.getMonth() === currentMonth) {
                    stats.monthDays += 1;
                }
            }
        });

        const statistics = Object.values(statsMap);

        return NextResponse.json({
            currentAbsentees,
            statistics,
            absences,
            permissions
        }, { status: 200 });

    } catch (error) {
        console.error('Overview Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
