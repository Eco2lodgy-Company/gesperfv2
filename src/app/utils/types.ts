// src/app/utils/types.ts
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
    id_rapport?: number;
    id_user: number;
    mois: number;
    annee: number;
    scoreAjustement: number;
    commentaireAjustement?: string;
    created_at?: string;
    created_by: number;
    nom_complet?: string; // Pour afficher le nom de l'employé
  }
    
  export interface PerformanceTrend {
    month: string;
    performanceGlobale: number;
    scoreEPU: number;
    scoreTemps: number;
    scoreProblemes: number;
    scoreQualite: number;
  }
  
  export interface TacheCount {
    niveau: number;
    count: number;
  }
  
  export interface PerformanceDataFetchOptions {
    includeDetails?: boolean;
    startDate?: Date;
    endDate?: Date;
    customQuery?: (query: any) => any;
  }
  
  // Erreur personnalisée pour la gestion des erreurs spécifiques à la performance
  export class PerformanceError extends Error {
    public code: string;
    public details?: any;
    
    constructor(message: string, code: string = 'PERFORMANCE_ERROR', details?: any) {
      super(message);
      this.name = 'PerformanceError';
      this.code = code;
      this.details = details;
    }
  }
  