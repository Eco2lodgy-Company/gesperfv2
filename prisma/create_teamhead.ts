import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const email = 'teamhead@example.com';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);
    const matricule = 'TH-' + Date.now(); // Ensure uniqueness

    // Check if user exists by email
    const existingUser = await prisma.user.findUnique({
        where: { mail: email },
    });

    if (existingUser) {
        // Update existing user
        const user = await prisma.user.update({
            where: { mail: email },
            data: {
                password: hashedPassword,
                role: 'TeamHead',
            },
        });
        console.log(`User updated: ${user.mail} with role ${user.role}`);
    } else {
        // Create new user
        const user = await prisma.user.create({
            data: {
                matricule: matricule,
                nom_complet: 'Team Head User',
                mail: email,
                password: hashedPassword,
                role: 'TeamHead',
                departementId: 1,
                poste: 'Manager',
            },
        });
        console.log(`User created: ${user.mail} with role ${user.role} and matricule ${user.matricule}`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
