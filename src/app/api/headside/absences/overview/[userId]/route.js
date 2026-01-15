import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
    const userId = parseInt(params.userId, 10);

    if (isNaN(userId)) {
        return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    try {
        // 1. Get TeamHead's department
        const teamHead = await prisma.user.findUnique({
            where: { id: userId },
            select: { departementId: true },
        });

        if (!teamHead?.departementId) {
            return NextResponse.json({ error: 'Department not found' }, { status: 404 });
        }

        const deptId = teamHead.departementId;

        // 2. Fetch all users in department
        const users = await prisma.user.findMany({
            where: { departementId: deptId },
            select: { id: true, nom_complet: true, matricule: true, poste: true },
        });

        // 3. Fetch Single Absences
        const absences = await prisma.absence.findMany({
            where: { user: { departementId: deptId } },
            include: { user: { select: { nom_complet: true } } },
        });

        // 4. Fetch Approved Permissions (Leaves)
        const permissions = await prisma.permission.findMany({
            where: {
                user: { departementId: deptId },
                status: { in: ['Accordé', 'Validé', 'Approved'] } // Adjust based on exact string used in DB
            },
            include: { user: { select: { nom_complet: true } } },
        });

        // 5. Calculate Data
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth(); // 0-11

        // A. Current Absentees (Today)
        const currentAbsentees = [];

        // Check Permissions (Ranges)
        permissions.forEach(p => {
            const start = new Date(p.datedebut);
            const end = new Date(p.datefin);
            // Normalize to compare dates only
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

        // Check Single Absences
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


        // B. Statistics (Monthly & Yearly per User)
        const statsMap = {}; // userId -> { user, monthDays, yearDays }

        // Init map
        users.forEach(u => {
            statsMap[u.id] = {
                user: u,
                monthDays: 0,
                yearDays: 0
            };
        });

        // Helper to count days in range intersecting with month/year
        const countOverlap = (start, end, targetStart, targetEnd) => {
            const s = start > targetStart ? start : targetStart;
            const e = end < targetEnd ? end : targetEnd;
            if (s > e) return 0;
            const diffTime = Math.abs(e - s);
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        };

        // Calculate Permission Days
        permissions.forEach(p => {
            const stats = statsMap[p.id_user];
            if (!stats) return;

            const start = new Date(p.datedebut);
            const end = new Date(p.datefin);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);

            // Current Year Overlap
            const yearStart = new Date(currentYear, 0, 1);
            const yearEnd = new Date(currentYear, 11, 31);
            stats.yearDays += countOverlap(start, end, yearStart, yearEnd);

            // Current Month Overlap
            const monthStart = new Date(currentYear, currentMonth, 1);
            const monthEnd = new Date(currentYear, currentMonth + 1, 0);
            stats.monthDays += countOverlap(start, end, monthStart, monthEnd);
        });

        // Calculate Absence Days (Single)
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

        // 6. Return response
        return NextResponse.json({
            currentAbsentees,
            statistics,
            absences, // raw data if needed
            permissions // raw data if needed
        }, { status: 200 });

    } catch (error) {
        console.error('Overview Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
