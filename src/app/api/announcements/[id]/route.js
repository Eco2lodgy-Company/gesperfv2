import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma";

export async function PUT(request, { params }) {
    const id = parseInt(params.id);
    try {
        const body = await request.json();

        // Convertir les dates si présentes
        const data = { ...body };
        if (data.startDate) data.startDate = new Date(data.startDate);
        if (data.endDate) data.endDate = new Date(data.endDate);

        const updated = await prisma.announcement.update({
            where: { id: id },
            data: data
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Failed to update announcement:", error);
        return NextResponse.json({ error: 'Failed to update announcement' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const id = parseInt(params.id);
    try {
        await prisma.announcement.delete({
            where: { id: id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete announcement:", error);
        return NextResponse.json({ error: 'Failed to delete announcement' }, { status: 500 });
    }
}
