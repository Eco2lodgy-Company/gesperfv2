// Import dans le contrôleur de traitement des fichiers
import XLSX from 'xlsx';

// À ajouter AVANT votre logique de parsing Excel existante
export function safeParse(buffer) {
  if (!isTrustedSource(buffer)) { // Implémentez votre vérification
    throw new Error("Fichier non approuvé");
  }
  
  return XLSX.read(buffer, {
    type: 'buffer',
    cellStyles: false,
    sheetStubs: false,
  });
}

// Utilisation dans votre route (ex: Express)
app.post('/upload', (req, res) => {
  try {
    const workbook = safeParse(req.files.excel.data);
    // ... reste du traitement
  } catch (error) {
    res.status(400).send("Fichier invalide");
  }
});
// Remplacer l'import xlsx par:
import ExcelJS from 'exceljs';

// Nouvelle implémentation de lecture
export async function readExcel(buffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  
  const sheet = workbook.getWorksheet(1);
  const data = [];
  
  sheet.eachRow((row, rowNumber) => {
    data.push(row.values);
  });
  
  return data;
}
