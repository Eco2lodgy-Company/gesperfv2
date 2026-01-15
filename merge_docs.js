const fs = require('fs');
const path = require('path');

const filesToMerge = [
    'VUE_ENSEMBLE.md',
    'GUIDE_DEMARRAGE.md',
    'TRAVAIL_TERMINE.md',
    'SYNTHESE_FINALE.md',
    'STATUT_ACTUEL.md',
    'STACK_TECHNIQUE.md',
    'A_FAIRE_MAINTENANT.md',
    'BIENVENUE.md',
    'DEMARRAGE_RAPIDE.md',
    'CHANGELOG.md',
    'PHASE0_RAPPORT.md',
    'RESUME_EXECUTIF.md',
    'INDEX.md'
];

const outputFile = 'RAPPORT_AMELIORATIONS.md';
let content = '# RAPPORT CENTRALISÉ DES AMÉLIORATIONS ET DOCUMENTATION\n\nCe document regroupe toute la documentation technique et suivis du projet.\n\n---\n\n';

filesToMerge.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
        content += `\n# --- CONTENU DE ${file} ---\n\n`;
        content += fs.readFileSync(filePath, 'utf8');
        content += '\n\n---\n';

        // Suppression du fichier après lecture
        fs.unlinkSync(filePath);
        console.log(`Fusionné et supprimé: ${file}`);
    } else {
        console.log(`Fichier non trouvé (ignoré): ${file}`);
    }
});

fs.writeFileSync(path.join(process.cwd(), outputFile), content);
console.log(`Fichier centralisé créé: ${outputFile}`);
