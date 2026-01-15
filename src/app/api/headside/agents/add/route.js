import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(request) {
    try {
        const body = await request.json();
        const {
            matricule,
            nom_complet,
            email,
            poste,
            tel,
            adresse,
            nationality,
            genre,
            id_createur
        } = body;

        if (!matricule || !nom_complet || !email || !id_createur) {
            return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 });
        }

        // 1. Get TeamHead's department
        const teamHead = await prisma.user.findUnique({
            where: { id: parseInt(id_createur) },
            select: { departementId: true }
        });

        if (!teamHead || !teamHead.departementId) {
            return NextResponse.json({ error: 'Responsable non trouvé ou sans département' }, { status: 400 });
        }

        // 2. Hash default password
        const defaultPassword = 'password123';
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);

        // 3. Create User
        const newUser = await prisma.user.create({
            data: {
                matricule,
                nom_complet,
                mail: email,
                poste,
                tel,
                adresse,
                nationality,
                genre,
                password: hashedPassword,
                role: 'employe', // Default role
                status: 'Actif',
                departementId: teamHead.departementId,
            }
        });

        return NextResponse.json({ success: true, user: newUser }, { status: 201 });

    } catch (error) {
        console.error("Error creating agent:", error);
        // Handle unique constraint violation for email or matricule
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Un utilisateur avec ce matricule ou email existe déjà.' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Erreur serveur', details: error.message }, { status: 500 });
    }
}
