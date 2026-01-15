// types.ts
export interface PerformanceData {
  nbProjetsDifficiles: number;
  nbProjetsMoyens: number;
  nbProjetsFaciles: number;
  tempsRealisation: number; // en pourcentage (exemple: 85 pour 85%)
  problemesResolus: number; // entre 0 et 5
  qualiteCR: number; // entre 1 et 5
}

export interface PerformanceScores {
  scoreEPU: number;
  scoreTemps: number;
  scoreProblemes: number;
  scoreQualite: number;
  performanceGlobale: number;
}

export interface PerformanceReport extends PerformanceData, PerformanceScores {
  id?: number;
  id_user: number;
  mois: number;
  annee: number;
  scoreAjustement: number;
  commentaireAjustement?: string;
  created_at?: string;
  created_by: number;
}

// performanceCalculator.ts
export function calculatePerformance(data: PerformanceData): PerformanceScores {
  // 1. Calcul du score EPU
  const epu = data.nbProjetsDifficiles * 1 + data.nbProjetsMoyens * (2 / 3) + data.nbProjetsFaciles * 0.5;
  const scoreEPU = epu >= 2 ? 100 : (epu / 2) * 100;

  // 2. Calcul du score de temps de réalisation
  let scoreTemps = ((150 - data.tempsRealisation) / 100) * 100;
  scoreTemps = Math.max(0, Math.min(100, scoreTemps)); // Saturation entre 0% et 100%

  // 3. Calcul du score de problèmes résolus
  const scoreProblemes = (data.problemesResolus / 5) * 100;

  // 4. Calcul du score de qualité des comptes rendus
  const scoreQualite = ((data.qualiteCR - 1) / 4) * 100;

  // 5. Calcul de la performance globale (moyenne des scores)
  const performanceGlobale = (scoreEPU + scoreTemps + scoreProblemes + scoreQualite) / 4;

  return {
    scoreEPU,
    scoreTemps,
    scoreProblemes,
    scoreQualite,
    performanceGlobale
  };
}
