'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addDays,
  endOfWeek,
  format,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfWeek,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { FaPlayCircle, FaTasks } from 'react-icons/fa';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';

// Définitions des animations
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
    },
  },
};

// Fonction utilitaire pour parser les dates de manière robuste
const safeParseDate = (dateValue) => {
  if (!dateValue) return new Date();

  // Si c'est déjà un objet Date
  if (dateValue instanceof Date) return dateValue;

  try {
    // Si c'est une chaîne ISO
    if (typeof dateValue === 'string') {
      return parseISO(dateValue);
    }

    // Si c'est un timestamp ou autre format
    return new Date(dateValue);
  } catch (error) {
    console.error('Erreur de parsing de date:', error);
    return new Date(); // Date par défaut en cas d'erreur
  }
};

// Composant principal
export default function TaskCalendar() {
  // États
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // "all", "active", "done"
  const router = useRouter();

  // Composant de bouton d'actualisation réutilisable (défini à l'intérieur du composant principal)
  const RefreshButton = ({ onRefresh }) => {
    const [refreshing, setRefreshing] = useState(false);

    const refreshData = useCallback(async () => {
      try {
        setRefreshing(true);

        // Exécuter la fonction de rafraîchissement passée en props
        if (onRefresh) await onRefresh();

        toast.success('Tâches actualisées');
      } catch (error) {
        toast.error('Erreur de rafraîchissement');
      } finally {
        setRefreshing(false);
      }
    }, [onRefresh]);

    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={refreshData}
        disabled={refreshing}
        className='p-2 bg-white text-blue-600 rounded-full border border-blue-200 hover:bg-blue-50 transition-colors'
        title='Actualiser les tâches'
      >
        <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
      </motion.button>
    );
  };

  // Vérification de l'authentification
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        router.push('/gesperf/login');
      }
    }
  }, [router]);

  // Récupération des tâches
  const fetchTasks = useCallback(async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      console.error('Aucun ID utilisateur trouvé');
      router.push('/gesperf/login');
      return;
    }

    try {
      setRefreshing(true);
      const response = await fetch(`/gesperf/api/tache/${userId}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  // Chargement initial
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Filtrage des tâches en fonction de la semaine sélectionnée et du filtre
  useEffect(() => {
    if (!tasks.length) {
      setFilteredTasks([]);
      return;
    }

    // Déterminer les limites de la semaine sélectionnée
    const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });

    // Filtrer par semaine et statut
    let filtered = [...tasks]; // Créer une copie pour éviter de modifier l'original

    if (filter !== 'all') {
      filtered = filtered.filter((task) => {
        switch (filter) {
          case 'active':
            return task.status === 'En cours';
          case 'done':
            return task.status === 'Terminé';
          default:
            return true;
        }
      });
    }

    // Filtrage par date
    filtered = filtered.filter((task) => {
      try {
        const taskStart = safeParseDate(task.datedebut);
        const taskEnd = safeParseDate(taskStart + task.echeance);

        return (
          isWithinInterval(taskStart, { start: currentWeekStart, end: weekEnd }) ||
          isWithinInterval(taskEnd, { start: currentWeekStart, end: weekEnd })
        );
      } catch (error) {
        console.error('Erreur lors du filtrage de la tâche:', error, task);
        return false;
      }
    });

    setFilteredTasks(filtered);
  }, [tasks, currentWeekStart, filter]);

  // Navigation
  const nextWeek = () => setCurrentWeekStart(addDays(currentWeekStart, 7));
  const prevWeek = () => setCurrentWeekStart(addDays(currentWeekStart, -7));
  const goToCurrentWeek = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

  // Marquer une tâche
  const handleStatusUpdate = async (taskId, status) => {
    try {
      const response = await fetch(`/gesperf/api/tache/update/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: status }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error('Erreur lors de la mise à jour de la tâche');

      fetchTasks();

      toast.success('Tâche mise en attente avec succès');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Échec de la mise à jour');
    }
  };

  // Rafraîchir les données
  const refreshData = useCallback(async () => {
    await fetchTasks();
  }, [fetchTasks]);

  // Fonctions utilitaires
  const getStatusColor = (status) => {
    switch (status) {
      case 'canceled':
        return 'bg-red-500 text-white';
      case 'in progress':
        return 'bg-amber-500 text-white';
      case 'done':
        return 'bg-emerald-500 text-white';
      default:
        return 'bg-slate-500 text-white';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'canceled':
        return <XCircle className='w-4 h-4' />;
      case 'in progress':
        return <Clock className='w-4 h-4' />;
      case 'done':
        return <CheckCircle className='w-4 h-4' />;
      default:
        return <AlertCircle className='w-4 h-4' />;
    }
  };

  const isTaskToday = (dateStr) => {
    if (!dateStr) return false;
    try {
      const date = safeParseDate(dateStr);
      return isSameDay(date, new Date());
    } catch (error) {
      return false;
    }
  };

  const isTaskOverdue = (dateStr, status) => {
    if (!dateStr || status === 'done') return false;
    try {
      const date = safeParseDate(dateStr);
      return date < new Date() && !isSameDay(date, new Date());
    } catch (error) {
      return false;
    }
  };

  // Affichage du chargement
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
          <p className='text-gray-600 font-medium'>Chargement des tâches...</p>
        </motion.div>
      </div>
    );
  }

  // Afficher le compteur des tâches
  const taskStats = {
    total: filteredTasks.length,
    encours: filteredTasks.filter((t) => t.status === 'En cours').length,
    annuler: filteredTasks.filter((t) => t.status === 'Annulé').length,
    pending: filteredTasks.filter((t) => t.status === 'En attente').length,
    completed: filteredTasks.filter((t) => t.status === 'Terminé').length,
  };

  // Rendu principal
  return (
    <div className='bg-gray-50'>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-white rounded-lg shadow-lg p-6 mb-6'
      >
        {/* Le reste du JSX reste identique */}
        {/* ... */}
        <div className='flex justify-between items-center mb-4'>
          <h1 className='text-2xl font-bold text-gray-800 flex items-center'>
            <Calendar className='mr-2 h-6 w-6 text-blue-600' />
            Calendrier des tâches
          </h1>
          <div className='flex items-center gap-2'>
            <RefreshButton onRefresh={refreshData} />
          </div>
        </div>

        {/* Statistiques des tâches */}
        <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6'>
          <motion.div variants={item} className='bg-blue-50 p-4 rounded-lg border border-blue-100'>
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-sm font-medium text-blue-600'>Total des tâches</p>
                <p className='text-2xl font-bold text-gray-800'>{taskStats.total}</p>
              </div>
              <div className='p-3 bg-blue-100 rounded-full'>
                <FaTasks className='w-5 h-5 text-blue-600' />
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className='bg-indigo-50 p-4 rounded-lg border border-indigo-100'
          >
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-sm font-medium text-indigo-600'>En cours...</p>
                <p className='text-2xl font-bold text-gray-800'>{taskStats.encours}</p>
              </div>
              <div className='p-3 bg-indigo-100 rounded-full'>
                <FaPlayCircle className='w-5 h-5 text-indigo-600' />
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className='bg-yellow-50 p-4 rounded-lg border border-yellow-100'
          >
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-sm font-medium text-yellow-600'>En attente</p>
                <p className='text-2xl font-bold text-gray-800'>{taskStats.pending}</p>
              </div>
              <div className='p-3 bg-yellow-100 rounded-full'>
                <Clock className='w-5 h-5 text-yellow-600' />
              </div>
            </div>
          </motion.div>

          <motion.div variants={item} className='bg-red-50 p-4 rounded-lg border border-red-100'>
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-sm font-medium text-red-600'>Annulée(s)</p>
                <p className='text-2xl font-bold text-gray-800'>{taskStats.annuler}</p>
              </div>
              <div className='p-3 bg-red-100 rounded-full'>
                <XCircle className='w-5 h-5 text-red-600' />
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className='bg-green-50 p-4 rounded-lg border border-green-100'
          >
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-sm font-medium text-green-600'>Terminées</p>
                <p className='text-2xl font-bold text-gray-800'>{taskStats.completed}</p>
              </div>
              <div className='p-3 bg-green-100 rounded-full'>
                <CheckCircle className='w-5 h-5 text-green-600' />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation du calendrier */}
        <div className='flex flex-col sm:flex-row justify-between items-center mb-6 gap-4'>
          <div className='flex gap-2'>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevWeek}
              className='p-2 rounded-lg bg-white border text-green-700 border-green-200 flex items-center gap-1 hover:bg-green-50 transition-colors'
            >
              <ChevronLeft className='w-5 h-5' /> Précédent
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={goToCurrentWeek}
              className='p-2 rounded-lg bg-blue-600 text-white flex items-center gap-1 hover:bg-blue-700 transition-colors'
            >
              Semaine actuelle
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextWeek}
              className='p-2 rounded-lg bg-white border  text-orange-700 border-orange-200 flex items-center gap-1 hover:bg-orange-50 transition-colors'
            >
              Suivant <ChevronRight className='w-5 h-5' />
            </motion.button>
          </div>
          <div className='flex gap-2'>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className='p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              <option value='all'>Toutes les tâches</option>
              <option value='active'>Tâches actives</option>
              <option value='done'>Tâches terminées</option>
            </select>
          </div>
        </div>

        {/* En-tête de la semaine */}
        <div className='bg-blue-50 p-3 rounded-lg border border-blue-100 mb-6 text-center'>
          <h2 className='text-xl font-semibold text-gray-800'>
            Semaine du {format(currentWeekStart, 'dd MMMM yyyy', { locale: fr })} au{' '}
            {format(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), 'dd MMMM yyyy', {
              locale: fr,
            })}
          </h2>
        </div>

        {/* Liste des tâches */}
        <motion.div
          variants={container}
          initial='hidden'
          animate='show'
          className='bg-white rounded-lg overflow-hidden border border-gray-200'
        >
          {filteredTasks.length > 0 ? (
            <div className='overflow-x-auto'>
              <table className='w-full border-collapse'>
                <thead>
                  <tr className='bg-gray-50'>
                    <th className='p-4 text-left font-medium text-gray-600'>Tâche</th>
                    <th className='p-4 text-left font-medium text-gray-600'>Département</th>
                    <th className='p-4 text-left font-medium text-gray-600'>Début</th>
                    <th className='p-4 text-left font-medium text-gray-600'>Échéance</th>
                    <th className='p-4 text-left font-medium text-gray-600'>Statut</th>
                    <th className='p-4 text-left font-medium text-gray-600'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredTasks.map((task) => (
                      <motion.tr
                        key={task.id}
                        variants={item}
                        exit={{ opacity: 0, height: 0 }}
                        className='border-t border-gray-200 hover:bg-gray-50'
                      >
                        <td className='p-4'>
                          <div className='flex items-start gap-3'>
                            <div className='flex-shrink-0 p-2 rounded-lg bg-blue-100'>
                              <FileText className='w-5 h-5 text-blue-600' />
                            </div>
                            <div>
                              <div className='font-medium text-gray-900'>{task.libelle}</div>
                              {task.description && (
                                <div className='text-sm text-gray-600 mt-1 line-clamp-2'>
                                  {task.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className='p-4'>
                          <div className='flex items-center gap-2'>
                            <Users className='w-4 h-4 text-blue-600' />
                            <span className='px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-sm'>
                              {task.departement}
                            </span>
                          </div>
                        </td>

                        <td className='p-4'>
                          <div className='text-gray-700'>
                            {format(safeParseDate(task.datedebut), 'dd/MM/yyyy')}
                          </div>
                          {isTaskToday(task.datedebut) && (
                            <div className='text-xs mt-1 px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded-full inline-block'>
                              Aujourd'hui
                            </div>
                          )}
                        </td>

                        <td className='p-4'>
                          <div
                            className={`text-gray-700 ${isTaskOverdue(task.echeance, task.status) ? 'text-red-600 font-medium' : ''}`}
                          >
                            {task.echeance} Jours
                          </div>
                          {isTaskToday(task.echeance) && (
                            <div className='text-xs mt-1 px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded-full inline-block'>
                              Aujourd'hui
                            </div>
                          )}
                          {isTaskOverdue(task.echeance, task.status) && (
                            <div className='text-xs mt-1 px-1.5 py-0.5 bg-red-100 text-red-800 rounded-full inline-block'>
                              En retard
                            </div>
                          )}
                        </td>

                        <td className='p-4'>
                          <span
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}
                          >
                            {getStatusIcon(task.status)}
                            {task.status}
                          </span>
                        </td>

                        <td className='p-4'>
                          {task.status !== 'Terminé' ? (
                            <div className='flex space-x-2'>
                              {' '}
                              {/* Utilisation de Flexbox pour aligner les boutons */}
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleStatusUpdate(task.id, 'Terminé')}
                                className='flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors'
                                title='Marquer comme terminée'
                              >
                                <CheckSquare className='w-4 h-4' />
                                Terminer
                              </motion.button>
                              {/* Ajouter le bouton pour demarrer le projet */}
                              {(task.status === 'En attente' || task.status === 'Annulé') && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleStatusUpdate(task.id, 'En cours')}
                                  className='flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors'
                                  title='Démarré la tache'
                                >
                                  <PlayCircle className='w-4 h-4' />
                                  Démarrer
                                </motion.button>
                              )}
                              {/* Ajouter le bouton pour annuler le projet */}
                              {(task.status === 'En cours' || task.status === 'En attente') && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleStatusUpdate(task.id, 'Annulé')}
                                  className='flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors'
                                  title='Annuler le projet'
                                >
                                  <XCircle className='w-4 h-4' />
                                  Annuler
                                </motion.button>
                              )}
                              {/* Ajouter le bouton pour mettre le projet en attente */}
                              {task.status === 'En cours' && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleStatusUpdate(task.id, 'En attente')}
                                  className='flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors'
                                  title='Mettre en attente'
                                >
                                  <PauseCircle className='w-4 h-4' />
                                  Mettre en attente
                                </motion.button>
                              )}
                            </div>
                          ) : (
                            <span className='flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-lg'>
                              <CheckSquare className='w-4 h-4' />
                              {task.datefin ? 'Terminée le ' + task.datefin : 'Aucune date de fin'}
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            <div className='py-12 text-center'>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className='flex flex-col items-center'
              >
                <div className='p-4 bg-blue-50 rounded-full mb-3'>
                  <Calendar className='w-8 h-8 text-blue-500' />
                </div>
                <h3 className='text-lg font-medium text-gray-700 mb-1'>
                  Aucune tâche pour cette semaine
                </h3>
                <p className='text-gray-500'>Essayez une autre semaine ou modifiez vos filtres</p>
              </motion.div>
            </div>
          )}
        </motion.div>
      </motion.div>
      <ToastContainer />
    </div>
  );
}
