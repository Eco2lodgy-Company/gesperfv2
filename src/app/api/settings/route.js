import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const settingsPath = path.join(process.cwd(), 'src/data/settings.json');

const getSettings = () => {
    if (!fs.existsSync(settingsPath)) {
        return { loginBackgroundImage: '/loginpg.png' };
    }
    const fileData = fs.readFileSync(settingsPath, 'utf8');
    try {
        return JSON.parse(fileData);
    } catch (e) {
        return { loginBackgroundImage: '/loginpg.png' };
    }
};

const saveSettings = (data) => {
    fs.writeFileSync(settingsPath, JSON.stringify(data, null, 2), 'utf8');
};

export async function GET() {
    const settings = getSettings();
    return NextResponse.json(settings);
}

export async function POST(request) {
    try {
        const body = await request.json();
        const currentSettings = getSettings();
        const newSettings = { ...currentSettings, ...body };
        saveSettings(newSettings);
        return NextResponse.json(newSettings);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
    }
}
