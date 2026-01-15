@echo off
echo ========================================
echo INITIALISATION DE LA BASE DE DONNEES
echo ========================================
echo.

echo [1/4] Generation du client Prisma...
call npm run db:generate
if %errorlevel% neq 0 (
    echo ERREUR: Echec de la generation du client Prisma
    pause
    exit /b 1
)
echo ✓ Client Prisma genere avec succes
echo.

echo [2/4] Creation de la base de donnees...
call npm run db:push
if %errorlevel% neq 0 (
    echo ERREUR: Echec de la creation de la base de donnees
    pause
    exit /b 1
)
echo ✓ Base de donnees creee avec succes
echo.

echo [3/4] Insertion des donnees de test...
call npm run db:seed
if %errorlevel% neq 0 (
    echo ERREUR: Echec de l'insertion des donnees
    pause
    exit /b 1
)
echo ✓ Donnees de test inserees avec succes
echo.

echo ========================================
echo INITIALISATION TERMINEE AVEC SUCCES !
echo ========================================
echo.
echo Vous pouvez maintenant lancer l'application avec:
echo npm run dev
echo.
echo Identifiants de test:
echo - Admin: admin@planning.com / password123
echo - Team Head: sophie.martin@planning.com / password123
echo - Employee: marie.dupont@planning.com / password123
echo.
pause
