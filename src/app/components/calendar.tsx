/*
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Sun, 
  Moon, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  User, 
  Plus, 
  X,
  Calendar,
  AlignCenter,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  MoreVertical,
  RefreshCcw
} from 'lucide-react';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from 'next/navigation';

const WeeklyReports = () => {
  const router = useRouter();
  // États principaux
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  
  // États du formulaire
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [loadingStats, setLoadingStats] = useState(false);
  const [stats, setStats] = useState({
    totalReports: 0,
    weekReports: 0,
    morningReports: 0,
    eveningReports: 0
  });

  // Valeurs par défaut du formulaire
  const defaultFormData = {
    user_name: '', 
    taches: '',
    date: new Date().toISOString().split("T")[0],
    blockage: '',
    solution: '',
    temps: 'true', // true = matin, false = soir
    created_at: new Date().toISOString()
  };

  const [formData, setFormData] = useState(defaultFormData);
  const [refreshing, setRefreshing] = useState(false);

  // Vérifier l'authentification
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      router.push('/gesperf/login');
      return;
    }

    // Initialiser avec l'ID utilisateur
    setFormData(prevData => ({
      ...prevData,
      user_name: userId,
    }));

    // Charger les données
    fetchUserData(userId);
  }, [router]);

  // Couleurs pour les différents jours
  const dayColors = {
    Monday: { bg: 'from-blue-50 to-blue-100', border: 'border-blue-200', header: 'from-blue-500 to-blue-700', icon: 'text-blue-600' },
    Tuesday: { bg: 'from-purple-50 to-purple-100', border: 'border-purple-200', header: 'from-purple-500 to-purple-700', icon: 'text-purple-600' },
    Wednesday: { bg: 'from-emerald-50 to-emerald-100', border: 'border-emerald-200', header: 'from-emerald-500 to-emerald-700', icon: 'text-emerald-600' },
    Thursday: { bg: 'from-amber-50 to-amber-100', border: 'border-amber-200', header: 'from-amber-500 to-amber-700', icon: 'text-amber-600' },
    Friday: { bg: 'from-rose-50 to-rose-100', border: 'border-rose-200', header: 'from-rose-500 to-rose-700', icon: 'text-rose-600' },
    Saturday: { bg: 'from-green-50 to-green-100', border: 'border-green-200', header: 'from-green-500 to-green-700', icon: 'text-green-600' },
    Sunday: { bg: 'from-yellow-50 to-yellow-100', border: 'border-yellow-200', header: 'from-yellow-500 to-yellow-700', icon: 'text-yellow-600' }
  };
  
  // Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { duration: 0.3 }
    }
  };

  const formVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.2 }
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.2 }
    }
  };
  
  // Obtenir les dates de la semaine
  const getWeekDates = (date) => {
    const week = [];
    const monday = new Date(date);
    monday.setDate(date.getDate() - date.getDay() + 1);

    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      week.push(day);
    }
    return week;
  };
      
  // Formater la date en YYYY-MM-DD
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Naviguer entre les semaines
  const navigateWeek = (direction) => {
    setLoadingStats(true);
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate);
  };

  // Aller à la semaine actuelle
  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  // Récupérer les données utilisateur
  const fetchUserData = async (userId) => {
    setLoading(true);
    setLoadingTasks(true);
    
    // Charger les tâches de l'utilisateur
    try {
      const tasksResponse = await fetch(`/gesperf/api/tache/${userId}`);
      if (tasksResponse.ok) {
        const tasksData = await tasksResponse.json();
        setTasks(tasksData);
      } else {
        console.error("Erreur lors du chargement des tâches");
      }
    } catch (error) {
      console.error("Erreur lors du chargement des tâches:", error);
    } finally {
      setLoadingTasks(false);
    }
    
    // Charger les rapports de l'utilisateur
    try {
      const reportsResponse = await fetch(`/gesperf/api/rapport/${userId}`);
      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json();
        setReports(reportsData);
        
        // Calculer les statistiques
        updateStatistics(reportsData);
      } else {
        console.error("Erreur lors du chargement des rapports");
      }
    } catch (error) {
      console.error("Erreur lors du chargement des rapports:", error);
      toast.error("Erreur lors du chargement des rapports");
    } finally {
      setLoading(false);
    }
  };

  // Rafraîchir les données
  const refreshData = async () => {
    if (refreshing) return;
    
    setRefreshing(true);
    const userId = localStorage.getItem("userId");
    if (!userId) return;
    
    try {
      await fetchUserData(userId);
      toast.success("Données actualisées");
    } catch (error) {
      console.error("Erreur lors de l'actualisation:", error);
      toast.error("Erreur lors de l'actualisation des données");
    } finally {
      setRefreshing(false);
    }
  };

  // Mettre à jour les statistiques
  const updateStatistics = (reportsData) => {
    if (!reportsData || !reportsData.length) {
      setStats({
        totalReports: 0,
        weekReports: 0,
        morningReports: 0,
        eveningReports: 0
      });
      return;
    }

    const weekDates = getWeekDates(currentWeek).map(d => formatDate(d));
    
    const weekReports = reportsData.filter(report => 
      report && report.date && weekDates.includes(report.date.split('T')[0])
    ).length;
    
    const morningReports = reportsData.filter(report => 
      report && report.temps === "true" || report.temps === true
    ).length;
    
    const eveningReports = reportsData.filter(report => 
      report && report.temps === "false" || report.temps === false
    ).length;
    
    setStats({
      totalReports: reportsData.length,
      weekReports,
      morningReports,
      eveningReports
    });
    
    setLoadingStats(false);
  };

  // Mettre à jour les statistiques lorsque les rapports ou la semaine changent
  useEffect(() => {
    updateStatistics(reports);
  }, [reports, currentWeek]);

  // Filtrer les rapports par jour et période
  const getDayReports = (date, isMorning) => {
    if (!reports || reports.length === 0) return [];
    
    const formattedDate = formatDate(date);
    
    return reports.filter(report => 
      report && 
      report.date && 
      formatDate(new Date(report.date)) === formattedDate && 
      (
        (isMorning && (report.temps === "true" || report.temps === true)) ||
        (!isMorning && (report.temps === "false" || report.temps === false))
      )
    );
  };

  // Gérer les modifications du formulaire
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Supprimer l'erreur pour ce champ
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    
    if (!formData.user_name) errors.user_name = "Veuillez sélectionner un utilisateur";
    if (!formData.taches) errors.taches = "Veuillez saisir les tâches effectuées";
    if (!formData.date) errors.date = "Veuillez sélectionner une date";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Gérer la soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/gesperf/api/rapport/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la soumission du rapport');
      }
      
      const newReport = await response.json();
      
      toast.success('Rapport soumis avec succès');
      
      // Rafraîchir les données
      const userId = localStorage.getItem('userId');
      await fetchUserData(userId);
      
      // Fermer le formulaire et réinitialiser le formulaire
      setIsFormOpen(false);
      setFormData({
        ...defaultFormData,
        user_name: userId // Garder l'id utilisateur
      });
      
    } catch (error) {
      toast.error(error.message || "Erreur lors de la soumission du rapport");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Composant pour les cartes de rapport
  const ReportCard = ({ report }) => {
    if (!report) return null;
    
    return (
      <motion.div
        variants={itemVariants}
        className="p-4 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1 space-y-3">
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
            <div className="text-xs text-gray-500 flex items-center gap-1 pt-1">
              <Clock className="w-3 h-3" />
              {new Date(report.created_at).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Composant pour les colonnes de jour
  const DayColumn = ({ date }) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const isToday = date.toDateString() === new Date().toDateString();
    const colors = dayColors[dayName];
    const morningReports = getDayReports(date, true);
    const eveningReports = getDayReports(date, false);
    const isWeekend = dayName === 'Saturday' || dayName === 'Sunday';

    return (
      <motion.div 
        variants={itemVariants}
        className={`flex-1 rounded-lg ${isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''} bg-gradient-to-b ${colors.bg} ${colors.border} border overflow-hidden`}
      >
        <div className={`bg-gradient-to-r ${colors.header} p-3 relative`}>
          {isToday && (
            <div className="absolute top-0 right-0 -mt-1 -mr-1">
              <span className="bg-yellow-300 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full">
                Aujourd'hui
              </span>
            </div>
          )}
          
          <div className="flex items-center justify-center gap-1.5">
            <Calendar className={`w-4 h-4 text-white`} />
            <h3 className="text-white font-medium text-center">
              {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
            </h3>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {/!* Section Matin *!/}
          <div className={`p-3 space-y-3 ${isWeekend ? 'opacity-80' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-yellow-100">
                  <Sun className="w-4 h-4 text-yellow-600" />
                </div>
                <h4 className="text-sm font-medium text-gray-700">Matin</h4>
              </div>
              {!isWeekend && (
                <button 
                  onClick={() => {
                    setFormData(prev => ({
                      ...defaultFormData,
                      user_name: prev.user_name,
                      date: formatDate(date),
                      temps: 'true'
                    }));
                    setIsFormOpen(true);
                  }}
                  className="p-1 rounded-full hover:bg-white hover:shadow-sm transition-all"
                  title="Ajouter un rapport du matin"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              )}
            </div>
            
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {morningReports.length > 0 ? (
                morningReports.map(report => (
                  <ReportCard key={report.id} report={report} />
                ))
              ) : (
                <div className="text-center py-4 bg-white/50 rounded-lg">
                  <p className="text-sm text-gray-500">Aucun rapport</p>
                </div>
              )}
            </motion.div>
          </div>

          {/!* Section Soir *!/}
          <div className={`p-3 space-y-3 ${isWeekend ? 'opacity-80' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-indigo-100">
                  <Moon className="w-4 h-4 text-indigo-600" />
                </div>
                <h4 className="text-sm font-medium text-gray-700">Soir</h4>
              </div>
              {!isWeekend && (
                <button 
                  onClick={() => {
                    setFormData(prev => ({
                      ...defaultFormData,
                      user_name: prev.user_name,
                      date: formatDate(date),
                      temps: 'false'
                    }));
                    setIsFormOpen(true);
                  }}
                  className="p-1 rounded-full hover:bg-white hover:shadow-sm transition-all"
                  title="Ajouter un rapport du soir"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              )}
            </div>
            
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {eveningReports.length > 0 ? (
                eveningReports.map(report => (
                  <ReportCard key={report.id} report={report} />
                ))
              ) : (
                <div className="text-center py-4 bg-white/50 rounded-lg">
                  <p className="text-sm text-gray-500">Aucun rapport</p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Afficher le chargement
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-medium">Chargement des rapports...</p>
        </motion.div>
      </div>
    );
  }

  // Semaine courante
  const weekDates = getWeekDates(currentWeek);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/!* En-tête et navigation *!/}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
          <div className="p-5 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h1 className="text-2xl font-bold">Rapports Hebdomadaires</h1>
            <p className="mt-1 text-blue-100">Suivez vos activités quotidiennes et progressions</p>
          </div>

          <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Semaine précédente"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={goToCurrentWeek}
                className="px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors text-sm"
              >
                Aujourd'hui
              </button>
              
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Semaine suivante"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            
            <div className="flex items-center text-gray-800 font-medium">
              <Clock className="w-5 h-5 mr-2 text-blue-600" />
              <span>
                {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} - 
                {weekDates[4].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={refreshData}
                disabled={refreshing}
                className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${refreshing ? 'animate-spin' : ''}`}
                title="Actualiser les données"
              >
                <RefreshCcw className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => {
                  setFormData(prev => ({
                    ...defaultFormData,
                    user_name: prev.user_name
                  }));
                  setIsFormOpen(true);
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau rapport</span>
              </button>
            </div>
          </div>

          {/!* Statistiques *!/}
          <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50">
            <div className="bg-white p-3 rounded-lg shadow-sm flex items-start space-x-3">
              <div className="p-2 rounded-full bg-blue-100">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total des rapports</p>
                <h4 className="text-xl font-bold text-gray-800">
                  {loadingStats ? <span className="animate-pulse">...</span> : stats.totalReports}
                </h4>
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-lg shadow-sm flex items-start space-x-3">
              <div className="p-2 rounded-full bg-green-100">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Rapports cette semaine</p>
                <h4 className="text-xl font-bold text-gray-800">
                  {loadingStats ? <span className="animate-pulse">...</span> : stats.weekReports}
                </h4>
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-lg shadow-sm flex items-start space-x-3">
              <div className="p-2 rounded-full bg-yellow-100">
                <Sun className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Rapports du matin</p>
                <h4 className="text-xl font-bold text-gray-800">
                  {loadingStats ? <span className="animate-pulse">...</span> : stats.morningReports}
                </h4>
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-lg shadow-sm flex items-start space-x-3">
              <div className="p-2 rounded-full bg-indigo-100">
                <Moon className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Rapports du soir</p>
                <h4 className="text-xl font-bold text-gray-800">
                  {loadingStats ? <span className="animate-pulse">...</span> : stats.eveningReports}
                </h4>
              </div>
            </div>
          </div>
        </motion.div>

        {/!* Grille hebdomadaire *!/}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12"
        >
          {weekDates.slice(0, 5).map((date) => (
            <DayColumn key={date.toISOString()} date={date} />
          ))}
        </motion.div>
      </div>

      {/!* Formulaire modal *!/}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsFormOpen(false);
            }}
          >
            <motion.div 
              variants={formVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white p-6 rounded-xl w-full max-w-md shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Nouveau rapport</h2>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/!* Tâches *!/}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tâche</label>
                  <div className="relative">
                    {loadingTasks ? (
                      <div className="border rounded-md p-2 bg-gray-50 text-center">
                        <Loader2 className="w-5 h-5 text-blue-500 animate-spin mx-auto" />
                      </div>
                    ) : (
                      <select
                        name="taches"
                        value={formData.taches}
                        onChange={handleInputChange}
                        className={`block w-full p-2 pr-8 border ${formErrors.taches ? 'border-red-300' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        required
                      >
                        <option value="">Sélectionnez une tâche</option>
                        {tasks.map(task => (
                          <option key={task.id} value={task.libelle}>
                            {task.libelle}
                          </option>
                        ))}
                      </select>
                    )}
                    {formErrors.taches && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.taches}</p>
                    )}
                  </div>
                </div>

                {/!* Date *!/}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className={`block w-full p-2 border ${formErrors.date ? 'border-red-300' : 
*/
