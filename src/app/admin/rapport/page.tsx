'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Moon,
  Plus,
  RefreshCcw,
  Sun,
  X,
} from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const WeeklyReports = () => {
  const router = useRouter();
  // États principaux
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);

  // États du formulaire
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [loadingStats, setLoadingStats] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalReports: 0,
    weekReports: 0,
    morningReports: 0,
    eveningReports: 0,
  });

  // Valeurs par défaut du formulaire
  const defaultFormData = {
    user_name: '',
    taches: '',
    date: new Date().toISOString().split('T')[0],
    blockage: '',
    solution: '',
    temps: true, // true = matin, false = soir
    created_at: new Date().toISOString(),
  };

  const [formData, setFormData] = useState(defaultFormData);

  // Couleurs pour les différents jours
  const dayColors = {
    Monday: {
      bg: 'from-blue-50 to-blue-100',
      border: 'border-blue-200',
      header: 'from-blue-500 to-blue-700',
      icon: 'text-blue-600',
    },
    Tuesday: {
      bg: 'from-purple-50 to-purple-100',
      border: 'border-purple-200',
      header: 'from-purple-500 to-purple-700',
      icon: 'text-purple-600',
    },
    Wednesday: {
      bg: 'from-emerald-50 to-emerald-100',
      border: 'border-emerald-200',
      header: 'from-emerald-500 to-emerald-700',
      icon: 'text-emerald-600',
    },
    Thursday: {
      bg: 'from-amber-50 to-amber-100',
      border: 'border-amber-200',
      header: 'from-amber-500 to-amber-700',
      icon: 'text-amber-600',
    },
    Friday: {
      bg: 'from-rose-50 to-rose-100',
      border: 'border-rose-200',
      header: 'from-rose-500 to-rose-700',
      icon: 'text-rose-600',
    },
    Saturday: {
      bg: 'from-green-50 to-green-100',
      border: 'border-green-200',
      header: 'from-green-500 to-green-700',
      icon: 'text-green-600',
    },
    Sunday: {
      bg: 'from-yellow-50 to-yellow-100',
      border: 'border-yellow-200',
      header: 'from-yellow-500 to-yellow-700',
      icon: 'text-yellow-600',
    },
  };

  // Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.3 },
    },
  };

  const formVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.2 },
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.2 },
    },
  };

  // Obtenir les dates de la semaine
  const getWeekDates = useCallback((date: Date) => {
    const week = [];
    const monday = new Date(date);
    monday.setDate(date.getDate() - date.getDay() + 1);

    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      week.push(day);
    }
    return week;
  }, []);

  // Formater la date en YYYY-MM-DD
  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  // Naviguer entre les semaines
  const navigateWeek = (direction: 'prev' | 'next') => {
    setLoadingStats(true);
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate);
  };

  // Aller à la semaine actuelle
  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  // Mettre à jour les statistiques
  const updateStatistics = useCallback((reportsData: any[]) => {
    if (!reportsData || !Array.isArray(reportsData)) {
      return;
    }

    const weekDates = getWeekDates(currentWeek).map((d) => formatDate(d));

    const weekReports = reportsData.filter(
      (report: any) => report && report.date && weekDates.includes(report.date.split('T')[0])
    ).length;

    const morningReports = reportsData.filter(
      (report: any) => (report && report.temps === 'true') || report.temps === true
    ).length;

    const eveningReports = reportsData.filter(
      (report: any) => (report && report.temps === 'false') || report.temps === false
    ).length;

    setStats({
      totalReports: reportsData.length,
      weekReports,
      morningReports,
      eveningReports,
    });

    setLoadingStats(false);
  }, [currentWeek, getWeekDates]);

  // Récupérer les données de tous les utilisateurs (pour l'admin)
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setLoadingTasks(true);

    // Charger TOUTES les tâches
    try {
      const tasksResponse = await fetch('/gesperf/api/tache');
      if (tasksResponse.ok) {
        const tasksData = await tasksResponse.json();
        setTasks(tasksData.data || tasksData);
      } else {
        console.error('Erreur lors du chargement des tâches');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
    } finally {
      setLoadingTasks(false);
    }

    // Charger TOUS les rapports
    try {
      const reportsResponse = await fetch('/gesperf/api/rapport');
      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json();
        const reportsArray = reportsData.data || reportsData;
        setReports(reportsArray);

        // Calculer les statistiques
        updateStatistics(reportsArray);
      } else {
        console.error('Erreur lors du chargement des rapports');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rapports:', error);
      toast.error('Erreur lors du chargement des rapports');
    } finally {
      setLoading(false);
    }
  }, [updateStatistics]);

  // Rafraîchir les données
  const refreshData = async () => {
    if (refreshing) return;

    setRefreshing(true);
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
      await fetchAllData();
      toast.success('Données actualisées');
    } catch (error) {
      console.error("Erreur lors de l'actualisation:", error);
      toast.error("Erreur lors de l'actualisation des données");
    } finally {
      setRefreshing(false);
    }
  };



  // Vérifier l'authentification
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      router.push('/gesperf/login');
      return;
    }

    // Initialiser avec l'ID utilisateur
    setFormData((prevData) => ({
      ...prevData,
      user_name: userId,
    }));

    // Charger les données de tous les agents
    fetchAllData();
  }, [router, fetchAllData]);

  // Mettre à jour les statistiques lorsque les rapports ou la semaine changent
  useEffect(() => {
    updateStatistics(reports);
  }, [reports, currentWeek]);

  // Gérer le changement d'entrée dans le formulaire
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Validation
    if (name === 'taches' && !value) {
      setFormErrors((prev) => ({ ...prev, taches: 'Veuillez sélectionner une tâche' }));
    } else if (name === 'date' && !value) {
      setFormErrors((prev) => ({ ...prev, date: 'La date est requise' }));
    } else {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Gérer la soumission du formulaire
  const handleSubmit = async (e: any) => {
    e.preventDefault();

    // Vérification finale des champs requis
    const errors: any = {};
    if (!formData.taches) errors.taches = 'Veuillez sélectionner une tâche';
    if (!formData.date) errors.date = 'La date est requise';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('FormData being sent:', formData);

      const response = await fetch('/gesperf/api/rapport/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // Directly send formData
      });

      if (response.ok) {
        toast.success('Rapport ajouté avec succès!');
        setIsFormOpen(false);
        setFormData((prev) => ({
          ...defaultFormData,
          user_name: prev.user_name,
        }));
        refreshData();
      } else {
        const error = await response.json();
        toast.error(error.message || "Erreur lors de l'ajout du rapport");
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du rapport:", error);
      toast.error("Erreur lors de l'ajout du rapport");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Composant pour afficher les colonnes de jour
  const DayColumn = ({ date }: { date: Date }) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }) as keyof typeof dayColors;
    const dayColor = dayColors[dayName];
    const formattedDate = formatDate(date);

    // Ensure `reports` is an array and filter it
    const reportsToFilter = Array.isArray(reports) ? reports : (reports as any)?.data || [];
    const dayReports = reportsToFilter.filter(
      (report: any) =>
        report?.date && report.date.split('T')[0] === formattedDate
    );


    // Séparer les rapports du matin et du soir
    const morningReports = dayReports.filter(
      (report: any) => report.temps === true || report.temps === 'true'
    );
    const eveningReports = dayReports.filter(
      (report: any) => report.temps === false || report.temps === 'false'
    );

    return (
      <motion.div
        variants={itemVariants}
        className={`bg-gradient-to-b ${dayColor.bg} shadow-sm rounded-lg overflow-hidden border ${dayColor.border}`}
      >
        {/* En-tête du jour */}
        <div className={`py-2 px-4 bg-gradient-to-r ${dayColor.header} text-white`}>
          <div className='flex justify-between items-center'>
            <h3 className='text-lg font-semibold'>
              {date.toLocaleDateString('fr-FR', { weekday: 'long' })}
            </h3>
            <span className='text-white bg-white/20 px-2 py-0.5 rounded-md text-sm'>
              {date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </span>
          </div>
        </div>

        {/* Contenu du jour */}
        <div className='p-3'>
          {/* Section Matin */}
          <div className='mb-3'>
            <div className='flex items-center mb-2'>
              <div className='p-1.5 rounded-full bg-yellow-100 mr-2'>
                <Sun className='w-4 h-4 text-yellow-600' />
              </div>
              <h4 className='font-medium text-black'>Matin</h4>
            </div>

            {morningReports.length > 0 ? (
              <div className='space-y-2'>
                {morningReports.map((report: any, idx: number) => (
                  <div
                    key={idx}
                    className='p-2 bg-white/80 rounded-md border border-gray-200 text-sm'
                  >
                    <div className='flex justify-between items-start mb-1'>
                      <div className='font-medium text-black'>{report.taches}</div>
                      <span className='text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded'>
                        {report.user?.nom_complet || 'Agent'}
                      </span>
                    </div>
                    {report.blockage && (
                      <div className='mt-1 text-xs text-black'>
                        <span className='font-medium text-orange-600'>Blocage:</span>{' '}
                        {report.blockage}
                      </div>
                    )}
                    {report.solution && (
                      <div className='mt-1 text-xs text-black'>
                        <span className='font-medium text-green-600'>Solution:</span>{' '}
                        {report.solution}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className='py-3 text-center text-black text-sm bg-white/50 rounded-md'>
                Aucun rapport
              </div>
            )}
          </div>

          {/* Section Soir */}
          <div>
            <div className='flex items-center mb-2'>
              <div className='p-1.5 rounded-full bg-indigo-100 mr-2'>
                <Moon className='w-4 h-4 text-indigo-600' />
              </div>
              <h4 className='font-medium text-black'>Soir</h4>
            </div>

            {eveningReports.length > 0 ? (
              <div className='space-y-2'>
                {eveningReports.map((report: any, idx: number) => (
                  <div
                    key={idx}
                    className='p-2 bg-white/80 rounded-md border border-gray-200 text-sm'
                  >
                    <div className='flex justify-between items-start mb-1'>
                      <div className='font-medium text-black'>{report.taches}</div>
                      <span className='text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded'>
                        {report.user?.nom_complet || 'Agent'}
                      </span>
                    </div>
                    {report.blockage && (
                      <div className='mt-1 text-xs text-black'>
                        <span className='font-medium text-orange-600'>Blocage:</span>{' '}
                        {report.blockage}
                      </div>
                    )}
                    {report.solution && (
                      <div className='mt-1 text-xs text-black'>
                        <span className='font-medium text-green-600'>Solution:</span>{' '}
                        {report.solution}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className='py-3 text-center text-black text-sm bg-white/50 rounded-md'>
                Aucun rapport
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // Afficher le chargement
  if (loading) {
    return (
      <div className='flex items-center justify-center h-screen bg-gray-50'>
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className='flex flex-col items-center gap-4'
        >
          <Loader2 className='w-12 h-12 text-blue-500 animate-spin' />
          <p className='text-gray-600 font-medium'>Chargement des rapports...</p>
        </motion.div>
      </div>
    );
  }

  // Semaine courante
  const weekDates = getWeekDates(currentWeek);

  return (
    <div className='min-h-screen bg-gray-50 p-4 md:p-6'>
      <div className='max-w-7xl mx-auto space-y-6'>
        {/* En-tête et navigation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className='bg-white rounded-xl shadow-sm overflow-hidden'
        >
          <div className='p-5 bg-gradient-to-r from-blue-600 to-blue-800 text-white'>
            <h1 className='text-2xl font-bold'>Rapports Hebdomadaires</h1>
            <p className='mt-1 text-blue-100'>Suivez vos activités quotidiennes et progressions</p>
          </div>

          <div className='p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100'>
            <div className='flex items-center space-x-1'>
              <button
                onClick={() => navigateWeek('prev')}
                className='p-2 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label='Semaine précédente'
              >
                <ChevronLeft className='w-5 h-5 text-gray-600' />
              </button>

              <button
                onClick={goToCurrentWeek}
                className='px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors text-sm'
              >
                Aujourd'hui
              </button>

              <button
                onClick={() => navigateWeek('next')}
                className='p-2 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label='Semaine suivante'
              >
                <ChevronRight className='w-5 h-5 text-gray-600' />
              </button>
            </div>

            <div className='flex items-center text-gray-800 font-medium'>
              <Clock className='w-5 h-5 mr-2 text-blue-600' />
              <span>
                {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} -
                {weekDates[4].toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className='flex items-center space-x-2'>
              <button
                onClick={refreshData}
                disabled={refreshing}
                className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${refreshing ? 'animate-spin' : ''}`}
                title='Actualiser les données'
              >
                <RefreshCcw className='w-5 h-5 text-gray-600' />
              </button>

              <button
                onClick={() => {
                  setFormData((prev) => ({
                    ...defaultFormData,
                    user_name: prev.user_name,
                  }));
                  setIsFormOpen(true);
                }}
                className='px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center space-x-2'
              >
                <Plus className='w-4 h-4' />
                <span>Nouveau rapport</span>
              </button>
            </div>
          </div>

          {/* Statistiques */}
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 p-4'>
            <motion.div
              variants={itemVariants}
              className='bg-blue-50 rounded-lg p-3 border border-blue-100'
            >
              <div className='text-sm text-blue-600 mb-1'>Total des rapports</div>
              <div className='text-2xl font-bold text-gray-800'>{stats.totalReports}</div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className='bg-green-50 rounded-lg p-3 border border-green-100'
            >
              <div className='text-sm text-green-600 mb-1'>Cette semaine</div>
              <div className='text-2xl font-bold text-gray-800'>{stats.weekReports}</div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className='bg-yellow-50 rounded-lg p-3 border border-yellow-100'
            >
              <div className='text-sm text-yellow-600 mb-1'>Rapports du matin</div>
              <div className='text-2xl font-bold text-gray-800'>{stats.morningReports}</div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className='bg-indigo-50 rounded-lg p-3 border border-indigo-100'
            >
              <div className='text-sm text-indigo-600 mb-1'>Rapports du soir</div>
              <div className='text-2xl font-bold text-gray-800'>{stats.eveningReports}</div>
            </motion.div>
          </div>
        </motion.div>

        {/* Affichage des jours de la semaine */}
        <motion.div
          variants={containerVariants}
          initial='hidden'
          animate='visible'
          className='grid grid-cols-1 md:grid-cols-5 gap-4'
        >
          {weekDates.slice(0, 5).map((date) => (
            <DayColumn key={date.toISOString()} date={date} />
          ))}
        </motion.div>

        {/* Weekend en mobile view */}
        <motion.details
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='md:hidden bg-white rounded-lg shadow-sm mt-6 overflow-hidden'
        >
          <summary className='p-4 cursor-pointer flex items-center justify-between'>
            <span className='font-medium text-gray-800'>Week-end</span>
            <ChevronRight className='w-5 h-5 text-gray-500 transform transition-transform' />
          </summary>
          <div className='p-4 pt-0 grid grid-cols-1 gap-4'>
            {weekDates.slice(5, 7).map((date) => (
              <DayColumn key={date.toISOString()} date={date} />
            ))}
          </div>
        </motion.details>

        {/* Weekend en desktop view */}
        <div className='hidden md:grid md:grid-cols-2 gap-4 mt-6'>
          {weekDates.slice(5, 7).map((date) => (
            <DayColumn key={date.toISOString()} date={date} />
          ))}
        </div>

        <div className='my-8 text-center text-gray-500 text-sm'>
          <p>Les rapports soumis sont visibles immédiatement par toutes les parties prenantes.</p>
        </div>
      </div>

      {/* Formulaire modal */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50'
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsFormOpen(false);
            }}
          >
            <motion.div
              variants={formVariants}
              initial='hidden'
              animate='visible'
              exit='exit'
              className='bg-white p-6 rounded-xl w-full max-w-md shadow-xl text-black'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='flex items-center justify-between mb-6'>
                <h2 className='text-xl font-bold text-gray-800'>Nouveau rapport</h2>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className='p-2 rounded-full hover:bg-gray-100 transition-colors'
                  aria-label='Fermer'
                  title='Fermer'
                >
                  <X className='w-5 h-5 text-gray-600' />
                </button>
              </div>

              <form onSubmit={handleSubmit} className='space-y-5'>
                {/* Tâches */}
                <div>
                  <label htmlFor='taches-select' className='block text-sm font-medium text-gray-800 mb-1'>Tâche</label>
                  <div className='relative'>
                    {loadingTasks ? (
                      <div className='border rounded-md p-2 bg-gray-50 text-center'>
                        <Loader2 className='w-5 h-5 text-blue-500 animate-spin mx-auto' />
                      </div>
                    ) : (
                      <select
                        id='taches-select'
                        name='taches'
                        value={formData.taches}
                        onChange={handleInputChange}
                        className={`block w-full p-2 pr-8 border ${formErrors.taches ? 'border-red-300' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        title='Sélectionnez une tâche'
                        required
                      >
                        <option value=''>Sélectionnez une tâche</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.libelle}>
                            {task.libelle}
                          </option>
                        ))}
                      </select>
                    )}
                    {formErrors.taches && (
                      <p className='mt-1 text-sm text-red-600'>{formErrors.taches}</p>
                    )}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label htmlFor='date-input' className='block text-sm font-medium text-gray-800 mb-1'>Date</label>
                  <input
                    id='date-input'
                    type='date'
                    name='date'
                    value={formData.date}
                    onChange={handleInputChange}
                    className={`block w-full p-2 border ${formErrors.date ? 'border-red-300' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    title='Choisissez une date'
                    required
                  />
                  {formErrors.date && (
                    <p className='mt-1 text-sm text-red-600'>{formErrors.date}</p>
                  )}
                </div>

                {/* Moment de la journée */}
                <div>
                  <label className='block text-sm font-medium text-gray-800 mb-1'>Période</label>
                  <div className='grid grid-cols-2 gap-3'>
                    <button
                      type='button'
                      onClick={() => setFormData({ ...formData, temps: true })}
                      className={`py-2 px-3 flex items-center justify-center rounded-md border ${formData.temps === true
                        ? 'bg-yellow-50 border-yellow-300 text-yellow-800'
                        : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'
                        }`}
                    >
                      <Sun
                        className={`w-4 h-4 mr-2 ${formData.temps === true ? 'text-yellow-600' : 'text-gray-500'}`}
                      />
                      <span>Matin</span>
                    </button>

                    <button
                      type='button'
                      onClick={() => setFormData({ ...formData, temps: false })}
                      className={`py-2 px-3 flex items-center justify-center rounded-md border ${formData.temps === false
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                        : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'
                        }`}
                    >
                      <Moon
                        className={`w-4 h-4 mr-2 ${formData.temps === false ? 'text-indigo-600' : 'text-gray-500'}`}
                      />
                      <span>Soir</span>
                    </button>
                  </div>
                </div>

                {/* Blocage */}
                <div>
                  <div className='flex items-center justify-between mb-1'>
                    <label className='block text-sm font-medium text-gray-800'>
                      Blocages rencontrés
                    </label>
                    <span className='text-xs text-gray-500'>(optionnel)</span>
                  </div>
                  <textarea
                    name='blockage'
                    value={formData.blockage}
                    onChange={handleInputChange}
                    placeholder='Décrivez les blocages rencontrés...'
                    className='block w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[80px] resize-y'
                  />
                </div>

                {/* Solutions */}
                <div>
                  <div className='flex items-center justify-between mb-1'>
                    <label className='block text-sm font-medium text-gray-800'>
                      Solutions apportées
                    </label>
                    <span className='text-xs text-gray-500'>(optionnel)</span>
                  </div>
                  <textarea
                    name='solution'
                    value={formData.solution}
                    onChange={handleInputChange}
                    placeholder='Solutions apportées ou nouvelles idées...'
                    className='block w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[80px] resize-y'
                  />
                </div>

                {/* Boutons d'action */}
                <div className='flex justify-end space-x-3 pt-2'>
                  <button
                    type='button'
                    onClick={() => setIsFormOpen(false)}
                    className='px-4 py-2 rounded-md text-gray-800 hover:bg-gray-100 border border-gray-300 transition-colors'
                  >
                    Annuler
                  </button>
                  <button
                    type='submit'
                    disabled={isSubmitting}
                    className='px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:bg-blue-400 flex items-center'
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                        Envoi...
                      </>
                    ) : (
                      'Enregistrer'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer
        position='top-right'
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

export default WeeklyReports;
