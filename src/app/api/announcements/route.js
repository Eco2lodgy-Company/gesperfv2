import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataPath = path.join(process.cwd(), 'src/data/announcements.json');

// Helper to read data
const getAnnouncements = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, '[]', 'utf8');
        return [];
    }
    const fileData = fs.readFileSync(dataPath, 'utf8');
    try {
        return JSON.parse(fileData);
    } catch (e) {
        return [];
    }
};

// Helper to write data
const saveAnnouncements = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
};

export async function GET() {
    try {
        const announcements = getAnnouncements();
        return NextResponse.json(announcements);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch announcements' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const announcements = getAnnouncements();

        const newAnnouncement = {
            id: Date.now().toString(),
            content: body.content,
            color: body.color || '#3b82f6', // Default blue
            startDate: body.startDate,
            endDate: body.endDate,
            active: body.active !== undefined ? body.active : true,
            createdAt: new Date().toISOString()
        };

        announcements.unshift(newAnnouncement);
        saveAnnouncements(announcements);

        return NextResponse.json(newAnnouncement);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 });
    }
}
