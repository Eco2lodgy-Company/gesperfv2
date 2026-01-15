import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId, 10);

  // Validate userId
  if (isNaN(userId)) {
    return NextResponse.json({ error: 'User ID invalide' }, { status: 400 });
  }

  try {
    // Calculate the start of the current week (Monday)
    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0); // Reset time to 00:00:00
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7)); // Move to Monday

    // Perform aggregations
    const [
      totalReports,
      weekReports,
      morningReports,
      eveningReports,
      reports,
    ] = await Promise.all([
      prisma.rapport.count({
        where: {
          userId,
        },
      }), // Total number of reports

      prisma.rapport.count({
        where: {
          userId,
          date: {
            gte: startOfWeek, // Greater than or equal to the start of the week
          },
        },
      }), // Reports created this week

      prisma.rapport.count({
        where: {
          userId,
          temps: true, // Morning reports
        },
      }),

      prisma.rapport.count({
        where: {
          userId,
          temps: false, // Evening reports
        },
      }),

      prisma.rapport.findMany({
        where: {
          userId,
        },
        select: {
          id: true,
          userId: true,
          user: {
            select: {
              nom_complet: true,
            },
          },
          date: true,
          temps: true,
          taches: true,
          blockage: true,
          solution: true,
          createdAt: true,
        },
      }),
    ]);

    // If no reports, return an empty response with counts
    if (!reports.length) {
      return NextResponse.json(
        {
          totalReports,
          weekReports,
          morningReports,
          eveningReports,
          data: [],
        },
        { status: 200 }
      );
    }

    // Format detailed reports
    const formattedReports = reports.map((r) => ({
      report_id: r.id,
      user_id: r.userId,
      user_name: r.user?.nom_complet || null,
      date: r.date,
      temps: r.temps,
      taches: r.taches,
      blockage: r.blockage,
      solution: r.solution,
      created_at: r.createdAt,
    }));

    // Return all aggregated counts and detailed data
    return NextResponse.json(
      {
        totalReports,
        weekReports,
        morningReports,
        eveningReports,
        data: formattedReports,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des rapports' },
      { status: 500 }
    );
  }
}
