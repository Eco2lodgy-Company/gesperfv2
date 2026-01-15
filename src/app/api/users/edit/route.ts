import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    console.log('Received update request:', body);

    const id = body.id || body.id_user;

    // Vérification de l'ID
    if (!id) {
      return NextResponse.json({ error: "L'identifiant de l'utilisateur est manquant." }, { status: 400 });
    }

    // Extraction des champs modifiables
    const {
      id: _id,
      id_user: _idUser,
      createdAt,
      created_at,
      password,
      departementId,
      matricule,
      nom_complet,
      mail,
      tel,
      nationality,
      genre,
      adresse,
      poste,
      role,
      ...otherFields
    } = body;

    // Préparation des données pour Prisma
    const updateData: any = {};

    // Ajout des champs uniquement s'ils sont définis
    if (matricule !== undefined) updateData.matricule = matricule;
    if (nom_complet !== undefined) updateData.nom_complet = nom_complet;
    if (mail !== undefined) updateData.mail = mail;
    if (tel !== undefined) updateData.tel = tel;
    if (nationality !== undefined) updateData.nationality = nationality;
    if (genre !== undefined) updateData.genre = genre;
    if (adresse !== undefined) updateData.adresse = adresse;
    if (poste !== undefined) updateData.poste = poste;
    if (role !== undefined) updateData.role = role;

    // Gestion du département
    if (departementId !== undefined && departementId !== null && departementId !== '') {
      updateData.departementId = parseInt(String(departementId));
    }

    // Gestion du mot de passe (uniquement si fourni et non vide)
    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
    }

    console.log('Update data prepared:', updateData);

    // Mise à jour de l'utilisateur avec Prisma
    const updatedUser = await prisma.user.update({
      where: { id: parseInt(String(id)) },
      data: updateData,
    });

    console.log('User updated successfully:', updatedUser.id);

    return NextResponse.json(
      { message: 'Utilisateur mis à jour avec succès', data: updatedUser },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour de l'utilisateur:", error);
    console.error("Error details:", error.message);
    console.error("Error stack:", error.stack);

    return NextResponse.json({
      error: 'Erreur lors de la mise à jour de l\'utilisateur',
      message: error.message,
      details: error.stack
    }, { status: 500 });
  }
}
