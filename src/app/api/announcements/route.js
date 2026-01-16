import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const announcements = await prisma.announcement.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(announcements);
    } catch (error) {
        console.error("Failed to fetch announcements:", error);
        return NextResponse.json({ error: 'Failed to fetch announcements' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();

        const newAnnouncement = await prisma.announcement.create({
            data: {
                content: body.content,
                color: body.color || '#3b82f6',
                startDate: body.startDate ? new Date(body.startDate) : null,
                endDate: body.endDate ? new Date(body.endDate) : null,
                active: body.active !== undefined ? body.active : true,
            }
        });

        return NextResponse.json(newAnnouncement);
    } catch (error) {
        console.error("Failed to create announcement:", error);
        return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 });
    }
}
