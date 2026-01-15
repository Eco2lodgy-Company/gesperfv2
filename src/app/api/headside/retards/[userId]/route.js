import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
    const userId = parseInt(params.userId, 10);

    if (isNaN(userId)) {
        return NextResponse.json(
            { error: 'User ID passed as parameter is invalid' },
            { status: 400 }
        );
    }

    try {
        // 1. Get TeamHead's department
        const teamHead = await prisma.user.findUnique({
            where: { id: userId },
            select: { departementId: true, role: true }
        });

        if (!teamHead || !teamHead.departementId) {
            return NextResponse.json(
                { error: 'User not found or has no department assigned' },
                { status: 404 }
            );
        }

        // 2. Fetch retards of employees in the same department
        // Assuming 'Retard' model exists and has 'user' relation
        const retards = await prisma.retard.findMany({
            where: {
                user: {
                    departementId: teamHead.departementId
                }
            },
            include: {
                user: {
                    select: {
                        nom_complet: true,
                        matricule: true
                    }
                }
            },
            orderBy: {
                date_retard: 'desc'
            }
        });

        return NextResponse.json(retards, { status: 200 });

    } catch (error) {
        console.error('Error fetching retards:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
