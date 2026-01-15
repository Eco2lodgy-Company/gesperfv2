import { NextResponse } from "next/server";

export async function POST() {
    try {
        const response = NextResponse.json(
            { message: "Déconnexion réussie" },
            { status: 200 }
        );

        // Suppression du cookie de session
        response.cookies.set({
            name: "user_session",
            value: "",
            httpOnly: true,
            expires: new Date(0),
            path: "/",
        });

        return response;
    } catch (error) {
        return NextResponse.json(
            { error: "Erreur lors de la déconnexion" },
            { status: 500 }
        );
    }
}
