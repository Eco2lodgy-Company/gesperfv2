import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataPath = path.join(process.cwd(), 'src/data/announcements.json');

const getAnnouncements = () => {
    if (!fs.existsSync(dataPath)) return [];
    const fileData = fs.readFileSync(dataPath, 'utf8');
    try {
        return JSON.parse(fileData);
    } catch (e) {
        return [];
    }
};

const saveAnnouncements = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
};

export async function PUT(request, { params }) {
    const { id } = params;
    try {
        const body = await request.json();
        let announcements = getAnnouncements();

        const index = announcements.findIndex(a => a.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Announcement not found' }, { status: 404 });
        }

        announcements[index] = { ...announcements[index], ...body };
        saveAnnouncements(announcements);

        return NextResponse.json(announcements[index]);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update announcement' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = params;
    try {
        let announcements = getAnnouncements();
        const filtered = announcements.filter(a => a.id !== id);
        saveAnnouncements(filtered);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete announcement' }, { status: 500 });
    }
}
