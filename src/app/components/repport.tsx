import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sun, Moon, Clock, AlertCircle, CheckCircle2, User, Calendar, Loader2 } from 'lucide-react';

// Définitions de types pour TypeScript
interface Report {
  id: number;
  userId: number;
  userName?: string;
  date: string;
  temps: boolean; // true pour matin, false pour soir
  taches: string;
  blockage?: string;
  solution?: string;
  created_at: string;
}

type DayKey = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

function Report() {
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isCurrentWeek, setIsCurrentWeek] = useState<boolean>(true);

  // Colors for different days with gradients for a more modern look
  const dayColors: Record<DayKey, { bg: string; border: string; header: string }> = {
    Monday: { bg: 'from-blue-50 to-blue-100', border: 'border-blue-200', header: 'from-blue-500 to-blue-600' },
    Tuesday: { bg: 'from-purple-50 to-purple-100', border: 'border-purple-200', header: 'from-purple-500 to-purple-600' },
    Wednesday: { bg: 'from-emerald-50 to-emerald-100', border: 'border-emerald-200', header: 'from-emerald-500 to-emerald-600' },
    Thursday: { bg: 'from-amber-50 to-amber-100', border: 'border-amber-200', header: 'from-amber-500 to-amber-600' },
    Friday: { bg: 'from-rose-50 to-rose-100', border: 'border-rose-200', header: 'from-rose-500 to-rose-600' }
  };

  // Get dates for the current week
  const getWeekDates = (date: Date): Date[] => {
    const week: Date[] = [];
    const monday = new Date(date);
    monday.setDate(date.getDate() - date.getDay() + 1);

    for (let i = 0; i < 5; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      week.push(day);
    }
    return week;
  };

  // Format date to YYYY-MM-DD
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  // Check if a date is today
  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Navigate between weeks
  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate);
  };

  // Jump to current week
  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  // Check if the displayed week is the current week
  useEffect(() => {
    const today = new Date();
    const weekDates = getWeekDates(currentWeek);
    const mondayOfCurrentWeek = weekDates[0];
    const fridayOfCurrentWeek = weekDates[4];
    
    // Check if today is within the displayed week (Monday to Friday)
    setIsCurrentWeek(
      today >= mondayOfCurrentWeek && 
      today <= fridayOfCurrentWeek
    );
  }, [currentWeek]);

  // Mock data fetching - replace with actual API call
  useEffect(() => {
    const fetchReports = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const weekDates = getWeekDates(currentWeek);
        const startDate = formatDate(weekDates[0]);
        const endDate = formatDate(weekDates[4]);

        // Simulated API call delay
        await new Promise(resolve => setTimeout(resolve, 800));

        // Simulated API response
        const mockReports: Report[] = [
          {
            id: 1,
            userId: 101,
            userName: "Marie Dupont",
            date: '2024-03-18',
            temps: true, // matin
            taches: "Développement de l'interface utilisateur du dashboard, intégration des graphiques et optimisation des performances",
            blockage: "Problème d'intégration avec l'API de visualisation des données",
            solution: "Mise à jour des endpoints et réécriture du service d'authentification pour améliorer les performances",
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            userId: 102,
            userName: "Thomas Martin",
            date: '2024-03-18',
            temps: false, // soir
            taches: "Tests unitaires des modules d'authentification et de la page d'accueil",
            created_at: new Date().toISOString()
          },
          {
            id: 3,
            userId: 103,
            userName: "Sophie Leroux",
            date: '2024-03-19',
            temps: true, // matin
            taches: "Révision du code des modules de paiement et réunion avec l'équipe de design",
            blockage: "Divergences techniques concernant l'implémentation du système de notifications",
            solution: "Décision finale après consultation avec le lead developer",
            created_at: new Date().toISOString()
          },
          {
            id: 4,
            userId: 104,
            userName: "Lucas Bernard",
            date: '2024-03-20',
            temps: true, // matin
            taches: "Développement de la page des rapports et du système de filtrage",
            created_at: new Date().toISOString()
          },
          {
            id: 5,
            userId: 101,
            userName: "Marie Dupont",
            date: '2024-03-20',
            temps: false, // soir
            taches: "Finalisation du module de recherche avancée et documentation technique",
            blockage: "Performance insuffisante sur les recherches complexes",
            created_at: new Date().toISOString()
          }
        ];

        // Add current date to demonstrate today's highlighting
        const today = new Date();
        if (isCurrentWeek) {
          mockReports.push({
            id: 6,
            userId: 105,
            userName: "Julien Petit",
            date: formatDate(today),
            temps: true,
            taches: "Standup meeting et revue de code. Planning des tâches de la semaine.",
            created_at: new Date().toISOString()
          });
        }

        setReports(mockReports);
      } catch (err) {
        console.error("Error fetching reports:", err);
        setError("Impossible de charger les rapports. Veuillez réessayer plus tard.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, [currentWeek, isCurrentWeek]);

  // Get reports for a specific date and time (morning/evening)
  const getDayReports = (date: Date, isMorning: boolean): Report[] => {
    return reports.filter(report => 
      formatDate(new Date(report.date)) === formatDate(date) && report.temps === isMorning
    );
  };

  const ReportCard = ({ report }: { report: Report }) => (
    <div className="p-4 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">{report.userName || `Utilisateur #${report.userId}`}</span>
            </div>
            <span className="text-xs text-gray-500">
              {new Date(report.created_at).toLocaleTimeString('fr-FR', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900">Tâches</h4>
            <p className="text-sm text-gray-600 mt-1">{report.taches}</p>
          </div>
          
          {report.blockage && (
            <div>
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-4 h-4" />
                <h4 className="font-medium">Blocage</h4>
              </div>
              <p className="text-sm text-red-600 mt-1">{report.blockage}</p>
            </div>
          )}
          
          {report.solution && (
            <div>
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                <h4 className="font-medium">Solution</h4>
              </div>
              <p className="text-sm text-green-600 mt-1">{report.solution}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const DayColumn = ({ date }: { date: Date }) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }) as DayKey;
    const colors = dayColors[dayName];
    const morningReports = getDayReports(date, true);
    const eveningReports = getDayReports(date, false);
    const isDateToday = isToday(date);

    return (
      <div className={`flex-1 rounded-lg bg-gradient-to-b ${colors.bg} ${colors.border} border overflow-hidden ${
        isDateToday ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
      }`}>
        <div className={`bg-gradient-to-r ${colors.header} p-3 ${isDateToday ? 'relative' : ''}`}>
          <h3 className="text-white font-medium text-center">
            {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
          </h3>
          {isDateToday && (
            <span className="absolute top-0 right-0 bg-blue-700 text-xs font-semibold text-white px-2 py-0.5 rounded-bl-md">
              Aujourd'hui
            </span>
          )}
        </div>
        
        <div className="divide-y divide-gray-200">
          {/* Morning Section */}
          <div className="p-3 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-full bg-yellow-100">
                <Sun className="w-4 h-4 text-yellow-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-700">Matin</h4>
            </div>
            
            <div className="space-y-2">
              {isLoading ? (
                <div className="text-center py-6 bg-white/50 rounded-lg flex flex-col items-center justify-center">
                  <Loader2 className="w-6 h-6 text-blue-500 animate-spin mb-2" />
                  <p className="text-sm text-gray-500">Chargement...</p>
                </div>
              ) : morningReports.length > 0 ? (
                morningReports.map(report => (
                  <ReportCard key={report.id} report={report} />
                ))
              ) : (
                <div className="text-center py-6 bg-white/50 rounded-lg">
                  <p className="text-sm text-gray-500">Aucun rapport</p>
                </div>
              )}
            </div>
          </div>

          {/* Evening Section */}
          <div className="p-3 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-full bg-indigo-100">
                <Moon className="w-4 h-4 text-indigo-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-700">Soir</h4>
            </div>
            
            <div className="space-y-2">
              {isLoading ? (
                <div className="text-center py-6 bg-white/50 rounded-lg flex flex-col items-center justify-center">
                  <Loader2 className="w-6 h-6 text-blue-500 animate-spin mb-2" />
                  <p className="text-sm text-gray-500">Chargement...</p>
                </div>
              ) : eveningReports.length > 0 ? (
                eveningReports.map(report => (
                  <ReportCard key={report.id} report={report} />
                ))
              ) : (
                <div className="text-center py-6 bg-white/50 rounded-lg">
                  <p className="text-sm text-gray-500">Aucun rapport</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">Rapports Hebdomadaires</h1>
          
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Semaine précédente"
              title="Semaine précédente"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-600 hidden sm:block" />
              <span className="font-medium text-gray-900 text-sm sm:text-base whitespace-nowrap">
                {getWeekDates(currentWeek)[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - {' '}
                {getWeekDates(currentWeek)[4].toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Semaine suivante"
              title="Semaine suivante"
            >
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </button>
            
            {!isCurrentWeek && (
              <button 
                onClick={goToCurrentWeek}
                className="flex items-center gap-1.5 py-1.5 px-3 text-sm font-medium bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                title="Aller à la semaine actuelle"
              >
                <Calendar className="w-4 h-4" />
                <span>Cette semaine</span>
              </button>
            )}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Weekly grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {getWeekDates(currentWeek).map((date) => (
            <DayColumn key={date.toISOString()} date={date} />
          ))}
        </div>

        {/* Empty state when no reports are found */}
        {!isLoading && reports.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rapport pour cette semaine</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Il n'y a pas de rapports disponibles pour la semaine sélectionnée. Essayez de sélectionner une autre semaine.
            </p>
          </div>
        )}

        {/* Tips section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Conseils pour remplir vos rapports
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Remplissez le rapport du matin avant 10h00 et celui du soir avant de partir</li>
            <li>Détaillez précisément les tâches accomplies et les blocages rencontrés</li>
            <li>Si vous avez résolu un blocage, expliquez la solution trouvée</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Report;
