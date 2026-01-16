import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const dbSettings = await prisma.setting.findMany();
        const settings = dbSettings.reduce((acc, curr) => {
            acc[curr.key] = curr.value;
            return acc;
        }, {});

        // Valeur par défaut si vide
        if (!settings.loginBackgroundImage) {
            settings.loginBackgroundImage = '/loginpg.png';
        }

        return NextResponse.json(settings);
    } catch (e) {
        console.error("Error fetching settings:", e);
        return NextResponse.json({ loginBackgroundImage: '/loginpg.png' });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();

        // On attend un objet de type { key: value, key2: value2 }
        const entries = Object.entries(body);

        for (const [key, value] of entries) {
            await prisma.setting.upsert({
                where: { key: key },
                update: { value: String(value) },
                create: { key: key, value: String(value) },
            });
        }

        // Retourner les nouveaux réglages
        return GET();
    } catch (error) {
        console.error("Failed to save settings:", error);
        return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
    }
}
