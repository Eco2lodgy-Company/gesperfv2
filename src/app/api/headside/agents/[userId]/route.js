import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
    const userId = parseInt(params.userId);

    if (isNaN(userId)) {
        return NextResponse.json({ error: "Invalid User ID" }, { status: 400 });
    }

    try {
        // 1. Get the TeamHead's department
        const teamHead = await prisma.user.findUnique({
            where: { id: userId },
            select: { departementId: true }
        });

        if (!teamHead) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        if (!teamHead.departementId) {
            return NextResponse.json({ error: "User has no department assigned" }, { status: 400 });
        }

        // 2. Get all users in the same department
        const users = await prisma.user.findMany({
            where: {
                departementId: teamHead.departementId,
                id: { not: userId } // Exclude the TeamHead themselves
            },
            select: {
                id: true,
                matricule: true,
                nom_complet: true,
                mail: true,
                role: true,
                poste: true,
                tel: true,
                status: true,
                nationality: true,
                genre: true,
                adresse: true,
                departement: {
                    select: {
                        titre: true
                    }
                }
            }
        });

        // Map id to id_user and flatten department
        const formattedUsers = users.map(u => ({
            ...u,
            id_user: u.id,
            email: u.mail, // Use email for frontend compatibility
            departement: u.departement?.titre || 'Non spécifié'
        }));

        return NextResponse.json(formattedUsers, { status: 200 });
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
